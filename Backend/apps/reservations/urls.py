# apps/reservations/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReservationViewSet, BusinessOwnerSettingsViewSet

router = DefaultRouter()
router.register(r'', ReservationViewSet, basename='reservation')
router.register(r'owner-settings', BusinessOwnerSettingsViewSet, basename='owner-settings')

urlpatterns = [
    path('reservations/', include(router.urls)),
]

# This generates the following endpoints:
# 
# Reservations:
# GET    /api/reservations/                          - List all reservations
# POST   /api/reservations/                          - Create firm reservation (auth required)
# GET    /api/reservations/:id/                      - Get reservation details
# PUT    /api/reservations/:id/                      - Update reservation
# PATCH  /api/reservations/:id/                      - Partial update
# DELETE /api/reservations/:id/                      - Cancel reservation
# 
# Custom Actions:
# POST   /api/reservations/guest/                    - Create guest reservation (no auth)
# GET    /api/reservations/:id/guest-status/?email=  - Check guest reservation status
# DELETE /api/reservations/:id/guest-cancel/?email=  - Cancel guest reservation
# GET    /api/reservations/my-reservations/          - Get user's reservations
# GET    /api/reservations/my-cars-reservations/     - Get reservations for user's cars
# POST   /api/reservations/:id/confirm/              - Confirm reservation
# POST   /api/reservations/:id/cancel/               - Cancel reservation
# POST   /api/reservations/:id/convert-to-firm/      - Convert to firm reserve
# GET    /api/reservations/:id/check-status/         - Check status by email (deprecated, use guest-status)
#
# Business Owner Settings:
# GET    /api/owner-settings/                        - List settings
# POST   /api/owner-settings/                        - Create settings
# GET    /api/owner-settings/:id/                    - Get settings
# PUT    /api/owner-settings/:id/                    - Update settings
# GET    /api/owner-settings/my-settings/            - Get current user's settings