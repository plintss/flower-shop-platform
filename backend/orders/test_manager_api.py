from decimal import Decimal
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APITestCase
from catalog.models import Category, Product
from orders.models import Order

User = get_user_model()


class ManagerOrderApiTests(APITestCase):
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

        managers_group = Group.objects.create(name="Менеджеры")
        cls.manager = User.objects.create_user("manager", password="test-pass-123")
        cls.manager.groups.add(managers_group)

        cls.order = Order.objects.create(
            user=cls.buyer,
            full_name="Анна Смирнова",
            phone="+7 913 000-00-00",
            address="Новосибирск",
            delivery_date="2026-12-25",
            delivery_time="14:00",
        )

    def test_anonymous_cannot_access_manager_orders(self):
        response = self.client.get("/api/manager/orders/")
        self.assertEqual(response.status_code, 401)

    def test_buyer_gets_403_on_manager_orders(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.get("/api/manager/orders/")
        self.assertEqual(response.status_code, 403)

    def test_manager_sees_all_orders(self):
        self.client.force_authenticate(self.manager)
        response = self.client.get("/api/manager/orders/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_manager_filters_orders_by_status(self):
        self.client.force_authenticate(self.manager)
        response = self.client.get("/api/manager/orders/?status=new")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        response = self.client.get("/api/manager/orders/?status=done")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 0)

    def test_manager_can_change_status(self):
        self.client.force_authenticate(self.manager)
        response = self.client.post(
            f"/api/manager/orders/{self.order.pk}/status/",
            {"status": "done"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, "done")

    def test_invalid_status_transition_returns_400(self):
        self.client.force_authenticate(self.manager)
        self.order.status = "done"
        self.order.save()

        response = self.client.post(
            f"/api/manager/orders/{self.order.pk}/status/",
            {"status": "new"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, "done")
        