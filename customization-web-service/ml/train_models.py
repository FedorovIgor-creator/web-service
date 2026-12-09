"""
Скрипт обучения ML-моделей для системы рекомендаций.
Загружает данные из Django БД и обучает:
1. ContentRecommender (TF-IDF + косинусное сходство)
2. CollaborativeRecommender (SVD + косинусное сходство)
3. Сохраняет обученные модели в ml/models/*.pkl
"""

import os
import sys
import django
import pandas as pd
import joblib

# Настраиваем Django
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)                          # пакет ml
sys.path.insert(0, os.path.join(ROOT, 'backend'))  # config, api
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from api.models import Product, UserActivity, Company
from ml.content_recommender import ContentRecommender
from ml.collaborative_recommender import CollaborativeRecommender
from ml.hybrid_recommender import HybridRecommender
from ml.geo import parse_location


def load_products_data():
    """Загружаем товары из БД"""
    products = Product.objects.all()
    data = []
    for p in products:
        data.append({
            'id': p.id,
            'name': p.name,
            'category': p.category,
            'customization_options': p.customization_options or [],
            'company_id': p.company_id
        })
    return data


def load_activities_data():
    """Загружаем историю поведения"""
    activities = UserActivity.objects.all()
    data = []
    for a in activities:
        data.append({
            'user_id': a.user_id,
            'product_id': a.product_id,
            'action': a.action,
            'duration': a.duration
        })
    return pd.DataFrame(data)


def train_content_recommender(products_data):
    """Обучаем контентную фильтрацию"""
    print("📦 Обучаем ContentRecommender...")
    recommender = ContentRecommender()
    shape = recommender.train(products_data)
    print(f"   Матрица признаков: {shape}")
    return recommender


def train_collaborative_recommender(activities_df):
    """Обучаем коллаборативную фильтрацию"""
    print("👥 Обучаем CollaborativeRecommender...")
    recommender = CollaborativeRecommender(n_components=min(10, len(activities_df['user_id'].unique())))
    shape = recommender.train(activities_df)
    print(f"   Матрица пользователь-товар: {shape}")
    return recommender


def save_models(content_rec, collab_rec):
    """Сохраняем модели"""
    models_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    content_path = os.path.join(models_dir, 'content_recommender.pkl')
    collab_path = os.path.join(models_dir, 'collaborative_recommender.pkl')
    
    joblib.dump(content_rec, content_path)
    joblib.dump(collab_rec, collab_path)
    
    print(f"✅ Модели сохранены:")
    print(f"   {content_path}")
    print(f"   {collab_path}")


def main():
    print("🚀 Начинаем обучение моделей...")
    print()
    
    # Загружаем данные
    print("📊 Загружаем данные из БД...")
    products_data = load_products_data()
    activities_df = load_activities_data()
    
    print(f"   Товаров: {len(products_data)}")
    print(f"   Записей о поведении: {len(activities_df)}")
    print(f"   Уникальных пользователей: {activities_df['user_id'].nunique()}")
    print()
    
    if len(products_data) == 0:
        print("❌ Нет товаров в БД. Добавьте товары через админку.")
        return
    
    if len(activities_df) == 0:
        print("❌ Нет данных о поведении. Запустите generate_activities.")
        return
    
    # Обучаем модели
    content_rec = train_content_recommender(products_data)
    collab_rec = train_collaborative_recommender(activities_df)
    
    print()
    
    # Сохраняем
    save_models(content_rec, collab_rec)
    
    print()
    # Гибридная модель с геокомпонентой — именно её использует API
    print("🧩 Обучаем HybridRecommender (контент + коллаборативная + гео)...")
    companies = {c.id: parse_location(c.location) for c in Company.objects.all()}
    prod_coords = {p['id']: companies[p['company_id']] for p in products_data}
    hybrid = HybridRecommender()
    hybrid.train(products_data, activities_df, prod_coords)
    joblib.dump(hybrid, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models', 'hybrid.pkl'))
    print("   ml/models/hybrid.pkl сохранён")

    print("🎉 Обучение завершено!")
    print()
    print("Тестирование:")
    
    # Тест контентной фильтрации
    if len(products_data) > 0:
        test_product_id = products_data[0]['id']
        recs = content_rec.recommend(test_product_id, top_n=3)
        print(f"   Content: для товара {test_product_id} → {len(recs)} рекомендаций")
    
    # Тест коллаборативной фильтрации
    if activities_df['user_id'].nunique() > 0:
        test_user_id = activities_df['user_id'].iloc[0]
        recs = collab_rec.recommend(test_user_id, top_n=3)
        print(f"   Collaborative: для пользователя {test_user_id} → {len(recs)} рекомендаций")


if __name__ == '__main__':
    main()
