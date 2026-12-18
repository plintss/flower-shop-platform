from django.urls import path
from . import views

app_name = "cart"

urlpatterns = [
    path("add/<int:product_id>/", views.cart_add, name="add"),
]

from django.urls import path
from . import views

app_name = "cart"

urlpatterns = [
    path("", views.cart_detail, name="detail"), # <-- новая строка
    path("add/<int:product_id>/", views.cart_add, name="add"),
]
