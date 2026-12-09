"""Офлайн-эксперимент: сравнение алгоритмов рекомендаций (без Django).

Запуск из корня проекта:  python -m ml.experiment
Протокол: для каждого пользователя действия сортируются по времени; первые 80% — обучение,
последние 20% — тест (разбиение по времени, без утечки). Релевантные товары — те, с которыми
пользователь взаимодействовал в тесте и которых не было в обучении. Алгоритмы видят только train.
"""
import json
import os
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

from ml.synthetic_data import generate
from ml.hybrid_recommender import HybridRecommender

KS = [5, 10]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results')


def precision_at_k(rec, rel, k):
    return sum(1 for x in rec[:k] if x in rel) / k


def recall_at_k(rec, rel, k):
    return sum(1 for x in rec[:k] if x in rel) / len(rel) if rel else 0.0


def ndcg_at_k(rec, rel, k):
    dcg = sum(1 / np.log2(i + 2) for i, x in enumerate(rec[:k]) if x in rel)
    idcg = sum(1 / np.log2(i + 2) for i in range(min(len(rel), k)))
    return dcg / idcg if idcg else 0.0


def time_split(acts, frac=0.8):
    acts = acts.sort_values(['user_id', 'created_at'])
    rank = acts.groupby('user_id').cumcount()
    size = acts.groupby('user_id')['user_id'].transform('size')
    is_train = rank < (size * frac).astype(int)
    return acts[is_train].copy(), acts[~is_train].copy()


def evaluate(rec_fn, users, test_rel, n_boot=0):
    per_user = {f'{m}@{k}': [] for m in ('precision', 'recall', 'ndcg') for k in KS}
    for uid in users:
        rel = test_rel[uid]
        rec = rec_fn(uid, max(KS))
        for k in KS:
            per_user[f'precision@{k}'].append(precision_at_k(rec, rel, k))
            per_user[f'recall@{k}'].append(recall_at_k(rec, rel, k))
            per_user[f'ndcg@{k}'].append(ndcg_at_k(rec, rel, k))
    return per_user


def build_model(products, train, companies):
    coords = companies.set_index('id')[['lat', 'lng']]
    prod_coords = {int(r.id): tuple(coords.loc[r.company_id]) for r in products.itertuples()}
    h = HybridRecommender()
    h.train(products.to_dict('records'), train, prod_coords)
    return h


def relevant_sets(train, test):
    seen = train.groupby('user_id')['product_id'].apply(set).to_dict()
    rel = {u: set(g['product_id']) - seen.get(u, set()) for u, g in test.groupby('user_id')}
    return seen, {u: r for u, r in rel.items() if r and u in seen}


def tune_weights(products, companies, train, uloc, use_geo, step=0.1):
    """Подбор весов на валидации (последние 20% обучающей выборки по времени). Тест не используется."""
    tr, val = time_split(train)
    seen, rel = relevant_sets(tr, val)
    h = build_model(products, tr, companies)
    comps = {u: h.components(u, uloc[u] if use_geo else None) for u in rel}
    grid = np.arange(0, 1 + 1e-9, step)
    best, best_w = -1, None
    for wc in grid:
        for wf in grid:
            wg = round(1 - wc - wf, 10)
            if wg < -1e-9 or (not use_geo and wg > 1e-9):
                continue
            sc = []
            for u, (c, f, g, sn) in comps.items():
                s = np.where(sn, -1.0, wc * c + wf * f + wg * g)
                top = [h.product_ids[i] for i in np.argsort(s)[::-1][:10]]
                sc.append(ndcg_at_k(top, rel[u], 10))
            m = np.mean(sc)
            if m > best:
                best, best_w = m, (float(wc), float(wf), float(max(wg, 0)))
    return best_w


