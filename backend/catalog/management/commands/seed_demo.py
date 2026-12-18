from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from catalog.models import Category, Product, Occasion
from decimal import Decimal

class Command(BaseCommand):
    help = 'Заполняет базу демонстрационными товарами и пользователями'

    def handle(self, *args, **kwargs):
        # 1. Создаем категории
        cat_bukety, _ = Category.objects.get_or_create(slug="bukety", defaults={"name": "Букеты"})
        cat_podarki, _ = Category.objects.get_or_create(slug="podarki", defaults={"name": "Подарки"})

        # 2. Создаем поводы
        occ_8marta, _ = Occasion.objects.get_or_create(slug="8-marta", defaults={"name": "8 Марта"})
        occ_dr, _ = Occasion.objects.get_or_create(slug="dr", defaults={"name": "День рождения"})

        # 3. Создаем товары
        products_data = [
            {"title": "Букет из 15 роз", "category": cat_bukety, "price": Decimal("2500"), "stock": 10, "occasions": [occ_8marta, occ_dr]},
            {"title": "Букет из 51 розы", "category": cat_bukety, "price": Decimal("7500"), "stock": 5, "occasions": [occ_dr]},
            {"title": "Плюшевый мишка", "category": cat_podarki, "price": Decimal("1500"), "stock": 20, "occasions": [occ_dr]},
            {"title": "Коробка конфет", "category": cat_podarki, "price": Decimal("800"), "stock": 15, "occasions": [occ_8marta]},
        ]

        for data in products_data:
            occasions = data.pop("occasions")
            product, created = Product.objects.get_or_create(
                title=data["title"],
                defaults=data
            )
            if created:
                product.occasions.set(occasions)
                self.stdout.write(self.style.SUCCESS(f'Создан товар: {product.title}'))

        # 4. Создаем пользователей (Покупатель и Менеджер)
        if not User.objects.filter(username="buyer").exists():
            User.objects.create_user(username="buyer", password="buyer123", email="buyer@example.com")
            self.stdout.write(self.style.SUCCESS('Создан пользователь buyer (пароль: buyer123)'))

        if not User.objects.filter(username="manager").exists():
            manager = User.objects.create_user(username="manager", password="manager123", email="manager@example.com")
            manager.is_staff = True  # Чтобы мог заходить в админку
            
            # Создаем группу менеджеров, если её нет
            from django.contrib.auth.models import Group
            group, _ = Group.objects.get_or_create(name="Менеджеры")
            manager.groups.add(group)
            manager.save()
            self.stdout.write(self.style.SUCCESS('Создан пользователь manager (пароль: manager123)'))

        self.stdout.write(self.style.SUCCESS('База успешно заполнена!'))