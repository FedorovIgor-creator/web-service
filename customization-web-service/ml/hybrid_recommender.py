"""Гибридный рекомендатель: контентная + коллаборативная + геолокационная компоненты."""
import numpy as np
from ml.content_recommender import ContentRecommender
from ml.collaborative_recommender import CollaborativeRecommender
from ml.geo import haversine_km, proximity_score

ACTION_WEIGHTS = {'view': 1, 'click': 2, 'like': 4, 'add_to_cart': 6, 'purchase': 10, 'save_for_later': 3}


def _norm(v):
    v = np.asarray(v, dtype=float)
    m = v.max() if v.size else 0
    return v / m if m > 0 else v


class HybridRecommender:
    """score = w_c * content + w_cf * collaborative + w_g * geo   (каждая компонента нормирована в [0, 1]).

    Геокомпонента — близость пользователя к мастерской товара (haversine + экспоненциальное затухание).
    Для пользователя без координат w_g не применяется (оценка строится по остальным компонентам).
    """

    def __init__(self, w_content=0.3, w_collab=0.4, w_geo=0.3, geo_scale_km=5.0):
        self.w_content, self.w_collab, self.w_geo = w_content, w_collab, w_geo
        self.geo_scale_km = geo_scale_km
        self.content = ContentRecommender()
        self.collab = CollaborativeRecommender()

    def train(self, products_data, activities_df, product_coords):
        """product_coords: dict product_id -> (lat, lng) мастерской, которая делает товар."""
        self.content.train(products_data)
        self.collab.train(activities_df.copy())
        self.product_ids = list(self.content.products_df['id'])
        self.coords = np.array([product_coords[p] for p in self.product_ids], dtype=float)
        # история пользователей (для профиля и исключения уже виденного)
        a = activities_df.copy()
        a['w'] = a['action'].map(ACTION_WEIGHTS)
        self.history = {u: g.groupby('product_id')['w'].sum().to_dict() for u, g in a.groupby('user_id')}

    def components(self, user_id, user_loc=None, history=None):
        """Нормированные в [0, 1] компоненты оценки (content, collab, geo) и множество уже виденных товаров."""
        hist = self.history.get(user_id, {}) if history is None else history
        c = _norm(self.content.score_for_user(hist))
        cf = self.collab.score_all(user_id)
        f = _norm([cf.get(p, 0.0) for p in self.product_ids])
        if user_loc is not None:
            d = haversine_km(user_loc[0], user_loc[1], self.coords[:, 0], self.coords[:, 1])
            g = proximity_score(d, self.geo_scale_km)
        else:
            g = np.zeros(len(self.product_ids))
        seen = np.array([p in hist for p in self.product_ids])
        return c, f, g, seen

    def recommend(self, user_id, user_loc=None, top_n=5, history=None, exclude_seen=True,
                  w_content=None, w_collab=None, w_geo=None):
        wc = self.w_content if w_content is None else w_content
        wf = self.w_collab if w_collab is None else w_collab
        wg = self.w_geo if w_geo is None else w_geo
        c, f, g, seen = self.components(user_id, user_loc, history)
        s = wc * c + wf * f + wg * g
        if exclude_seen:
            s = np.where(seen, -1.0, s)
        order = np.argsort(s)[::-1][:top_n]
        return [{'product_id': self.product_ids[i], 'score': float(s[i]), 'method': 'hybrid'} for i in order]
