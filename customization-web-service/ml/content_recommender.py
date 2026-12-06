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
        self.products_df = pd.DataFrame(products_data)
        texts = []
        for _, row in self.products_df.iterrows():
            text = f"{row['name']} {row['category']} {' '.join(row.get('customization_options', []))}"
            texts.append(text)
        self.product_features = self.tfidf.fit_transform(texts)
        return self.product_features.shape
    
    def recommend(self, product_id, top_n=5):
        if product_id not in self.products_df['id'].values:
            return []
        idx = self.products_df[self.products_df['id'] == product_id].index[0]
        similarities = cosine_similarity(self.product_features[idx], self.product_features)[0]
        similarities[idx] = 0
        top_indices = np.argsort(similarities)[::-1][:top_n]
        return [
            {'product_id': self.products_df.iloc[i]['id'], 'score': float(similarities[i])}
            for i in top_indices
        ]
