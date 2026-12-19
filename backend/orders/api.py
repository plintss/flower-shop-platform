from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter

from accounts.permissions import IsManager
from .models import Order
from .serializers import OrderSerializer


class OrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = OrderSerializer

    def get_queryset(self):
        return self.request.user.orders.prefetch_related("items__product")


class ManagerOrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = OrderSerializer
    permission_classes = [IsManager]

    def get_queryset(self):
        queryset = (
            Order.objects.prefetch_related("items__product")
            .order_by("-created_at")
        )
        status = self.request.query_params.get("status")
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    @action(detail=True, methods=["post"], url_path="status")
    def change_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")

        allowed = {
            "new": ["done", "cancelled"],
            "done": [],
            "cancelled": [],
        }

        if new_status not in allowed.get(order.status, []):
            return Response(
                {
                    "detail": (
                        f"Недопустимый переход статуса: "
                        f"{order.status} → {new_status}"
                    )
                },
                status=400,
            )

        order.status = new_status
        order.save(update_fields=["status"])
        return Response(self.get_serializer(order).data)


router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")
router.register("manager/orders", ManagerOrderViewSet, basename="manager-order")
urlpatterns = router.urls