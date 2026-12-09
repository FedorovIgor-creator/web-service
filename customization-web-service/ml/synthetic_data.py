"""Генератор синтетических данных с заложенной структурой (вкусы + близость к мастерской).

Нужен, пока нет реальных логов. Не зависит от Django: возвращает pandas-таблицы.
Заложенные закономерности: у пользователя 2 любимые категории и домашняя точка;
вероятность взаимодействия с товаром растёт с совпадением категории и падает с расстоянием
до мастерской. Поэтому результат эксперимента показывает работу механизма, а не качество
на реальных людях.
"""
import numpy as np
import pandas as pd

CATEGORIES = {
    'Футболки': ['принт', 'вышивка', 'размер', 'цвет'],
    'Кружки': ['принт', 'гравировка', 'цвет'],
    'Обувь': ['роспись', 'материал', 'размер'],
    'Сумки': ['вышивка', 'материал', 'цвет'],
    'Украшения': ['гравировка', 'материал', 'размер'],
    'Мебель': ['материал', 'размер', 'цвет', 'роспись'],
    'Подарки': ['гравировка', 'принт', 'упаковка'],
    'Одежда': ['пошив', 'вышивка', 'размер', 'материал'],
}
ACTIONS = ['view', 'click', 'like', 'add_to_cart', 'purchase', 'save_for_later']
BASE_P = [0.50, 0.20, 0.10, 0.08, 0.05, 0.07]
CENTERS = [(55.75, 37.62), (55.83, 37.50), (55.68, 37.55), (55.80, 37.75), (55.70, 37.72)]


def generate(n_users=400, n_products=240, n_companies=30, seed=42):
    rng = np.random.default_rng(seed)
    cats = list(CATEGORIES)

    companies = []
    for cid in range(1, n_companies + 1):
        c = CENTERS[rng.integers(len(CENTERS))]
        companies.append({'id': cid, 'lat': c[0] + rng.normal(0, 0.03), 'lng': c[1] + rng.normal(0, 0.05)})
    companies = pd.DataFrame(companies)

    products = []
    for pid in range(1, n_products + 1):
        cat = cats[rng.integers(len(cats))]
        opts = list(rng.choice(CATEGORIES[cat], size=rng.integers(1, len(CATEGORIES[cat]) + 1), replace=False))
        products.append({'id': pid, 'name': f'{cat} #{pid}', 'category': cat,
                         'customization_options': opts, 'company_id': int(rng.integers(1, n_companies + 1))})
    products = pd.DataFrame(products)
    pc = products.merge(companies, left_on='company_id', right_on='id', suffixes=('', '_c'))
    p_lat, p_lng = pc['lat'].values, pc['lng'].values
    popularity = rng.zipf(1.6, size=n_products).astype(float)
    popularity = np.clip(popularity, 1, 20)

    from ml.geo import haversine_km
    users, rows = [], []
    t0 = pd.Timestamp('2026-09-01')
    for uid in range(1, n_users + 1):
        c = CENTERS[rng.integers(len(CENTERS))]
        lat, lng = c[0] + rng.normal(0, 0.04), c[1] + rng.normal(0, 0.07)
        fav = set(rng.choice(cats, size=2, replace=False))
        users.append({'id': uid, 'lat': lat, 'lng': lng, 'fav': ','.join(sorted(fav))})
        d = haversine_km(lat, lng, p_lat, p_lng)
        match = np.where(products['category'].isin(fav), 1.0, 0.12)
        p = match * np.exp(-d / 6.0) * popularity
        p = p / p.sum()
        n_ev = int(rng.integers(25, 60))
        chosen = rng.choice(n_products, size=n_ev, p=p)
        times = np.sort(rng.uniform(0, 90, size=n_ev))
        for j, t in zip(chosen, times):
            w = np.array(BASE_P)
            if match[j] == 1.0:
                w = w * np.array([1, 1.3, 1.8, 2, 2.2, 1.5])
            w = w / w.sum()
            rows.append({'user_id': uid, 'product_id': int(products.loc[j, 'id']),
                         'action': ACTIONS[rng.choice(6, p=w)],
                         'created_at': t0 + pd.Timedelta(days=float(t))})
    return pd.DataFrame(users), companies, products, pd.DataFrame(rows)
