from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, CompanyViewSet, recommendations

router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'companies', CompanyViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('recommendations/', recommendations, name='recommendations'),
]
