from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, CompanyViewSet, recommendations, track_activity

router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'companies', CompanyViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('recommendations/', recommendations, name='recommendations'),
    path('track/', track_activity, name='track_activity'),
]
