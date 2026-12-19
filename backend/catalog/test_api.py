from decimal import Decimal
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APITestCase
from catalog.models import Category, Occasion, Product

User = get_user_model()


class CatalogApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category = Category.objects.create(name="Розы", slug="rozy")
        cls.other_category = Category.objects.create(name="Подарки", slug="podarki")
        cls.occasion = Occasion.objects.create(name="8 Марта", slug="8-marta")

        cls.product1 = Product.objects.create(
            title="Букет из 15 роз",
            category=cls.category,
            price=Decimal("2500.00"),
            stock=5,
        )
        cls.product1.occasions.add(cls.occasion)

        cls.product2 = Product.objects.create(
            title="Плюшевый мишка",
            category=cls.other_category,
            price=Decimal("1500.00"),
            stock=10,
        )

        cls.product_hidden = Product.objects.create(
            title="Скрытый товар",
            category=cls.category,
            price=Decimal("100.00"),
            stock=1,
            status=Product.Status.HIDDEN,
        )

        cls.buyer = User.objects.create_user("buyer", password="test-pass-123")
        managers_group = Group.objects.create(name="Менеджеры")
        cls.manager = User.objects.create_user("manager", password="test-pass-123")
        cls.manager.groups.add(managers_group)

    def setUp(self):
        self.product1.occasions.set([self.occasion])

    def test_catalog_is_public_and_hides_hidden(self):
        response = self.client.get("/api/catalog/products/")
        self.assertEqual(response.status_code, 200)
        titles = [p["title"] for p in response.data["results"]]
        self.assertIn("Букет из 15 роз", titles)
        self.assertIn("Плюшевый мишка", titles)
        self.assertNotIn("Скрытый товар", titles)

    def test_catalog_has_pagination_fields(self):
        response = self.client.get("/api/catalog/products/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("count", response.data)
        self.assertIn("results", response.data)

    def test_catalog_filter_by_category(self):
        response = self.client.get("/api/catalog/products/?category=podarki")
        self.assertEqual(response.status_code, 200)
        titles = [p["title"] for p in response.data["results"]]
        self.assertEqual(titles, ["Плюшевый мишка"])

    def test_catalog_search_case_insensitive(self):
        response = self.client.get("/api/catalog/products/?search=РОЗ")
        self.assertEqual(response.status_code, 200)
        titles = [p["title"] for p in response.data["results"]]
        self.assertEqual(titles, ["Букет из 15 роз"])

    def test_catalog_ordering_by_price(self):
        response = self.client.get("/api/catalog/products/?ordering=price")
        self.assertEqual(response.status_code, 200)
        prices = [p["price"] for p in response.data["results"]]
        self.assertEqual(prices, sorted(prices))

    def test_catalog_ordering_by_price_desc(self):
        response = self.client.get("/api/catalog/products/?ordering=-price")
        self.assertEqual(response.status_code, 200)
        prices = [p["price"] for p in response.data["results"]]
        self.assertEqual(prices, sorted(prices, reverse=True))

    def test_catalog_filter_by_occasion(self):
        response = self.client.get("/api/catalog/products/?occasion=8-marta")
        self.assertEqual(response.status_code, 200)
        titles = [p["title"] for p in response.data["results"]]
        self.assertEqual(titles, ["Букет из 15 роз"])

    def test_me_returns_is_manager_false_for_buyer(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["is_manager"])

    def test_me_returns_is_manager_true_for_manager(self):
        self.client.force_authenticate(self.manager)
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["is_manager"])