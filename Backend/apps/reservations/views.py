# apps/reservations/views.py
import logging
import traceback

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q
from datetime import timedelta
from decimal import Decimal

# Import for Swagger/OpenAPI documentation
from drf_spectacular.utils import extend_schema, extend_schema_view, OpenApiParameter
from drf_spectacular.types import OpenApiTypes

from .models import (
    Reservation,
    ReservationStatus,
    ReservationType,
    BusinessOwnerSettings
)
from .serializers import (
    GuestReservationCreateSerializer,
    AccountHolderReservationCreateSerializer,
    ReservationDetailSerializer,
    ReservationListSerializer,
    BusinessOwnerSettingsSerializer
)
from .notifications import ReservationNotificationService

logger = logging.getLogger(__name__)


@extend_schema_view(
    list=extend_schema(
        summary='List reservations (Account Holder)',
        description='Get all reservations for the authenticated user.',
        tags=['Reservations'],
        responses={200: ReservationListSerializer(many=True)},
    ),
    create=extend_schema(
        summary='Create firm reservation (Account Holder)',
        description='Create a new firm reservation for the authenticated user.',
        tags=['Reservations'],
        request=AccountHolderReservationCreateSerializer,
        responses={201: ReservationDetailSerializer},
    ),
    retrieve=extend_schema(
        summary='Get reservation details',
        description='Get detailed information about a specific reservation (owner only)',
        tags=['Reservations'],
        responses={200: ReservationDetailSerializer},
    ),
)
class ReservationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing reservations.
    Handles both guest (soft) and account holder (firm) reservations.
    """
    queryset = Reservation.objects.all()

    def get_permissions(self):
        """
        Allow anyone to create guest reservations and access with token.
        Require authentication for account holder reservations and claiming.
        """
        if self.action in ['create_guest', 'guest_access']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'create_guest':
            return GuestReservationCreateSerializer
        elif self.action in ['create_account_holder', 'create']:
            return AccountHolderReservationCreateSerializer
        elif self.action in ['retrieve', 'guest_access', 'claim_guest_reservation']:
            return ReservationDetailSerializer
        return ReservationListSerializer

    def get_queryset(self):
        """
        Filter reservations based on user authentication.
        JWT authenticated users see their own reservations.
        """
        if self.request.user.is_authenticated:
            return Reservation.objects.filter(
                Q(user=self.request.user) |
                Q(guest_email=self.request.user.email)
            ).order_by('-created_at')
        return Reservation.objects.none()

    @extend_schema(
        summary='Create guest reservation',
        description='Create a soft reservation without authentication (24-hour hold). Returns a temporary access token via email.',
        tags=['Reservations'],
        request=GuestReservationCreateSerializer,
        responses={201: ReservationDetailSerializer},
    )
    @action(detail=False, methods=['post'], permission_classes=[AllowAny], url_path='guest')
    def create_guest(self, request):
        """
        Create a soft reservation without authentication.
        Guest receives access token via email.

        NO JWT REQUIRED - Public endpoint
        """
        try:
            serializer = self.get_serializer(data=request.data)
            
            # ✅ Validation happens FIRST - raises ValidationError if invalid
            serializer.is_valid(raise_exception=True)
            
            # ✅ Only save if validation passed
            reservation = serializer.save()

            # ✅ Send email with access token (non-critical, don't fail if this errors)
            try:
                ReservationNotificationService.send_guest_reservation_created(reservation)
            except Exception as email_error:
                logger.error(f"Failed to send email notification: {email_error}")
                # Continue - email failure shouldn't break reservation creation

            return Response(
                ReservationDetailSerializer(reservation).data,
                status=status.HTTP_201_CREATED
            )

        except ValidationError:
            # ✅ Re-raise validation errors so DRF handles them properly (400 response)
            raise
        
        except Exception as exc:
            # ✅ Only catch unexpected server errors
            logger.exception("Unexpected error in create_guest")

            # Return debug details for development
            return Response({
                "error": "internal_server_error",
                "exception_type": type(exc).__name__,
                "detail": str(exc),
                "traceback_last_lines": traceback.format_exc().splitlines()[-20:]
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @extend_schema(
        summary='Create firm reservation (Account Holder)',
        description='Create a new firm reservation for the authenticated user. This method is an alias to the core `create` method but explicitly shows its purpose.',
        tags=['Reservations'],
        request=AccountHolderReservationCreateSerializer,
        responses={201: ReservationDetailSerializer},
    )
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated], url_path='account-holder')
    def create_account_holder(self, request):
        """
        Create a firm reservation for authenticated user.
        May override conflicting soft reservations.

        REQUIRES JWT TOKEN in Authorization header
        """
        serializer = self.get_serializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        reservation = serializer.save(user=request.user)

        return Response(
            ReservationDetailSerializer(reservation).data,
            status=status.HTTP_201_CREATED
        )

    @extend_schema(
        summary='Guest Reservation Access',
        description='View reservation details using a secure guest token provided in the URL query parameter.',
        tags=['Reservations'],
        parameters=[
            OpenApiParameter(
                name='token',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='The secure guest access token for the reservation.',
                required=True,
            )
        ],
        responses={
            200: ReservationDetailSerializer,
            403: {'description': 'Invalid or missing access token'},
            410: {'description': 'Expired reservation link'}
        },
    )
    @action(detail=True, methods=['get'], url_path='guest-access', permission_classes=[AllowAny])
    def guest_access(self, request, pk=None):
        """
        View reservation details using secure guest token.

        NO JWT REQUIRED - Token-based access

        Usage: GET /api/reservations/{id}/guest-access/?token=xxx
        """
        reservation = self.get_object()
        token = request.query_params.get('token', '').strip()

        # Validate guest access token
        if not token or reservation.guest_access_token != token:
            return Response(
                {'detail': 'Invalid or missing access token'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not reservation.is_token_valid():
            return Response(
                {
                    'detail': 'This reservation link has expired or is no longer accessible',
                    'expired': True
                },
                status=status.HTTP_410_GONE
            )

        # Return reservation details
        return Response(ReservationDetailSerializer(reservation).data)

    @extend_schema(
        summary='Claim Guest Reservation',
        description='Convert a guest (soft) reservation into an account-holder (firm) reservation after the user signs up. User must be authenticated and email must match the guest email.',
        tags=['Reservations'],
        request={
            'application/json': {
                'type': 'object',
                'properties': {
                    'reservation_id': {'type': 'integer'},
                    'token': {'type': 'string', 'description': 'The guest access token'},
                }
            }
        },
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'reservation': {'$ref': '#/components/schemas/ReservationDetail'}
                }
            }
        },
    )
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated], url_path='claim-guest')
    def claim_guest_reservation(self, request):
        """
        Convert a guest reservation to firm after user signs up.
        User must be authenticated via JWT and email must match.

        REQUIRES JWT TOKEN

        Body: {
            "reservation_id": 123,
            "token": "guest_access_token"
        }
        """
        reservation_id = request.data.get('reservation_id')
        token = request.data.get('token')

        if not reservation_id or not token:
            return Response(
                {'detail': 'reservation_id and token are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            reservation = Reservation.objects.get(id=reservation_id)
        except Reservation.DoesNotExist:
            return Response(
                {'detail': 'Reservation not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Validate token
        if reservation.guest_access_token != token:
            return Response(
                {'detail': 'Invalid access token'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Check if user can claim (email must match)
        if not reservation.can_be_converted_by(request.user.email):
            return Response(
                {
                    'detail': 'You cannot claim this reservation. Email does not match or reservation is expired.',
                    'guest_email': reservation.guest_email,
                    'your_email': request.user.email
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert to firm reservation
        reservation.convert_to_firm(request.user)

        # Send confirmation email
        ReservationNotificationService.send_soft_to_firm_conversion(reservation)

        return Response(
            {
                'message': 'Reservation successfully claimed',
                'reservation': ReservationDetailSerializer(reservation).data
            },
            status=status.HTTP_200_OK
        )

    @extend_schema(
        summary='Cancel Reservation',
        description='Cancel a specific reservation. User must be the owner (account holder or matching email).',
        tags=['Reservations'],
        responses={
            200: {'description': 'Reservation cancelled successfully'},
            400: {'description': 'Already cancelled'},
            403: {'description': 'Permission denied'}
        },
    )
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def cancel(self, request, pk=None):
        """
        Cancel a reservation.
        REQUIRES JWT TOKEN
        """
        reservation = self.get_object()

        # Check if user owns this reservation
        if reservation.user != request.user and reservation.guest_email != request.user.email:
            return Response(
                {'detail': 'You do not have permission to cancel this reservation'},
                status=status.HTTP_403_FORBIDDEN
            )

        if reservation.status in [ReservationStatus.CANCELLED, ReservationStatus.OVERRIDDEN]:
            return Response(
                {'detail': 'Reservation is already cancelled or overridden'},
                status=status.HTTP_400_BAD_REQUEST
            )

        reservation.status = ReservationStatus.CANCELLED
        reservation.save()

        # Send cancellation email
        ReservationNotificationService.send_reservation_cancelled(reservation)

        return Response(
            {'message': 'Reservation cancelled successfully'},
            status=status.HTTP_200_OK
        )

    @extend_schema(
        summary='Get My Reservations',
        description='Get all active reservations for the authenticated user, excluding cancelled and overridden ones.',
        tags=['Reservations'],
        responses={200: ReservationListSerializer(many=True)},
    )
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated], url_path='my-reservations')
    def my_reservations(self, request):
        """
        Get all reservations for authenticated user.
        REQUIRES JWT TOKEN
        """
        reservations = Reservation.objects.filter(
            Q(user=request.user) | Q(guest_email=request.user.email)
        ).exclude(
            status__in=[ReservationStatus.CANCELLED, ReservationStatus.OVERRIDDEN]
        ).order_by('-start_date')

        serializer = ReservationListSerializer(reservations, many=True)
        return Response(serializer.data)

    @extend_schema(
        summary='Check Vehicle Availability',
        description='Check if a specific vehicle is available for a given date range.',
        tags=['Reservations'],
        parameters=[
            OpenApiParameter(name='vehicle_id', type=OpenApiTypes.INT, location=OpenApiParameter.QUERY, description='ID of the vehicle.'),
            OpenApiParameter(name='start_date', type=OpenApiTypes.DATE, location=OpenApiParameter.QUERY, description='Start date (YYYY-MM-DD).'),
            OpenApiParameter(name='end_date', type=OpenApiTypes.DATE, location=OpenApiParameter.QUERY, description='End date (YYYY-MM-DD).'),
        ],
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'available': {'type': 'boolean', 'description': 'True if no firm conflicts exist.'},
                    'firm_conflicts': {'type': 'integer', 'description': 'Count of conflicting firm reservations.'},
                    'soft_conflicts': {'type': 'integer', 'description': 'Count of conflicting soft (guest) reservations.'},
                    'soft_can_be_overridden': {'type': 'boolean', 'description': 'True if soft conflicts exist and can be overridden by a firm booking.'},
                }
            }
        },
    )
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated], url_path='check-availability')
    def check_availability(self, request):
        """
        Check if a vehicle is available for given dates.
        REQUIRES JWT TOKEN (optional - can be made public)

        Query params:
        - vehicle_id: int
        - start_date: YYYY-MM-DD
        - end_date: YYYY-MM-DD
        """
        vehicle_id = request.query_params.get('vehicle_id')
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        if not all([vehicle_id, start_date, end_date]):
            return Response(
                {'detail': 'vehicle_id, start_date, and end_date are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check for conflicts
        conflicts = Reservation.objects.filter(
            vehicle_id=vehicle_id,
            status__in=[ReservationStatus.PENDING, ReservationStatus.CONFIRMED],
            start_date__lt=end_date,
            end_date__gt=start_date
        )

        firm_conflicts = conflicts.filter(reservation_type=ReservationType.FIRM)
        soft_conflicts = conflicts.filter(reservation_type=ReservationType.SOFT)

        return Response({
            'available': not firm_conflicts.exists(),
            'firm_conflicts': firm_conflicts.count(),
            'soft_conflicts': soft_conflicts.count(),
            'soft_can_be_overridden': soft_conflicts.count() > 0
        })
