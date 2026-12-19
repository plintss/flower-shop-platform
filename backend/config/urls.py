from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from catalog.manager_api import ProductManagerViewSet

manager_router = DefaultRouter()
manager_router.register("products", ProductManagerViewSet, basename="manager-product")

urlpatterns = [
    path("admin/", admin.site.urls),

    # Документация API
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),

    # API каталога, входа, заказов
    path("api/catalog/", include("catalog.api")),
    path("api/auth/", include("accounts.api")),

    # API менеджера: отчёты и товары
    path("api/manager/reports/", include("orders.reports_api")),
    path("api/manager/", include(manager_router.urls)),

    # Заказы покупателя: /api/orders/, /api/orders/<id>/
    path("api/", include("orders.api")),

    # Старые страницы сайта на шаблонах
    path("orders/", include("orders.urls")),

    # Заглушка для шаблонов старого сайта: {% url 'product_list' %}
    path("", lambda request: HttpResponse("Каталог"), name="product_list"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)