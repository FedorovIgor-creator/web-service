import os
from django.conf import settings

# Обученная гибридная модель (создаётся командой: python -m ml.train_models)
MODEL_PATH = os.path.join(settings.BASE_DIR, 'ml', 'models', 'hybrid.pkl')


def load_model():
    if os.path.exists(MODEL_PATH):
        try:
            import joblib
            return joblib.load(MODEL_PATH)
        except Exception:
            return None
    return None


model = load_model()


def _popular(top_n):
    """Резервный вариант (холодный старт / нет модели): самые популярные товары по взвешенным действиям."""
    from django.db.models import Count
    from api.models import Product
    ids = list(Product.objects.annotate(n=Count('activities')).order_by('-n', 'id').values_list('id', flat=True)[:top_n])
    return ids


def get_recommendations(user_id: int, top_n: int = 5, user_loc=None) -> list:
    """ID рекомендованных товаров.

    Гибридная модель (контент + коллаборативная + геопозиция) если она обучена и пользователь ей известен;
    иначе — популярные товары.
    """
    if model is not None and user_id in model.history:
        recs = model.recommend(user_id, user_loc=user_loc, top_n=top_n)
        return [int(r['product_id']) for r in recs]
    return _popular(top_n)
