"""
Скрипт оценки качества ML-моделей и генерации графиков.
Запускается после обучения моделей (train_models.py).
"""

import os
import sys
import django
import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split

# Настраиваем Django
backend_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'backend')
sys.path.insert(0, backend_dir)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from api.models import UserActivity, Product


def load_data():
    """Загружаем данные из БД"""
    activities = list(UserActivity.objects.values('user_id', 'product_id', 'action'))
    products = list(Product.objects.values('id', 'name', 'category'))
    return pd.DataFrame(activities), pd.DataFrame(products)


def precision_at_k(recommended, relevant, k=5):
    """Точность@K"""
    if not recommended or not relevant:
        return 0.0
    top_k = recommended[:k]
    hits = sum(1 for item in top_k if item in relevant)
    return hits / k


def recall_at_k(recommended, relevant, k=5):
    """Полнота@K"""
    if not relevant:
        return 0.0
    top_k = recommended[:k]
    hits = sum(1 for item in top_k if item in relevant)
    return hits / len(relevant)


def ndcg_at_k(recommended, relevant, k=5):
    """NDCG@K"""
    if not recommended or not relevant:
        return 0.0
    top_k = recommended[:k]
    dcg = sum((1 / np.log2(i + 2)) if item in relevant else 0 for i, item in enumerate(top_k))
    
    ideal = sorted(recommended, key=lambda x: x in relevant, reverse=True)[:k]
    idcg = sum((1 / np.log2(i + 2)) if item in relevant else 0 for i, item in enumerate(ideal))
    
    return dcg / idcg if idcg > 0 else 0.0


def evaluate_model(recommender, test_data, k_values=[3, 5, 10]):
    """Оцениваем модель по всем метрикам"""
    results = {f'precision@{k}': [] for k in k_values}
    results.update({f'recall@{k}': [] for k in k_values})
    results.update({f'ndcg@{k}': [] for k in k_values})
    
    for user_id, relevant_items in test_data.items():
        try:
            recs = recommender.recommend(user_id, top_n=max(k_values))
            rec_ids = [r['product_id'] for r in recs]
            
            for k in k_values:
                results[f'precision@{k}'].append(precision_at_k(rec_ids, relevant_items, k))
                results[f'recall@{k}'].append(recall_at_k(rec_ids, relevant_items, k))
                results[f'ndcg@{k}'].append(ndcg_at_k(rec_ids, relevant_items, k))
        except Exception as e:
            print(f"   Ошибка для пользователя {user_id}: {e}")
    
    return {metric: np.mean(values) if values else 0.0 for metric, values in results.items()}


def plot_metrics(all_results, save_path='ml/plots'):
    """Строим графики сравнения алгоритмов"""
    os.makedirs(save_path, exist_ok=True)
    
    algorithms = list(all_results.keys())
    k_values = [3, 5, 10]
    
    # График 1: Precision@K
    fig, ax = plt.subplots(figsize=(10, 6))
    x = np.arange(len(k_values))
    width = 0.15
    
    for i, algo in enumerate(algorithms):
        values = [all_results[algo][f'precision@{k}'] for k in k_values]
        ax.bar(x + i * width, values, width, label=algo)
    
    ax.set_xlabel('K')
    ax.set_ylabel('Precision@K')
    ax.set_title('Сравнение алгоритмов по Precision@K')
    ax.set_xticks(x + width * 1.5)
    ax.set_xticklabels([f'@{k}' for k in k_values])
    ax.legend()
    ax.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(save_path, 'precision_comparison.png'), dpi=150)
    plt.close()
    
    # График 2: Recall@K
    fig, ax = plt.subplots(figsize=(10, 6))
    for i, algo in enumerate(algorithms):
        values = [all_results[algo][f'recall@{k}'] for k in k_values]
        ax.bar(x + i * width, values, width, label=algo)
    
    ax.set_xlabel('K')
    ax.set_ylabel('Recall@K')
    ax.set_title('Сравнение алгоритмов по Recall@K')
    ax.set_xticks(x + width * 1.5)
    ax.set_xticklabels([f'@{k}' for k in k_values])
    ax.legend()
    ax.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(save_path, 'recall_comparison.png'), dpi=150)
    plt.close()
    
    # График 3: NDCG@K
    fig, ax = plt.subplots(figsize=(10, 6))
    for i, algo in enumerate(algorithms):
        values = [all_results[algo][f'ndcg@{k}'] for k in k_values]
        ax.bar(x + i * width, values, width, label=algo)
    
    ax.set_xlabel('K')
    ax.set_ylabel('NDCG@K')
    ax.set_title('Сравнение алгоритмов по NDCG@K')
    ax.set_xticks(x + width * 1.5)
    ax.set_xticklabels([f'@{k}' for k in k_values])
    ax.legend()
    ax.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(save_path, 'ndcg_comparison.png'), dpi=150)
    plt.close()
    
    print(f"✅ Графики сохранены в {save_path}/")


