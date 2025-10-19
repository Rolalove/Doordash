# cars/urls.py
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from .views import CarViewSet

router = DefaultRouter()
router.register(r'', CarViewSet, basename='car')  # Empty string because path is already 'api/cars/'

urlpatterns = [
    path('', include(router.urls)),
]



if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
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