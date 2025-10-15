from django.urls import path, include

urlpatterns = [
    path('cars/', include('apps.cars.urls')),  # Cars API endpoints
    path('accounts/', include('apps.accounts.urls')),  # Future: User endpoints
    path('reservations/', include('apps.reservations.urls')),  # Future
    # path('payments/', include('payments.urls')),  # Future
]