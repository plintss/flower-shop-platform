from rest_framework import serializers
from .models import Category, Occasion, Product


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class OccasionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Occasion
        fields = ["id", "name", "slug"]


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name")
    category_slug = serializers.CharField(source="category.slug")
    occasions = serializers.StringRelatedField(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "category",
            "category_slug",
            "occasions",
            "description",
            "price",
            "stock",
            "status",
            "image",
        ]

class ProductManagerSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "category",
            "category_name",
            "occasions",
            "description",
            "price",
            "stock",
            "status",
            "image",
        ]