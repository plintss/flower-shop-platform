from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from catalog.manager_api import ProductManagerViewSet

manager_router = DefaultRouter()
manager_router.register("products", ProductManagerViewSet, basename="manager-product")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/catalog/", include("catalog.api")),
    path("api/auth/", include("accounts.api")),
    path("api/manager/", include(manager_router.urls)),
    path("api/", include("orders.api")),
    # ... твои старые маршруты для сайта: "", "cart/", "orders/" и т.д.
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)