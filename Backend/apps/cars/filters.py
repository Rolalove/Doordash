import django_filters
from .models import Car, CarType, CarStatus

class CarFilter(django_filters.FilterSet):
    """
    Advanced filtering for car queries
    """
    # Make and Model filters
    make = django_filters.CharFilter(lookup_expr='iexact')
    model = django_filters.CharFilter(lookup_expr='iexact')
    
    # Car type filter
    car_type = django_filters.ChoiceFilter(choices=CarType.choices)
    
    # Price range filters
    min_price = django_filters.NumberFilter(field_name='price_per_day', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price_per_day', lookup_expr='lte')
    price_per_day = django_filters.RangeFilter()
    
    # Year range filters
    min_year = django_filters.NumberFilter(field_name='year', lookup_expr='gte')
    max_year = django_filters.NumberFilter(field_name='year', lookup_expr='lte')
    
    # Status filter
    status = django_filters.ChoiceFilter(choices=CarStatus.choices)
    
    # Transmission filter
    transmission = django_filters.CharFilter(lookup_expr='iexact')
    
    # Fuel type filter
    fuel_type = django_filters.CharFilter(lookup_expr='iexact')
    
    # Seats filter
    min_seats = django_filters.NumberFilter(field_name='seats', lookup_expr='gte')
    seats = django_filters.NumberFilter()
    
    # Multiple makes filter (comma-separated)
    makes = django_filters.CharFilter(method='filter_makes')
    
    # Multiple car types filter (comma-separated)
    types = django_filters.CharFilter(method='filter_types')
    
    # Location filters
    city = django_filters.CharFilter(lookup_expr='icontains')
    state = django_filters.CharFilter(lookup_expr='icontains')
    zip_code = django_filters.CharFilter(lookup_expr='exact')
    
    class Meta:
        model = Car
        fields = [
            'make', 'model', 'car_type', 'status', 'transmission',
            'fuel_type', 'seats', 'is_active', 'city', 'state', 'zip_code'
        ]
    
    def filter_makes(self, queryset, name, value):
        """
        Filter by multiple makes (comma-separated)
        Example: ?makes=toyota,honda,ford
        """
        if value:
            makes_list = [make.strip() for make in value.split(',')]
            return queryset.filter(make__in=makes_list)
        return queryset
    
    def filter_types(self, queryset, name, value):
        """
        Filter by multiple car types (comma-separated)
        Example: ?types=SUV,SEDAN
        """
        if value:
            types_list = [t.strip().upper() for t in value.split(',')]
            return queryset.filter(car_type__in=types_list)
        return queryset