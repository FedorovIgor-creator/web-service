import os
import random
from django.conf import settings

# Путь к модели (если она есть)
MODEL_PATH = os.path.join(settings.BASE_DIR, 'ml', 'models', 'recommender.pkl')

def load_model():
    """Загружает ML модель, если файл существует"""
    if os.path.exists(MODEL_PATH):
        try:
            import joblib
            return joblib.load(MODEL_PATH)
        except Exception:
            return None
    return None

# Загружаем модель при старте
model = load_model()

def get_recommendations(user_id: int, top_n: int = 5) -> list:
    """
    Возвращает список ID рекомендованных товаров.
    Сейчас это заглушка, которая возвращает случайные товары из БД.
    В будущем здесь будет вызов model.predict()
    """
    # Импортируем модель Product внутри функции, чтобы избежать циклических импортов
    from api.models import Product
    
    # Получаем все ID товаров из базы
    all_product_ids = list(Product.objects.values_list('id', flat=True))
    
    if not all_product_ids:
        return []
        
    # Если бы была реальная модель, мы бы сделали:
    # predicted_ids = model.predict(user_features)
    
    # Пока просто берем случайные top_n товаров
    recommended_ids = random.sample(all_product_ids, min(top_n, len(all_product_ids)))
    
    return recommended_ids