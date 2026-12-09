from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Product, Company, User, UserActivity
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
    user_id = request.query_params.get('user_id')
    product_id = request.query_params.get('product_id')
    
    if not user_id:
        user = User.objects.first()
        if not user:
            return Response({"error": "No users found"}, status=404)
        user_id = user.id
    
    lat = request.query_params.get('lat')
    lng = request.query_params.get('lng')
    try:
        user_loc = (float(lat), float(lng)) if lat and lng else None
    except ValueError:
        return Response({"error": "lat and lng must be numbers"}, status=400)
    if user_loc is None:
        u = User.objects.filter(id=int(user_id)).first()
        if u and u.lat is not None and u.lng is not None:
            user_loc = (u.lat, u.lng)

    recommended_ids = get_recommendations(int(user_id), user_loc=user_loc)
    products = Product.objects.filter(id__in=recommended_ids)
    # сохраняем порядок ранжирования
    order = {pid: i for i, pid in enumerate(recommended_ids)}
    products = sorted(products, key=lambda p: order[p.id])
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def track_activity(request):
    user_id = request.data.get('user_id')
    product_id = request.data.get('product_id')
    action = request.data.get('action')
    duration = request.data.get('duration')
    
    if not user_id or not product_id or not action:
        return Response({"error": "user_id, product_id and action required"}, status=400)
    
    UserActivity.objects.create(
        user_id=user_id,
        product_id=product_id,
        action=action,
        duration=duration
    )
    return Response({'status': 'ok'})
