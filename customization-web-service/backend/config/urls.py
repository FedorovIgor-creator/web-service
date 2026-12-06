from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api.views import ProductViewSet, CompanyViewSet, recommendations, track_activity

router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'companies', CompanyViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/recommendations/', recommendations, name='recommendations'),
    path('api/track-activity/', track_activity, name='track_activity'),
]
