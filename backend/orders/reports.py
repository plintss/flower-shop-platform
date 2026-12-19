import csv
from datetime import date, timedelta

from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from django.http import HttpResponse
from django.utils.dateparse import parse_date
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsManager
from .models import Order


STATUS_LABELS = {
    "new": "Новый",
    "done": "Выполнен",
    "cancelled": "Отменён",
}


def parse_period(request):
    today = date.today()
    default_from = today - timedelta(days=30)

    date_from = parse_date(request.query_params.get("from", "")) or default_from
    date_to = parse_date(request.query_params.get("to", "")) or today

    if date_from > date_to:
        date_from, date_to = date_to, date_from

    return date_from, date_to


def orders_in_period(date_from, date_to):
    return Order.objects.filter(
        created_at__date__gte=date_from,
        created_at__date__lte=date_to,
    )


class ReportSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsManager]

    def get(self, request):
        date_from, date_to = parse_period(request)
        orders = orders_in_period(date_from, date_to)

        revenue_by_day = (
            orders.annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(revenue=Sum("items__price") * Sum("items__quantity"))
            .order_by("day")
        )

        revenue = []
        for row in revenue_by_day:
            total = sum(
                item.price * item.quantity
                for order in orders.filter(created_at__date=row["day"])
                for item in order.items.all()
            )
            revenue.append({"date": row["day"].isoformat(), "revenue": float(total)})

        statuses = (
            orders.values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )

        top_items = (
            orders.values("items__product__title")
            .annotate(
                quantity=Sum("items__quantity"),
                revenue=Sum("items__price"),
            )
            .order_by("-quantity")[:10]
        )

        top_products = [
            {
                "title": row["items__product__title"],
                "quantity": row["quantity"],
                "revenue": float(row["revenue"] or 0),
            }
            for row in top_items
        ]

        return Response(
            {
                "from": date_from.isoformat(),
                "to": date_to.isoformat(),
                "revenue_by_day": revenue,
                "statuses": list(statuses),
                "top_products": top_products,
            }
        )


class ReportExportView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsManager]

    def get(self, request):
        date_from, date_to = parse_period(request)
        orders = orders_in_period(date_from, date_to).order_by("created_at")

        response = HttpResponse(content_type="text/csv; charset=utf-8")
        response.write("\ufeff")
        response["Content-Disposition"] = (
            f'attachment; filename="report-{date_from.isoformat()}-{date_to.isoformat()}.csv"'
        )

        writer = csv.writer(response, delimiter=";")
        writer.writerow(["№", "Дата", "Покупатель", "Статус", "Сумма"])

        for order in orders:
            writer.writerow(
                [
                    order.pk,
                    order.created_at.strftime("%d.%m.%Y %H:%M"),
                    order.full_name,
                    STATUS_LABELS.get(order.status, order.status),
                    order.total_price,
                ]
            )

        return response