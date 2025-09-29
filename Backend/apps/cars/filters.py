import django_filters as filters
from django.db.models import Q
from .models import Car


class CarFilter(filters.FilterSet):
	start_date = filters.DateFilter(method="noop")
	end_date = filters.DateFilter(method="noop")

	q = filters.CharFilter(method="filter_q")
	price_min = filters.NumberFilter(field_name="daily_price", lookup_expr="gte")
	price_max = filters.NumberFilter(field_name="daily_price", lookup_expr="lte")
	seats_min = filters.NumberFilter(field_name="seats", lookup_expr="gte")

	make = filters.CharFilter(field_name="make", lookup_expr="iexact")
	model = filters.CharFilter(field_name="model", lookup_expr="icontains")
	type = filters.CharFilter(field_name="type", lookup_expr="iexact")
	transmission = filters.CharFilter(field_name="transmission", lookup_expr="iexact")
	fuel = filters.CharFilter(field_name="fuel", lookup_expr="iexact")
	city = filters.CharFilter(field_name="city", lookup_expr="iexact")

	sort = filters.OrderingFilter(
		fields=(
			("daily_price", "price"),
			("rating", "rating"),
		),
		field_labels={"daily_price": "price", "rating": "rating"},
		label="Sort by: price or rating",
	)

	class Meta:
		model = Car
		fields = [
			"start_date", "end_date", "q",
			"price_min", "price_max", "seats_min",
			"make", "model", "type", "transmission", "fuel", "city",
			"sort",
		]

	def noop(self, qs, name, value):
		return qs

	def filter_q(self, qs, name, value):
		if not value:
			return qs
		return qs.filter(
			Q(make__icontains=value)
			| Q(model__icontains=value)
			| Q(city__icontains=value)
			| Q(state__icontains=value)
		)