import random
from django.core.management.base import BaseCommand
from api.models import User, Company, Product

CATEGORIES = {
    'Футболки': ['принт', 'вышивка', 'размер'], 'Кружки': ['принт', 'гравировка'],
    'Обувь': ['роспись', 'перекрас подошвы'], 'Сумки': ['вышивка', 'материал'],
    'Украшения': ['гравировка', 'материал'], 'Мебель': ['материал', 'цвет'],
    'Подарки': ['гравировка', 'упаковка'], 'Одежда': ['пошив', 'вышивка'],
}
CENTERS = [(55.75, 37.62), (55.83, 37.50), (55.68, 37.55), (55.80, 37.75), (55.70, 37.72)]


class Command(BaseCommand):
    help = 'Создаёт демо-данные: мастерские, товары и пользователей с координатами (для проверки рекомендаций)'

    def handle(self, *args, **kwargs):
        random.seed(7)
        companies = []
        for i in range(12):
            c = random.choice(CENTERS)
            lat, lng = c[0] + random.gauss(0, 0.03), c[1] + random.gauss(0, 0.05)
            companies.append(Company.objects.get_or_create(
                name=f'Мастерская №{i + 1}',
                defaults=dict(address=f'Москва, демо-адрес {i + 1}', location=f'{lat:.6f},{lng:.6f}',
                              phone='+79990000000', description='Демо-мастерская'))[0])
        for i in range(60):
            cat = random.choice(list(CATEGORIES))
            Product.objects.get_or_create(
                name=f'{cat} #{i + 1}',
                defaults=dict(category=cat, price=random.randint(5, 80) * 100,
                              customization_options=random.sample(CATEGORIES[cat], k=random.randint(1, len(CATEGORIES[cat]))),
                              company=random.choice(companies)))
        for i in range(60):
            if not User.objects.filter(username=f'demo{i + 1}').exists():
                c = random.choice(CENTERS)
                User.objects.create_user(username=f'demo{i + 1}', password='demo12345',
                                         lat=c[0] + random.gauss(0, 0.04), lng=c[1] + random.gauss(0, 0.07))
        self.stdout.write(self.style.SUCCESS(
            f'Готово: компаний {Company.objects.count()}, товаров {Product.objects.count()}, пользователей {User.objects.count()}'))
