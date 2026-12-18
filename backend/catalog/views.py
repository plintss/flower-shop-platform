from django.shortcuts import render
from .models import Product, Occasion

def product_list(request):
    products = Product.objects.filter(status="in_stock").order_by("-created_at")
    
    # Получаем параметры из адреса (GET-запрос)
    occasion_slug = request.GET.get("occasion")
    min_price = request.GET.get("min_price")
    max_price = request.GET.get("max_price")

    # Фильтр по поводу
    if occasion_slug:
        products = products.filter(occasions__slug=occasion_slug)

    # Фильтр по цене
    if min_price:
        products = products.filter(price__gte=min_price)
    if max_price:
        products = products.filter(price__lte=max_price)

    # Передаем все поводы в шаблон для выпадающего списка
    occasions = Occasion.objects.all()

    context = {
        "products": products,
        "occasions": occasions,
        "current_occasion": occasion_slug,
        "min_price": min_price,
        "max_price": max_price,
    }
    return render(request, "catalog/product_list.html", context)
