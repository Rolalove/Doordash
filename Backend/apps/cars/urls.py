# cars/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CarViewSet

router = DefaultRouter()
router.register(r'', CarViewSet, basename='car')  # Empty string because path is already 'api/cars/'

urlpatterns = [
    path('', include(router.urls)),
]

# This generates:
# GET    /api/cars/                     - List all cars
# POST   /api/cars/                     - Create car
# GET    /api/cars/{id}/                - Get car detail
# PUT    /api/cars/{id}/                - Update car
# PATCH  /api/cars/{id}/                - Partial update
# DELETE /api/cars/{id}/                - Delete car
# GET    /api/cars/search/              - Custom search endpoint
# POST   /api/cars/{id}/check-availability/
# POST   /api/cars/{id}/upload-photos/