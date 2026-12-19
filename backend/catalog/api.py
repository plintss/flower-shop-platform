from django.db.models import Q
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import permissions, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.routers import DefaultRouter

from .models import Category, Occasion, Product
from .serializers import CategorySerializer, OccasionSerializer, ProductSerializer


class ProductPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 50


@extend_schema_view(
    list=extend_schema(
        summary="Список категорий",
        description="Все категории товаров.",
    ),
    retrieve=extend_schema(summary="Категория по id"),
)
class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


@extend_schema_view(
    list=extend_schema(
        summary="Список поводов",
        description="Все поводы (праздники, события).",
    ),
    retrieve=extend_schema(summary="Повод по id"),
)
class OccasionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Occasion.objects.all()
    serializer_class = OccasionSerializer
    permission_classes = [permissions.AllowAny]


@extend_schema_view(
    list=extend_schema(
        summary="Список товаров",
        description=(
            "Постраничный каталог. Параметры: "
            "?page=, ?page_size=, ?category=<slug>, ?occasion=<slug>, "
            "?search= (без учёта регистра), "
            "?ordering=price|-price|title|-title."
        ),
    ),
    retrieve=extend_schema(summary="Товар по id"),
)
class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = ProductPagination

    def get_queryset(self):
        queryset = (
            Product.objects.exclude(status=Product.Status.HIDDEN)
            .select_related("category")
            .prefetch_related("occasions")
            .order_by("id")
        )

        params = self.request.query_params

        category = params.get("category")
        if category:
            queryset = queryset.filter(category__slug=category)

        occasion = params.get("occasion")
        if occasion:
            queryset = queryset.filter(occasions__slug=occasion)

        search = params.get("search")
        if search:
            search_lower = search.strip().lower()
            matching_ids = [
                product.id
                for product in queryset
                if search_lower in product.title.lower()
                or search_lower in (product.description or "").lower()
            ]
            queryset = queryset.filter(id__in=matching_ids)

        ordering = params.get("ordering")
        allowed_ordering = {
            "price": "price",
            "-price": "-price",
            "title": "title",
            "-title": "-title",
        }
        if ordering in allowed_ordering:
            queryset = queryset.order_by(allowed_ordering[ordering])

        return queryset.distinct()


router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("occasions", OccasionViewSet, basename="occasion")
router.register("products", ProductViewSet, basename="product")
urlpatterns = router.urls