from django.core.management.base import BaseCommand
from api.models import User, Product, UserActivity
import random
from datetime import datetime, timedelta

class Command(BaseCommand):
    help = 'Генерирует синтетические данные о поведении пользователей'

    def handle(self, *args, **kwargs):
        users = User.objects.all()
        products = Product.objects.all()
        
        if not users or not products:
            self.stdout.write(self.style.ERROR('Нет пользователей или товаров'))
            return
        
        UserActivity.objects.all().delete()
        
        actions = ['view', 'click', 'like', 'add_to_cart', 'purchase', 'save_for_later']
        action_weights = [0.5, 0.2, 0.1, 0.08, 0.05, 0.07]
        
        activities = []
        
        for user in users:
            n_products = random.randint(10, 30)
            selected_products = random.sample(list(products), min(n_products, len(products)))
            
            for product in selected_products:
                n_actions = random.randint(1, 5)
                
                for _ in range(n_actions):
                    action = random.choices(actions, weights=action_weights, k=1)[0]
                    duration = random.randint(5, 300) if action == 'view' else None
                    days_ago = random.randint(0, 60)
                    created_at = datetime.now() - timedelta(days=days_ago)
                    
                    activities.append(UserActivity(
                        user=user,
                        product=product,
                        action=action,
                        duration=duration,
                        created_at=created_at
                    ))
        
        UserActivity.objects.bulk_create(activities)
        self.stdout.write(self.style.SUCCESS(f'Создано {len(activities)} записей о поведении'))
