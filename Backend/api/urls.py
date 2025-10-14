from django.urls import path, include

urlpatterns = [
    path('cars/', include('apps.cars.urls')),  # Cars API endpoints
    # path('users/', include('users.urls')),  # Future: User endpoints
    # path('reservations/', include('reservations.urls')),  # Future
    # path('payments/', include('payments.urls')),  # Future
]