def main():
    print("🚀 Оценка качества ML-моделей...")
    print()
    
    # Загружаем данные
    print("📊 Загружаем данные...")
    activities_df, products_df = load_data()
    print(f"   Записей о поведении: {len(activities_df)}")
    print(f"   Товаров: {len(products_df)}")
    print()
    
    if len(activities_df) < 10:
        print("⚠️  Мало данных для оценки. Запустите generate_activities ещё раз.")
        return
    
    # Загружаем модели
    models_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
    
    content_rec = joblib.load(os.path.join(models_dir, 'content_recommender.pkl'))
    collab_rec = joblib.load(os.path.join(models_dir, 'collaborative_recommender.pkl'))
    
    # Разделяем данные на train/test
    print("🔀 Разделяем данные на train/test (80/20)...")
    train_df, test_df = train_test_split(activities_df, test_size=0.2, random_state=42)
    
    # Собираем релевантные товары для каждого пользователя в тесте
    test_relevant = test_df.groupby('user_id')['product_id'].apply(list).to_dict()
    print(f"   Пользователей в тесте: {len(test_relevant)}")
    print()
    
    # Оцениваем каждый алгоритм
    all_results = {}
    
    print("📦 Оценка ContentRecommender...")
    all_results['Content (TF-IDF)'] = evaluate_model(content_rec, test_relevant)
    
    print("👥 Оценка CollaborativeRecommender...")
    all_results['Collaborative (SVD)'] = evaluate_model(collab_rec, test_relevant)
    
    # Случайный baseline
    print("🎲 Оценка случайного baseline...")
    all_product_ids = products_df['id'].tolist()
    baseline_results = {f'precision@{k}': 0.0 for k in [3, 5, 10]}
    baseline_results.update({f'recall@{k}': 0.0 for k in [3, 5, 10]})
    baseline_results.update({f'ndcg@{k}': 0.0 for k in [3, 5, 10]})
    
    for user_id, relevant in test_relevant.items():
        random_recs = np.random.choice(all_product_ids, size=10, replace=False).tolist()
        for k in [3, 5, 10]:
            baseline_results[f'precision@{k}'] += precision_at_k(random_recs, relevant, k)
            baseline_results[f'recall@{k}'] += recall_at_k(random_recs, relevant, k)
            baseline_results[f'ndcg@{k}'] += ndcg_at_k(random_recs, relevant, k)
    
    n_users = len(test_relevant)
    for metric in baseline_results:
        baseline_results[metric] /= n_users
    
    all_results['Random Baseline'] = baseline_results
    
    print()
    print("📊 Результаты:")
    print()
    print(f"{'Алгоритм':<25} {'Prec@5':<10} {'Rec@5':<10} {'NDCG@5':<10}")
    print("-" * 55)
    for algo, metrics in all_results.items():
        print(f"{algo:<25} {metrics['precision@5']:<10.3f} {metrics['recall@5']:<10.3f} {metrics['ndcg@5']:<10.3f}")
    
    print()
    print("📈 Строим графики...")
    plot_metrics(all_results)
    
    print()
    print("🎉 Оценка завершена!")


if __name__ == '__main__':
    main()
