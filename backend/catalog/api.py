from rest_framework import permissions, viewsets
from rest_framework.routers import DefaultRouter

from .models import Category, Occasion, Product
from .serializers import CategorySerializer, OccasionSerializer, ProductSerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class OccasionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Occasion.objects.all()
    serializer_class = OccasionSerializer
    permission_classes = [permissions.AllowAny]


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Product.objects.exclude(status=Product.Status.HIDDEN)
        .select_related("category")
        .prefetch_related("occasions")
    )
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]


router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("occasions", OccasionViewSet)
router.register("products", ProductViewSet)
urlpatterns = router.urls