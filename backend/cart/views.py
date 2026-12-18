from django.shortcuts import get_object_or_404, redirect
from django.views.decorators.http import require_POST
from catalog.models import Product
from .cart import Cart

@require_POST
def cart_add(request, product_id):
    product = get_object_or_404(Product, pk=product_id)
    cart = Cart(request)
    cart.add(product, quantity=1)
    return redirect("product_list")

from django.shortcuts import render

def cart_detail(request):
    cart = Cart(request)
    lines = cart.lines()
    total = cart.total_price()
    return render(request, "cart/detail.html", {"lines": lines, "total": total})