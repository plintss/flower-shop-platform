from django.db import models

class Category(models.Model):
    name = models.CharField("Название", max_length=100)
    slug = models.SlugField("Ссылка (slug)", max_length=100, unique=True)

    class Meta:
        verbose_name = "Категория"
        verbose_name_plural = "Категории"

    def __str__(self):
        return self.name

class Occasion(models.Model):
    name = models.CharField("Название", max_length=100)
    slug = models.SlugField("Ссылка (slug)", max_length=100, unique=True)

    class Meta:
        verbose_name = "Повод"
        verbose_name_plural = "Поводы"

    def __str__(self):
        return self.name

class Product(models.Model):
    class Status(models.TextChoices):
        IN_STOCK = "in_stock", "В наличии"
        OUT_OF_STOCK = "out_of_stock", "Нет в наличии"
        HIDDEN = "hidden", "Скрыт"

    title = models.CharField("Название", max_length=200)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, verbose_name="Категория")
    occasions = models.ManyToManyField(Occasion, verbose_name="Поводы", blank=True)
    price = models.DecimalField("Цена", max_digits=10, decimal_places=2)
    description = models.TextField("Описание", blank=True)
    image = models.ImageField("Фото", upload_to="products/", blank=True, null=True)
    status = models.CharField("Статус", max_length=20, choices=Status.choices, default=Status.IN_STOCK)
    stock = models.PositiveIntegerField("Остаток на складе", default=10) 
    created_at = models.DateTimeField("Добавлен", auto_now_add=True)

    class Meta:
        verbose_name = "Товар"
        verbose_name_plural = "Товары"

    def __str__(self):
        return self.title
        