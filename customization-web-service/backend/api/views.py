from rest_framework import viewsets
from .models import Product, Company
from .serializers import ProductSerializer, CompanySerializer

# Класс для работы с товарами
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()  # Брать все товары
    serializer_class = ProductSerializer # Использовать наш Serializer

# Класс для работы с компаниями
class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
from ml.recommender import get_recommendations
from .models import Product
from .serializers import ProductSerializer

from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['GET'])
def recommendations(request):
    # Импортируем нашу кастомную модель User из приложения api
    from .models import User
    
    # Берём первого пользователя из БД (для демо)
    user = User.objects.first()
    
    if not user:
        return Response({"error": "No users found"}, status=404)
    
    recommended_ids = get_recommendations(user.id)
    products = Product.objects.filter(id__in=recommended_ids)
    serializer = ProductSerializer(products, many=True)
    
    return Response(serializer.data)