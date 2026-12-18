from django.db import transaction
from django.db.models import F
from catalog.models import Product
from .models import Order, OrderItem


class OutOfStockError(Exception):
    pass


@transaction.atomic
def place_order(user, order_data, cart_lines):
    """Создаёт заказ из строк корзины и списывает товар со склада.

    order_data — словарь с полями Order (full_name, phone, address,
    delivery_date, delivery_time, postcard_text) из формы на сайте
    или из сериализатора API.
    """
    product_ids = [line.product.pk for line in cart_lines]
    products = Product.objects.select_for_update().in_bulk(product_ids)
    order = Order.objects.create(user=user, **order_data)

    for line in cart_lines:
        product = products[line.product.pk]
        if product.stock < line.quantity:
            raise OutOfStockError(f"Товара «{product.title}» не хватает на складе.")

        OrderItem.objects.create(
            order=order,
            product=product,
            price=product.price,
            quantity=line.quantity,
        )
        Product.objects.filter(pk=product.pk).update(
            stock=F("stock") - line.quantity
        )

    return order