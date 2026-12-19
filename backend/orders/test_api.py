from decimal import Decimal
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APITestCase
from catalog.models import Category, Product
from orders.models import Order

User = get_user_model()


class OrderApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category = Category.objects.create(name="Розы", slug="rozy")
        cls.product = Product.objects.create(
            title="Букет из 15 роз",
            category=cls.category,
            price=Decimal("2500.00"),
            stock=5,
        )
        cls.buyer = User.objects.create_user("anna", password="test-pass-123")
        cls.other = User.objects.create_user("boris", password="test-pass-123")

    def order_payload(self, quantity=1, price=None):
        item = {"product_id": self.product.pk, "quantity": quantity}
        if price is not None:
            item["price"] = price
        return {
            "full_name": "Анна Смирнова",
            "phone": "+7 913 000-00-00",
            "address": "Новосибирск, ул. Ленина, 1",
            "delivery_date": "2026-12-25",
            "delivery_time": "14:00",
            "postcard_text": "С праздником!",
            "items": [item],
        }

    def test_orders_require_authentication(self):
        response = self.client.post(
            "/api/orders/", self.order_payload(), format="json"
        )
        self.assertEqual(response.status_code, 401)

    def test_order_uses_price_from_database_and_decreases_stock(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.post(
            "/api/orders/", self.order_payload(quantity=2, price=1), format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_price"], 5000)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)

    def test_out_of_stock_returns_400_and_creates_nothing(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.post(
            "/api/orders/", self.order_payload(quantity=6), format="json"
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())

    def test_user_sees_only_own_orders(self):
        self.client.force_authenticate(self.buyer)
        order_id = self.client.post(
            "/api/orders/", self.order_payload(), format="json"
        ).data["id"]

        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get("/api/orders/").data, [])
        self.assertEqual(
            self.client.get(f"/api/orders/{order_id}/").status_code, 404
        )