from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
# Импортируем ваши ViewSet и новую функцию recommendations
from api.views import ProductViewSet, CompanyViewSet, recommendations

# Создаем роутер для стандартных API (товары, компании)
router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'companies', CompanyViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    # Подключаем роутер по адресу /api/
    path('api/', include(router.urls)),
    # Добавляем отдельный путь для рекомендаций
    path('api/recommendations/', recommendations, name='recommendations'),
]