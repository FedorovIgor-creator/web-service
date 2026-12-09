import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pandas as pd


class ContentRecommender:
    def __init__(self):
        self.tfidf = TfidfVectorizer(max_features=100)
        self.product_features = None
        self.products_df = None

    def train(self, products_data):
        self.products_df = pd.DataFrame(products_data).reset_index(drop=True)
        texts = []
        for _, row in self.products_df.iterrows():
            opts = row.get('customization_options', []) or []
            texts.append(f"{row['name']} {row['category']} {' '.join(opts)}")
        self.product_features = self.tfidf.fit_transform(texts)
        self._pos = {pid: i for i, pid in enumerate(self.products_df['id'])}
        return self.product_features.shape

    def recommend(self, product_id, top_n=5):
        """Товары, похожие на заданный товар."""
        if product_id not in self._pos:
            return []
        idx = self._pos[product_id]
        sims = cosine_similarity(self.product_features[idx], self.product_features)[0]
        sims[idx] = 0
        top = np.argsort(sims)[::-1][:top_n]
        return [{'product_id': self.products_df.iloc[i]['id'], 'score': float(sims[i])} for i in top]

    def score_for_user(self, history):
        """Оценки всех товаров для пользователя.

        history: dict {product_id: вес взаимодействия}. Профиль пользователя —
        взвешенное среднее TF-IDF-векторов товаров, с которыми он взаимодействовал.
        Возвращает np.ndarray длины = числу товаров (в порядке products_df).
        """
        rows = [(self._pos[p], w) for p, w in history.items() if p in self._pos]
        if not rows:
            return np.zeros(len(self.products_df))
        idx, w = zip(*rows)
        profile = np.asarray(self.product_features[list(idx)].multiply(np.array(w)[:, None]).sum(axis=0))
        return cosine_similarity(profile, self.product_features)[0]
