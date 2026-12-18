from django.test import TestCase
from django.urls import reverse
from django.contrib.auth.models import User, Group
from catalog.models import Category, Product
from orders.models import Order
from datetime import date, time
import datetime

class OrderTests(TestCase):
    def setUp(self):
        # Создаем пользователя
        self.user = User.objects.create_user(username='testuser', password='password123')
        
        # Создаем категорию и товар
        self.category = Category.objects.create(name='Букеты', slug='bukety')
        self.product = Product.objects.create(
            title='Букет роз', category=self.category, price=1000, stock=5
        )

    def test_delivery_time_rule(self):
        """Тест бизнес-правила: нельзя заказать на 23:00"""
        self.client.login(username='testuser', password='password123')
        # Добавляем в корзину через сессию
        session = self.client.session
        session['cart'] = {str(self.product.pk): 1}
        session.save()

        # Пытаемся оформить заказ на 23:00
        response = self.client.post(reverse('orders:checkout'), {
            'full_name': 'Иван',
            'phone': '123',
            'address': 'Улица',
            'delivery_date': date.today() + datetime.timedelta(days=1),
            'delivery_time': time(23, 0), # <- Нарушаем правило
            'postcard_text': 'С праздником!'
        })
        
        # Проверяем, что форма вернулась с ошибкой (статус 200), а заказ не создался
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Доставка работает только с 9:00 до 21:00")
        self.assertEqual(Order.objects.count(), 0)

    def test_successful_order(self):
        """Тест: успешное создание заказа и списание остатков"""
        self.client.login(username='testuser', password='password123')
        session = self.client.session
        session['cart'] = {str(self.product.pk): 2} # Берем 2 шт
        session.save()

        response = self.client.post(reverse('orders:checkout'), {
            'full_name': 'Иван',
            'phone': '123',
            'address': 'Улица',
            'delivery_date': date.today() + datetime.timedelta(days=1),
            'delivery_time': time(14, 0), # <- Правильное время
            'postcard_text': 'С праздником!'
        })

        # Проверяем, что заказ создался
        self.assertEqual(Order.objects.count(), 1)
        
        # Проверяем, что остаток списался (было 5, стало 3)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)

    def test_reports_access(self):
        """Тест: обычный пользователь не может зайти в отчеты"""
        self.client.login(username='testuser', password='password123')
        response = self.client.get(reverse('orders:reports'))
        # Должен быть редирект на страницу входа (302) или отказ (403), 
        # но так как стоит @user_passes_test, он редиректит на логин
        self.assertNotEqual(response.status_code, 200)