from django import forms
from django.utils import timezone
from datetime import timedelta, time
from .models import Order

class OrderForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ["full_name", "phone", "address", "delivery_date", "delivery_time", "postcard_text"]
        widgets = {
            "delivery_date": forms.DateInput(attrs={"type": "date"}),
            "delivery_time": forms.TimeInput(attrs={"type": "time"}),
            "postcard_text": forms.Textarea(attrs={"rows": 3}),
        }

    def clean(self):
        cleaned_data = super().clean()
        delivery_date = cleaned_data.get("delivery_date")
        delivery_time = cleaned_data.get("delivery_time")
        postcard_text = cleaned_data.get("postcard_text")

        if delivery_date and delivery_time:
            # Собираем дату и время в один объект
            delivery_datetime = timezone.make_aware(
                timezone.datetime.combine(delivery_date, delivery_time)
            )
            now = timezone.now()

            # 1. Не раньше чем через 3 часа
            if delivery_datetime < now + timedelta(hours=3):
                self.add_error("delivery_date", "Доставка возможна не раньше, чем через 3 часа.")

            # 2. Не позже чем через 30 дней
            if delivery_datetime > now + timedelta(days=30):
                self.add_error("delivery_date", "Доставка возможна не позже, чем через 30 дней.")

            # 3. Только с 9:00 до 21:00
            if delivery_time < time(9, 0) or delivery_time > time(21, 0):
                self.add_error("delivery_time", "Доставка работает только с 9:00 до 21:00.")

        # 4. Текст открытки до 200 символов
        if postcard_text and len(postcard_text) > 200:
            self.add_error("postcard_text", "Текст открытки не должен превышать 200 символов.")

        return cleaned_data
        