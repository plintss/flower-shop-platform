from django.urls import path
from . import views

app_name = "orders"

urlpatterns = [
    path("checkout/", views.checkout, name="checkout"),
    path("my/", views.order_list, name="list"),    
    path("<int:pk>/", views.order_detail, name="detail"),
    path("reports/", views.reports, name="reports"),
    path("reports/csv/", views.export_reports_csv, name="reports_csv"),
]