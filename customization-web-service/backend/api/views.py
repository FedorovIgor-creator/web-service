from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Product, Company, User,UserActivity 
from .serializers import ProductSerializer, CompanySerializer
from ml.recommender import get_recommendations


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['category', 'price']
    search_fields = ['name', 'category']
    ordering_fields = ['price', 'name']


class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    filter_backends = [SearchFilter]
    search_fields = ['name', 'address']


@api_view(['GET'])
def recommendations(request):
    user = User.objects.first()
    if not user:
        return Response({"error": "No users found"}, status=404)
    recommended_ids = get_recommendations(user.id)
    products = Product.objects.filter(id__in=recommended_ids)
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def track_activity(request):
    user_id = request.data.get('user_id')
    product_id = request.data.get('product_id')
    action = request.data.get('action')  # 'view', 'click', 'like'
    
    UserActivity.objects.create(
        user_id=user_id,
        product_id=product_id,
        action=action
    )
    return Response({'status': 'ok'})
