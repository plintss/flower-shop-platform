from rest_framework import viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsManager
from .models import Product
from .serializers import ProductManagerSerializer


class ProductManagerViewSet(viewsets.ModelViewSet):
    queryset = (
        Product.objects.select_related("category")
        .prefetch_related("occasions")
        .order_by("id")
    )
    serializer_class = ProductManagerSerializer
    permission_classes = [IsAuthenticated, IsManager]
    parser_classes = [JSONParser, MultiPartParser, FormParser]