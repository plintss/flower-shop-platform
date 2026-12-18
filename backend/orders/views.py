from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from cart.cart import Cart
from .forms import OrderForm
from .services import place_order, OutOfStockError

@login_required
def checkout(request):
    cart = Cart(request)
    lines = cart.lines()
    if not lines:
        messages.info(request, "Корзина пуста.")
        return redirect("cart:detail")

    if request.method == "POST":
        form = OrderForm(request.POST)
        if form.is_valid():
            try:
                order = place_order(request.user, form.cleaned_data, lines)
                cart.clear()
                messages.success(request, f"Заказ №{order.pk} оформлен!")
                return redirect("product_list") # Пока просто на главную
            except OutOfStockError as e:
                messages.error(request, str(e))
    else:
        form = OrderForm(initial={"full_name": request.user.username})

    return render(request, "orders/checkout.html", {"form": form, "lines": lines, "total": cart.total_price()})

from django.contrib.auth.decorators import login_required
from .models import Order, OrderItem

@login_required
def order_list(request):
    # Берем только заказы текущего пользователя!
    orders = request.user.order_set.all().order_by("-created_at")
    return render(request, "orders/order_list.html", {"orders": orders})

@login_required
def order_detail(request, pk):
    # Ищем заказ только среди заказов текущего пользователя (защита от чужих)
    order = get_object_or_404(Order, pk=pk, user=request.user)
    return render(request, "orders/order_detail.html", {"order": order})

from django.contrib.auth.decorators import user_passes_test
from django.db.models import Sum, Count, F
from django.db.models.functions import TruncDate
from datetime import timedelta
from django.utils import timezone

# Функция проверки, что пользователь — менеджер
def is_manager(user):
    return user.groups.filter(name='Менеджеры').exists() or user.is_superuser

@user_passes_test(is_manager)
def reports(request):
    # По умолчанию берем последние 30 дней
    end_date = timezone.now()
    start_date = end_date - timedelta(days=30)

    # Берем только выполненные/новые заказы (без отмененных)
    orders = Order.objects.filter(status__in=['new', 'done'])

    # 1. Выручка по дням
    revenue_by_day = orders.annotate(
        day=TruncDate('created_at')
    ).values('day').annotate(
        total=Sum(F('items__price') * F('items__quantity'))
    ).order_by('-day')

    # 2. Количество заказов по статусам
    orders_by_status = Order.objects.values('status').annotate(count=Count('id'))

    # 3. Топ-10 товаров по выручке
    top_products = OrderItem.objects.filter(
        order__in=orders
    ).values('product__title').annotate(
        revenue=Sum(F('price') * F('quantity'))
    ).order_by('-revenue')[:10]

    context = {
        'revenue_by_day': revenue_by_day,
        'orders_by_status': orders_by_status,
        'top_products': top_products,
    }
    return render(request, 'orders/reports.html', context)

import csv
from django.http import HttpResponse

@user_passes_test(is_manager)
def export_reports_csv(request):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="revenue_report.csv"'
    response.write('\ufeff'.encode('utf8')) # Чтобы Excel видел русские буквы

    writer = csv.writer(response, delimiter=';')
    writer.writerow(['Дата', 'Выручка (руб.)'])

    # Берем те же данные, что и для страницы
    orders = Order.objects.filter(status__in=['new', 'done'])
    revenue_by_day = orders.annotate(
        day=TruncDate('created_at')
    ).values('day').annotate(
        total=Sum(F('items__price') * F('items__quantity'))
    ).order_by('-day')

    for item in revenue_by_day:
        writer.writerow([item['day'], item['total']])

    return response