def run_once(seed):
    users, companies, products, acts = generate(seed=seed)
    train, test = time_split(acts)
    seen, rel = relevant_sets(train, test)
    eval_users = list(rel)
    uloc = {int(r.id): (r.lat, r.lng) for r in users.itertuples()}
    all_ids = products['id'].tolist()
    pop = train['product_id'].value_counts()
    w_nogeo = tune_weights(products, companies, train, uloc, use_geo=False)
    w_geo = tune_weights(products, companies, train, uloc, use_geo=True)
    h = build_model(products, train, companies)
    rng = np.random.default_rng(seed)

    def via(wc, wf, wg, geo):
        return lambda u, n: [r['product_id'] for r in h.recommend(
            u, uloc[u] if geo else None, n, w_content=wc, w_collab=wf, w_geo=wg)]

    algos = {
        'Случайный': lambda u, n: [int(x) for x in rng.permutation([p for p in all_ids if p not in seen[u]])[:n]],
        'Популярное': lambda u, n: [int(p) for p in pop.index if p not in seen[u]][:n],
        'Контентный (TF-IDF)': via(1, 0, 0, False),
        'Коллаборативный (SVD)': via(0, 1, 0, False),
        'Гибрид (без гео)': via(*w_nogeo, False),
        'Гибрид + гео': via(*w_geo, True),
    }
    res, raw = {}, {}
    for name, fn in algos.items():
        raw[name] = evaluate(fn, eval_users, rel)
        res[name] = {m: float(np.mean(v)) for m, v in raw[name].items()}
    return res, raw, dict(w_nogeo=w_nogeo, w_geo=w_geo, n_eval=len(eval_users), n_inter=len(acts),
                          n_train=len(train), n_test=len(test), n_products=len(products))


def main(seeds=(1, 2, 3, 4, 5)):
    os.makedirs(OUT, exist_ok=True)
    runs = [run_once(s) for s in seeds]
    names = list(runs[0][0])
    metrics = list(runs[0][0][names[0]])
    mean = {n: {m: float(np.mean([r[0][n][m] for r in runs])) for m in metrics} for n in names}
    std = {n: {m: float(np.std([r[0][n][m] for r in runs])) for m in metrics} for n in names}
    d = [r[0]['Гибрид + гео']['ndcg@10'] - r[0]['Гибрид (без гео)']['ndcg@10'] for r in runs]
    info = {'seeds': list(seeds), 'weights_nogeo_(content,collab,geo)': [r[2]['w_nogeo'] for r in runs],
            'weights_geo_(content,collab,geo)': [r[2]['w_geo'] for r in runs],
            'ndcg10_geo_minus_nogeo_per_seed': d, 'example_sizes': runs[0][2]}
    json.dump({'mean': mean, 'std': std, 'info': info}, open(os.path.join(OUT, 'results.json'), 'w'),
              ensure_ascii=False, indent=2)
    print(f"{'Алгоритм':<24}{'P@5':>8}{'R@5':>8}{'NDCG@5':>9}{'P@10':>8}{'R@10':>8}{'NDCG@10':>9}")
    for n in names:
        r = mean[n]
        print(f"{n:<24}{r['precision@5']:8.3f}{r['recall@5']:8.3f}{r['ndcg@5']:9.3f}"
              f"{r['precision@10']:8.3f}{r['recall@10']:8.3f}{r['ndcg@10']:9.3f}")
    print(json.dumps(info, ensure_ascii=False, indent=1))

    fig, axes = plt.subplots(1, 3, figsize=(15, 4.8))
    for ax, m in zip(axes, ['precision', 'recall', 'ndcg']):
        x = np.arange(len(KS)); wd = 0.8 / len(names)
        for i, n in enumerate(names):
            ax.bar(x + i * wd, [mean[n][f'{m}@{k}'] for k in KS], wd,
                   yerr=[std[n][f'{m}@{k}'] for k in KS], capsize=2, label=n)
        ax.set_xticks(x + wd * (len(names) - 1) / 2); ax.set_xticklabels([f'@{k}' for k in KS])
        ax.set_title({'precision': 'Precision@K', 'recall': 'Recall@K', 'ndcg': 'NDCG@K'}[m])
        ax.grid(axis='y', alpha=.3)
    axes[0].legend(fontsize=7)
    plt.tight_layout(); plt.savefig(os.path.join(OUT, 'metrics.png'), dpi=160)


if __name__ == '__main__':
    main()
