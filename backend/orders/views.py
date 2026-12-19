import csv
from datetime import timedelta

from django.contrib import messages
from django.contrib.auth.decorators import login_required, user_passes_test
from django.db.models import Count, F, Sum
from django.db.models.functions import TruncDate
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone

from cart.cart import Cart
from .forms import OrderForm
from .models import Order, OrderItem
from .services import OutOfStockError, place_order


@login_required
def checkout(request):
    cart = Cart(request)
    lines = cart.lines()

    if not lines:
        messages.info(request, "Корзина пуста.")
        return redirect("orders:list")

    if request.method == "POST":
        form = OrderForm(request.POST)
        if form.is_valid():
            try:
                order = place_order(request.user, form.cleaned_data, lines)
                cart.clear()
                messages.success(request, f"Заказ №{order.pk} оформлен!")
                return redirect("orders:list")
            except OutOfStockError as e:
                messages.error(request, str(e))
    else:
        form = OrderForm(initial={"full_name": request.user.username})

    return render(
        request,
        "orders/checkout.html",
        {"form": form, "lines": lines, "total": cart.total_price()},
    )


@login_required
def order_list(request):
    orders = request.user.orders.all().order_by("-created_at")
    return render(request, "orders/order_list.html", {"orders": orders})


@login_required
def order_detail(request, pk):
    order = get_object_or_404(Order, pk=pk, user=request.user)
    return render(request, "orders/order_detail.html", {"order": order})


def is_manager(user):
    return user.groups.filter(name="Менеджеры").exists() or user.is_superuser


@user_passes_test(is_manager)
def reports(request):
    end_date = timezone.now()
    start_date = end_date - timedelta(days=30)

    orders = Order.objects.filter(status__in=["new", "done"], created_at__gte=start_date)

    revenue_by_day = (
        orders.annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Sum(F("items__price") * F("items__quantity")))
        .order_by("-day")
    )

    orders_by_status = Order.objects.values("status").annotate(count=Count("id"))

    top_products = (
        OrderItem.objects.filter(order__in=orders)
        .values("product__title")
        .annotate(revenue=Sum(F("price") * F("quantity")))
        .order_by("-revenue")[:10]
    )

    context = {
        "revenue_by_day": revenue_by_day,
        "orders_by_status": orders_by_status,
        "top_products": top_products,
    }
    return render(request, "orders/reports.html", context)


@user_passes_test(is_manager)
def export_reports_csv(request):
    response = HttpResponse(content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = 'attachment; filename="revenue_report.csv"'
    response.write("\ufeff")

    writer = csv.writer(response, delimiter=";")
    writer.writerow(["Дата", "Выручка (руб.)"])

    orders = Order.objects.filter(status__in=["new", "done"])
    revenue_by_day = (
        orders.annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Sum(F("items__price") * F("items__quantity")))
        .order_by("-day")
    )

    for item in revenue_by_day:
        writer.writerow([item["day"], item["total"]])

    return response