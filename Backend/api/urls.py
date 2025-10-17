# api/urls.py
from django.urls import path, include

urlpatterns = [
    path('cars/', include('apps.cars.urls')),
    path('reservations/', include('apps.reservations.urls')),  # Add this line
    path('accounts/', include('apps.accounts.urls')),  # If you have accounts
]