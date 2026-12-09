import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.decomposition import TruncatedSVD

class CollaborativeRecommender:
    def __init__(self, n_components=10):
        self.n_components = n_components
        self.user_item_matrix = None
        self.user_similarity = None
        self.svd = TruncatedSVD(n_components=n_components, random_state=42)
        self.user_factors = None
    
    def train(self, activities_data):
        action_weights = {'view': 1, 'click': 2, 'like': 4, 'add_to_cart': 6, 'purchase': 10, 'save_for_later': 3}
        activities_data['weight'] = activities_data['action'].map(action_weights)
        
        self.user_item_matrix = activities_data.pivot_table(
            index='user_id', columns='product_id', values='weight', aggfunc='sum', fill_value=0
        )
        # число компонент не может превышать размеры матрицы (малые выборки)
        k = max(1, min(self.n_components, min(self.user_item_matrix.shape) - 1))
        self.svd = TruncatedSVD(n_components=k, random_state=42)
        self.user_factors = self.svd.fit_transform(self.user_item_matrix)
        self.user_similarity = cosine_similarity(self.user_factors)
        return self.user_item_matrix.shape
    
    def score_all(self, user_id, n_neighbors=10):
        """Оценки всех товаров матрицы для пользователя (словарь product_id -> score).
        Для неизвестного пользователя (холодный старт) возвращает пустой словарь."""
        if user_id not in self.user_item_matrix.index:
            return {}
        user_idx = self.user_item_matrix.index.get_loc(user_id)
        sims = self.user_similarity[user_idx].copy()
        sims[user_idx] = -1
        top = np.argsort(sims)[::-1][:n_neighbors]
        weights = np.clip(sims[top], 0, None)
        scores = (self.user_item_matrix.values[top] * weights[:, None]).sum(axis=0)
        return dict(zip(self.user_item_matrix.columns, scores))

    def recommend(self, user_id, top_n=5, exclude_viewed=True):
        if user_id not in self.user_item_matrix.index:
            return []
        user_idx = self.user_item_matrix.index.get_loc(user_id)
        similar_users = self.user_similarity[user_idx]
        top_similar = np.argsort(similar_users)[::-1][1:11]
        
        recommendations = {}
        for similar_idx in top_similar:
            similar_user_id = self.user_item_matrix.index[similar_idx]
            similarity_score = similar_users[similar_idx]
            viewed_items = self.user_item_matrix.loc[similar_user_id]
            viewed_items = viewed_items[viewed_items > 0]
            for product_id, weight in viewed_items.items():
                if product_id not in recommendations:
                    recommendations[product_id] = 0
                recommendations[product_id] += weight * similarity_score
        
        if exclude_viewed:
            user_viewed = set(self.user_item_matrix.loc[user_id][self.user_item_matrix.loc[user_id] > 0].index)
            for product_id in user_viewed:
                if product_id in recommendations:
                    del recommendations[product_id]
        
        sorted_recs = sorted(recommendations.items(), key=lambda x: x[1], reverse=True)
        return [{'product_id': pid, 'score': score} for pid, score in sorted_recs[:top_n]]
