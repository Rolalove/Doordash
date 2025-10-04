from django.urls import path, include

urlpatterns = [
    path('cars/', include('apps.cars.urls')),  # Changed from 'cars.urls' to 'apps.cars.urls'
    # path('users/', include('apps.users.urls')),  # Future
    # path('reservations/', include('apps.reservations.urls')),  # Future
]