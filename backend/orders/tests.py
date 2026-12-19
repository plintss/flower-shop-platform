from django.test import TestCase
from django.urls import reverse
from django.contrib.auth.models import User, Group
from catalog.models import Category, Product
from orders.models import Order
from datetime import date, time
import datetime

#class OrderTests(TestCase):
