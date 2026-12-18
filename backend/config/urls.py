from django.contrib import admin
from django.urls import path, include  
from catalog import views  # <-- импортируем наши взгляды
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path('accounts/', include('django.contrib.auth.urls')),
    path("", views.product_list, name="product_list"), # <-- главная страница
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/catalog/", include("catalog.api")),
    path("api/auth/", include("accounts.api")),
    path("api/", include("orders.api")),
    path("accounts/", include("django.contrib.auth.urls")),
    path("cart/", include("cart.urls")), # <--- добавь эту строку
    path("", views.product_list, name="product_list"),
    path("orders/", include("orders.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)