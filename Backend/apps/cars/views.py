# apps/cars/views.py

from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from datetime import datetime

# Import for Swagger/OpenAPI documentation
from drf_spectacular.utils import extend_schema, extend_schema_view, OpenApiParameter, OpenApiExample
from drf_spectacular.types import OpenApiTypes

from .models import Car, CarPhoto
from .serializers import (
    CarListSerializer,
    CarDetailSerializer,
    CarAvailabilityCheckSerializer,
    CarPhotoSerializer
)
from .filters import CarFilter
from .permissions import IsOwnerOrReadOnly


@extend_schema_view(
    list=extend_schema(
        summary='List all cars',
        description='Get a paginated list of all available cars with filtering options',
        tags=['Cars'],
        parameters=[
            OpenApiParameter(
                name='city',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Filter by city (e.g., Lagos, Ikeja)',
            ),
            OpenApiParameter(
                name='car_type',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Filter by car type (SEDAN, SUV, VAN, etc.)',
            ),
            OpenApiParameter(
                name='min_price',
                type=OpenApiTypes.NUMBER,
                location=OpenApiParameter.QUERY,
                description='Minimum price per day',
            ),
            OpenApiParameter(
                name='max_price',
                type=OpenApiTypes.NUMBER,
                location=OpenApiParameter.QUERY,
                description='Maximum price per day',
            ),
            OpenApiParameter(
                name='start_date',
                type=OpenApiTypes.DATE,
                location=OpenApiParameter.QUERY,
                description='Start date for availability check (YYYY-MM-DD)',
            ),
            OpenApiParameter(
                name='end_date',
                type=OpenApiTypes.DATE,
                location=OpenApiParameter.QUERY,
                description='End date for availability check (YYYY-MM-DD)',
            ),
            OpenApiParameter(
                name='search',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Search across make, model, and description.',
            ),
            OpenApiParameter(
                name='ordering',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Order results (e.g., price_per_day, -created_at)',
            ),
        ],
        responses={200: CarListSerializer(many=True)},
    ),
    retrieve=extend_schema(
        summary='Get car details',
        description='Get detailed information about a specific car',
        tags=['Cars'],
        responses={200: CarDetailSerializer},
    ),
    create=extend_schema(
        summary='Create a new car listing',
        description='Business owners can list a new car for rent. Requires authentication.',
        tags=['Cars'],
        request=CarDetailSerializer,
        responses={201: CarDetailSerializer},
    ),
    update=extend_schema(
        summary='Update car details',
        description='Update information for an existing car (owner only). Requires authentication.',
        tags=['Cars'],
        request=CarDetailSerializer,
        responses={200: CarDetailSerializer},
    ),
    partial_update=extend_schema(
        summary='Partially update car',
        description='Update specific fields of a car (owner only). Requires authentication.',
        tags=['Cars'],
        request=CarDetailSerializer,
        responses={200: CarDetailSerializer},
    ),
    destroy=extend_schema(
        summary='Delete car listing',
        description='Remove a car from listings (owner only). Requires authentication.',
        tags=['Cars'],
        responses={204: None},
    ),
)
class CarViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Car CRUD operations with search and filtering
    """
    queryset = Car.objects.filter(is_active=True).prefetch_related('photos')
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = CarFilter
    search_fields = ['make', 'model', 'description']
    ordering_fields = ['price_per_day', 'year', 'created_at']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return CarListSerializer
        return CarDetailSerializer

    def get_permissions(self):
        """
        Allow anyone to view cars, but only authenticated users to create/update
        """
        if self.action in ['list', 'retrieve', 'check_availability', 'search']:
            return [AllowAny()]
        elif self.action in ['update', 'partial_update', 'destroy', 'upload_photos', 'delete_photo']:
            return [IsAuthenticated(), IsOwnerOrReadOnly()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        """Set the owner to the current user when creating a car"""
        serializer.save(owner=self.request.user)

    def get_queryset(self):
        """
        Optionally filter cars by availability dates
        """
        queryset = super().get_queryset()

        # Filter by availability dates
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')

        if start_date and end_date:
            try:
                start = datetime.strptime(start_date, '%Y-%m-%d').date()
                end = datetime.strptime(end_date, '%Y-%m-%d').date()

                # Get cars that don't have conflicting reservations
                try:
                    from apps.reservations.models import Reservation
                    unavailable_car_ids = Reservation.objects.filter(
                        status__in=['CONFIRMED', 'PENDING'],
                        start_date__lt=end,
                        end_date__gt=start
                    ).values_list('car_id', flat=True)

                    queryset = queryset.exclude(id__in=unavailable_car_ids)
                except ImportError:
                    pass

                # Also exclude cars with availability blocks
                try:
                    from .models import CarAvailabilityBlock
                    blocked_car_ids = CarAvailabilityBlock.objects.filter(
                        start_date__lt=end,
                        end_date__gt=start
                    ).values_list('car_id', flat=True)

                    queryset = queryset.exclude(id__in=blocked_car_ids)
                except (ImportError, AttributeError):
                    pass

            except ValueError:
                pass

        # Filter by owner (for business owner dashboard)
        owner_id = self.request.query_params.get('owner')
        if owner_id and self.request.user.is_authenticated:
            queryset = queryset.filter(owner_id=owner_id)

        return queryset

    @extend_schema(
        summary='Check car availability',
        description='Check if a specific car is available for the given date range.',
        tags=['Cars'],
        request=CarAvailabilityCheckSerializer,
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'available': {'type': 'boolean'},
                    'car_id': {'type': 'integer'},
                    'start_date': {'type': 'string', 'format': 'date'},
                    'end_date': {'type': 'string', 'format': 'date'},
                    'price_per_day': {'type': 'number'},
                    'total_days': {'type': 'integer'},
                    'estimated_total': {'type': 'number'},
                }
            }
        }
    )
    @action(detail=True, methods=['post'], url_path='check-availability')
    def check_availability(self, request, pk=None):
        """
        Check if a car is available for specific dates
        POST /api/cars/{id}/check-availability/
        Body: { "start_date": "2025-10-15", "end_date": "2025-10-20" }
        """
        car = self.get_object()
        serializer = CarAvailabilityCheckSerializer(data=request.data)

        if serializer.is_valid():
            start_date = serializer.validated_data['start_date']
            end_date = serializer.validated_data['end_date']

            is_available = car.is_available_for_dates(start_date, end_date)

            return Response({
                'available': is_available,
                'car_id': car.id,
                'start_date': start_date,
                'end_date': end_date,
                'price_per_day': car.price_per_day,
                'total_days': (end_date - start_date).days,
                'estimated_total': float(car.price_per_day) * (end_date - start_date).days
            })

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @extend_schema(
        summary='Upload car photos',
        description='Upload additional photos to a car listing (owner only). Supports multiple files.',
        tags=['Cars'],
        request={
            'multipart/form-data': {
                'type': 'object',
                'properties': {
                    'photos': {
                        'type': 'array',
                        'items': {'type': 'string', 'format': 'binary'},
                        'description': 'One or more image files to upload'
                    }
                },
                'required': ['photos']
            }
        },
        responses={
            201: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'photos': {
                        'type': 'array',
                        'items': {'$ref': '#/components/schemas/CarPhoto'}
                    }
                }
            }
        }
    )
    @action(detail=True, methods=['post'], url_path='upload-photos')
    def upload_photos(self, request, pk=None):
        """
        Upload multiple photos to a car listing (Cloudinary).
        Automatically sets the first uploaded photo as primary if none exist.
        """
        car = self.get_object()
        self.check_object_permissions(request, car)

        photos = request.FILES.getlist('photos')
        if not photos:
            return Response({'error': 'No photos provided'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if any primary photo exists
        has_primary = CarPhoto.objects.filter(car=car, is_primary=True).exists()

        created_photos = []
        for idx, photo in enumerate(photos):
            car_photo = CarPhoto.objects.create(
                car=car,
                image=photo,
                is_primary=(not has_primary and idx == 0)  # Set first photo as primary if none exist
            )
            created_photos.append(CarPhotoSerializer(car_photo).data)

        return Response({
            'message': f'{len(created_photos)} photos uploaded successfully',
            'photos': created_photos
        }, status=status.HTTP_201_CREATED)

    @extend_schema(
        summary='Delete a car photo',
        description='Remove a specific photo from a car listing (owner only).',
        tags=['Cars'],
        parameters=[
            OpenApiParameter(
                name='photo_id',
                type=OpenApiTypes.INT,
                location=OpenApiParameter.PATH,
                description='The ID of the photo to delete',
            ),
        ],
        responses={
            204: None,
            404: {'description': 'Photo not found'}
        }
    )
    @action(detail=True, methods=['delete'], url_path='photos/(?P<photo_id>[^/.]+)')
    def delete_photo(self, request, pk=None, photo_id=None):
        """
        Delete a specific photo
        DELETE /api/cars/{id}/photos/{photo_id}/
        """
        car = self.get_object()
        self.check_object_permissions(request, car)

        try:
            photo = CarPhoto.objects.get(id=photo_id, car=car)
            photo.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except CarPhoto.DoesNotExist:
            return Response(
                {'error': 'Photo not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @extend_schema(
        summary='Advanced Car Search',
        description='An alternative endpoint for listing/searching cars with combined query and filtering.',
        tags=['Cars'],
        parameters=[
            OpenApiParameter(
                name='q',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='General search query across make, model, and description.',
            ),
        ],
        responses={200: CarListSerializer(many=True)},
    )
    @action(detail=False, methods=['get'], url_path='search')
    def search(self, request):
        """
        Advanced search endpoint with multiple filters
        GET /api/cars/search/?q=toyota&type=SUV&min_price=50&max_price=150
        """
        queryset = self.filter_queryset(self.get_queryset())

        # Additional custom filters
        query = request.query_params.get('q', '')
        if query:
            queryset = queryset.filter(
                Q(make__icontains=query) |
                Q(model__icontains=query) |
                Q(description__icontains=query)
            )

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)