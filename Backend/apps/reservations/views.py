# apps/reservations/views.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter

from .models import (
    Reservation,
    ReservationType,
    ReservationStatus,
    BusinessOwnerSettings
)
from .serializers import (
    ReservationListSerializer,
    ReservationDetailSerializer,
    GuestReservationCreateSerializer,
    AccountHolderReservationCreateSerializer,
    ReservationUpdateSerializer,
    BusinessOwnerSettingsSerializer,
)
from apps.cars.models import Car


class ReservationPermission:
    """Custom permission for reservations"""
    
    def has_permission(self, request, view):
        # Allow read access to everyone
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        
        # POST for guest reservations (no auth needed)
        if view.action == 'create_guest_reservation':
            return True
        
        # Require authentication for other actions
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # Allow read access to everyone
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        
        # Car owner can manage reservations
        if obj.car.owner == request.user:
            return True
        
        # User can manage their own reservations
        if obj.user == request.user:
            return True
        
        return False


class ReservationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing reservations
    
    Endpoints:
    - GET /api/reservations/ - List all reservations (filtered by user)
    - POST /api/reservations/ - Create firm reservation (account holders)
    - GET /api/reservations/:id/ - Get reservation details
    - PUT/PATCH /api/reservations/:id/ - Update reservation
    - DELETE /api/reservations/:id/ - Cancel reservation
    - POST /api/reservations/guest/ - Create guest reservation
    - POST /api/reservations/:id/confirm/ - Confirm reservation
    - POST /api/reservations/:id/cancel/ - Cancel reservation
    - POST /api/reservations/:id/convert-to-firm/ - Convert guest to account holder
    - GET /api/reservations/my-reservations/ - Get user's reservations
    """
    queryset = Reservation.objects.all()
    permission_classes = [ReservationPermission]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['status', 'reservation_type', 'car', 'user']
    ordering_fields = ['created_at', 'start_date', 'total_price']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return ReservationListSerializer
        elif self.action == 'retrieve':
            return ReservationDetailSerializer
        elif self.action in ['update', 'partial_update']:
            return ReservationUpdateSerializer
        elif self.action == 'create_guest_reservation':
            return GuestReservationCreateSerializer
        elif self.action == 'create':
            return AccountHolderReservationCreateSerializer
        return ReservationDetailSerializer
    
    def get_queryset(self):
        """Filter queryset based on user"""
        queryset = Reservation.objects.all()
        user = self.request.user
        
        # For guest-status and guest-cancel actions, show all (email verification happens in the action)
        if self.action in ['guest_status', 'guest_cancel']:
            return queryset
        
        # Admins see all
        if user.is_authenticated and user.is_staff:
            return queryset
        
        # Business owners see their car reservations
        if user.is_authenticated:
            from django.db import models as django_models
            return queryset.filter(
                django_models.Q(user=user) |  # User's own reservations
                django_models.Q(car__owner=user)  # Reservations for their cars
            ).distinct()
        
        # Guests see nothing in list view (must access by ID/email)
        return queryset.none()
    
    def create(self, request, *args, **kwargs):
        """Create firm reservation (account holders only)"""
        if not request.user.is_authenticated:
            return Response(
                {'detail': 'Authentication required for firm reservations.'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reservation = serializer.save()
        
        return Response(
            ReservationDetailSerializer(reservation).data,
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def guest(self, request):
        """Create guest (soft) reservation - no authentication required"""
        serializer = GuestReservationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reservation = serializer.save()
        
        return Response(
            ReservationDetailSerializer(reservation).data,
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=True, methods=['get'], url_path='guest-status', permission_classes=[AllowAny])
    def guest_status(self, request, pk=None):
        """
        GET /api/reservations/:id/guest-status/?email=xxx
        Check guest reservation status by ID and email
        """
        reservation = self.get_object()
        email = request.query_params.get('email', '').strip()
        
        if not email:
            return Response(
                {'detail': 'Email parameter is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verify email matches
        if reservation.guest_email.lower() != email.lower():
            return Response(
                {'detail': 'Email does not match this reservation.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Check if reservation is a guest reservation
        if reservation.reservation_type != ReservationType.SOFT:
            return Response(
                {'detail': 'This is not a guest reservation.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response(ReservationDetailSerializer(reservation).data)
    
    @action(detail=True, methods=['delete'], url_path='guest-cancel', permission_classes=[AllowAny])
    def guest_cancel(self, request, pk=None):
        """
        DELETE /api/reservations/:id/guest-cancel/?email=xxx
        Cancel guest reservation by ID and email
        """
        reservation = self.get_object()
        email = request.query_params.get('email', '').strip()
        
        if not email:
            return Response(
                {'detail': 'Email parameter is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verify email matches
        if reservation.guest_email.lower() != email.lower():
            return Response(
                {'detail': 'Email does not match this reservation.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Check if it's a guest reservation
        if reservation.reservation_type != ReservationType.SOFT:
            return Response(
                {'detail': 'Only guest reservations can be cancelled this way.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check status
        if reservation.status in [ReservationStatus.CANCELLED, ReservationStatus.COMPLETED]:
            return Response(
                {'detail': f'Cannot cancel reservation with status: {reservation.status}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if cancellation is allowed
        if not reservation.can_be_cancelled():
            return Response(
                {'detail': 'Cancellation deadline has passed.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Cancel the reservation
        reservation.status = ReservationStatus.CANCELLED
        reservation.save()
        
        return Response(
            {
                'detail': 'Reservation cancelled successfully.',
                'reservation': ReservationDetailSerializer(reservation).data
            },
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_reservations(self, request):
        """Get current user's reservations"""
        reservations = Reservation.objects.filter(user=request.user)
        
        # Apply filters
        status_filter = request.query_params.get('status')
        if status_filter:
            reservations = reservations.filter(status=status_filter)
        
        # Paginate
        page = self.paginate_queryset(reservations)
        if page is not None:
            serializer = ReservationListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = ReservationListSerializer(reservations, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_cars_reservations(self, request):
        """Get reservations for user's cars (business owners)"""
        reservations = Reservation.objects.filter(car__owner=request.user)
        
        # Apply filters
        status_filter = request.query_params.get('status')
        if status_filter:
            reservations = reservations.filter(status=status_filter)
        
        car_filter = request.query_params.get('car')
        if car_filter:
            reservations = reservations.filter(car_id=car_filter)
        
        # Paginate
        page = self.paginate_queryset(reservations)
        if page is not None:
            serializer = ReservationListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = ReservationListSerializer(reservations, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Confirm a pending reservation"""
        reservation = self.get_object()
        
        if reservation.status != ReservationStatus.PENDING:
            return Response(
                {'detail': f'Cannot confirm reservation with status: {reservation.status}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if deposit is required and paid
        try:
            settings = reservation.car.owner.reservation_settings
            if settings.require_deposit and not reservation.deposit_paid:
                return Response(
                    {'detail': 'Deposit must be paid before confirmation.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except BusinessOwnerSettings.DoesNotExist:
            pass
        
        reservation.status = ReservationStatus.CONFIRMED
        reservation.save()
        
        return Response(ReservationDetailSerializer(reservation).data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a reservation"""
        reservation = self.get_object()
        
        if reservation.status in [ReservationStatus.CANCELLED, ReservationStatus.COMPLETED]:
            return Response(
                {'detail': f'Cannot cancel reservation with status: {reservation.status}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if cancellation is allowed based on policy
        if not reservation.can_be_cancelled():
            return Response(
                {'detail': 'Cancellation deadline has passed.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        reservation.status = ReservationStatus.CANCELLED
        reservation.save()
        
        return Response(ReservationDetailSerializer(reservation).data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def convert_to_firm(self, request, pk=None):
        """Convert guest soft reserve to firm reserve when user creates account"""
        reservation = self.get_object()
        
        if reservation.reservation_type != ReservationType.SOFT:
            return Response(
                {'detail': 'Only soft reserves can be converted.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if reservation.status != ReservationStatus.PENDING:
            return Response(
                {'detail': 'Only pending reservations can be converted.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if reservation.is_expired:
            return Response(
                {'detail': 'Reservation has expired.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verify user email matches guest email
        if reservation.guest_email.lower() != request.user.email.lower():
            return Response(
                {'detail': 'Email does not match reservation.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        reservation.convert_to_firm(request.user)
        
        # Send "You kept your car!" notification
        from .notifications import ReservationNotificationService
        ReservationNotificationService.send_soft_to_firm_conversion(reservation)
        
        return Response(
            ReservationDetailSerializer(reservation).data,
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def check_status(self, request, pk=None):
        """Check reservation status by ID and email (for guests)"""
        reservation = self.get_object()
        email = request.query_params.get('email')
        
        # If authenticated user, allow access
        if request.user.is_authenticated:
            if reservation.user == request.user or reservation.car.owner == request.user:
                return Response(ReservationDetailSerializer(reservation).data)
        
        # For guests, verify email
        if email and reservation.guest_email.lower() == email.lower():
            return Response(ReservationDetailSerializer(reservation).data)
        
        return Response(
            {'detail': 'Not authorized to view this reservation.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    def destroy(self, request, *args, **kwargs):
        """Delete is same as cancel"""
        return self.cancel(request, pk=kwargs.get('pk'))


class BusinessOwnerSettingsViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing business owner reservation settings
    
    Endpoints:
    - GET /api/owner-settings/ - Get current user's settings
    - POST /api/owner-settings/ - Create settings
    - PUT/PATCH /api/owner-settings/:id/ - Update settings
    """
    queryset = BusinessOwnerSettings.objects.all()
    serializer_class = BusinessOwnerSettingsSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Users can only see their own settings"""
        if self.request.user.is_staff:
            return BusinessOwnerSettings.objects.all()
        return BusinessOwnerSettings.objects.filter(owner=self.request.user)
    
    def perform_create(self, serializer):
        """Set owner to current user"""
        serializer.save(owner=self.request.user)
    
    @action(detail=False, methods=['get'])
    def my_settings(self, request):
        """Get current user's settings"""
        try:
            settings = BusinessOwnerSettings.objects.get(owner=request.user)
            serializer = self.get_serializer(settings)
            return Response(serializer.data)
        except BusinessOwnerSettings.DoesNotExist:
            return Response(
                {'detail': 'No settings found. Create settings first.'},
                status=status.HTTP_404_NOT_FOUND
            )