from ml.content_recommender import ContentRecommender
from ml.collaborative_recommender import CollaborativeRecommender

class HybridRecommender:
    def __init__(self, content_weight=0.4, collaborative_weight=0.6):
        self.content_recommender = ContentRecommender()
        self.collaborative_recommender = CollaborativeRecommender()
        self.content_weight = content_weight
        self.collaborative_weight = collaborative_weight
    
    def train(self, products_data, activities_data):
        content_shape = self.content_recommender.train(products_data)
        collab_shape = self.collaborative_recommender.train(activities_data)
        return {'content': content_shape, 'collaborative': collab_shape}
    
    def recommend(self, user_id, product_id=None, top_n=5):
        content_recs = []
        collab_recs = []
        
        if product_id:
            content_recs = self.content_recommender.recommend(product_id, top_n * 2)
        collab_recs = self.collaborative_recommender.recommend(user_id, top_n * 2)
        
        all_recs = {}
        for rec in content_recs:
            pid = rec['product_id']
            if pid not in all_recs:
                all_recs[pid] = 0
            all_recs[pid] += rec['score'] * self.content_weight
        
        for rec in collab_recs:
            pid = rec['product_id']
            if pid not in all_recs:
                all_recs[pid] = 0
            all_recs[pid] += rec['score'] * self.collaborative_weight
        
        sorted_recs = sorted(all_recs.items(), key=lambda x: x[1], reverse=True)
        return [{'product_id': pid, 'score': score, 'method': 'hybrid'} for pid, score in sorted_recs[:top_n]]
