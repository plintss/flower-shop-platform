from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand

from catalog.models import Category, Occasion, Product

User = get_user_model()


CATEGORIES = [
    ("Монобукеты", "monobukety"),
    ("Авторские букеты", "avtorskie-bukety"),
    ("Подарки", "podarki"),
    ("Комнатные", "komnatnye"),
]

OCCASIONS = [
    ("8 Марта", "8-marta"),
    ("День рождения", "den-rozhdeniya"),
    ("Свадьба", "svadba"),
    ("Без повода", "bez-povoda"),
]

PRODUCTS = [
    ("Букет из 101 алой розы", "monobukety", "15000", 6, "101 красная роза с эвкалиптом"),
    ("Букет из 51 розы", "monobukety", "7500", 5, "51 роза в крафтовой упаковке"),
    ("Букет из 25 роз", "monobukety", "3900", 7, "25 роз классика"),
    ("Букет из 15 роз", "monobukety", "2500", 8, "15 роз классика"),
    ("Букет из 9 роз", "monobukety", "1700", 11, "9 роз в упаковке"),
    ("Букет «Нежность»", "avtorskie-bukety", "5000", 8, "Пионы и розы светлых оттенков"),
    ("Букет «Осень»", "avtorskie-bukety", "4000", 6, "Тёплая осенняя композиция"),
    ("Букет «Весна»", "avtorskie-bukety", "3200", 10, "Тюльпаны и веточки"),
    ("Букет «Рассвет»", "avtorskie-bukety", "4500", 4, "Авторская композиция"),
    ("Букет «Закат»", "avtorskie-bukety", "4800", 5, "Авторская композиция"),
    ("Плюшевый мишка", "podarki", "1500", 19, "Мягкий мишка с розой"),
    ("Медведь 2м", "podarki", "5000", 6, "Большой плюшевый медведь"),
    ("Коробка конфет", "podarki", "800", 12, "Ассорти шоколадных конфет"),
    ("Клубника в шоколаде, 20 шт", "podarki", "3500", 5, "Клубника в белом шоколаде"),
    ("Открытка ручной работы", "podarki", "300", 50, "Поздравительная открытка"),
    ("Шары с гелием, 10 шт", "podarki", "1200", 30, "Комплект воздушных шаров"),
    ("Свеча ароматическая", "podarki", "700", 15, "Ароматическая свеча"),
    ("Монстера в горшке", "komnatnye", "1800", 7, "Крупное комнатное растение"),
    ("Кактус в горшке", "komnatnye", "500", 20, "Мини-кактус"),
    ("Фиалка", "komnatnye", "600", 12, "Цветущая фиалка"),
    ("Спатифиллум", "komnatnye", "900", 9, "Цветок «женское счастье»"),
    ("Орхидея", "komnatnye", "2200", 4, "Орхидея фаленопсис"),
]


class Command(BaseCommand):
    help = "Наполняет базу демо-данными (без дублей при повторном запуске)."

    def handle(self, *args, **options):
        categories = {}
        for name, slug in CATEGORIES:
            category, _ = Category.objects.get_or_create(
                slug=slug, defaults={"name": name}
            )
            categories[slug] = category

        occasions = {}
        for name, slug in OCCASIONS:
            occasion, _ = Occasion.objects.get_or_create(
                slug=slug, defaults={"name": name}
            )
            occasions[slug] = occasion

        created_products = 0
        for title, category_slug, price, stock, description in PRODUCTS:
            product, created = Product.objects.get_or_create(
                title=title,
                defaults={
                    "category": categories[category_slug],
                    "price": Decimal(price),
                    "stock": stock,
                    "description": description,
                    "status": Product.Status.IN_STOCK,
                },
            )
            if created:
                created_products += 1
                product.occasions.add(occasions["bez-povoda"])

        if not User.objects.filter(username="anna").exists():
            User.objects.create_user(
                username="anna",
                email="anna@example.com",
                password="test-pass-123",
                first_name="Анна",
                last_name="Смирнова",
            )

        managers_group, _ = Group.objects.get_or_create(name="Менеджеры")
        manager, created = User.objects.get_or_create(
            username="manager",
            defaults={
                "email": "manager@example.com",
                "first_name": "Мария",
                "last_name": "Менеджер",
            },
        )
        if created:
            manager.set_password("manager-pass-123")
            manager.save()
        manager.groups.add(managers_group)

        self.stdout.write(
            self.style.SUCCESS(
                f"seed_demo: категорий {len(categories)}, поводов {len(occasions)}, "
                f"товаров добавлено {created_products}, пользователи anna и manager готовы."
            )
        )