from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from datetime import datetime
from .models import Car, CarPhoto
from .serializers import (
    CarListSerializer,
    CarDetailSerializer,
    CarAvailabilityCheckSerializer,
    CarPhotoSerializer
)
from .filters import CarFilter
from .permissions import IsOwnerOrReadOnly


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
        if self.action in ['list', 'retrieve', 'check_availability']:
            return [AllowAny()]
        elif self.action in ['update', 'partial_update', 'destroy']:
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
                from .reservation import Reservation
                unavailable_car_ids = Reservation.objects.filter(
                    status__in=['CONFIRMED', 'PENDING'],
                    start_date__lt=end,
                    end_date__gt=start
                ).values_list('car_id', flat=True)
                
                queryset = queryset.exclude(id__in=unavailable_car_ids)
                
                # Also exclude cars with availability blocks
                from .models import CarAvailabilityBlock
                blocked_car_ids = CarAvailabilityBlock.objects.filter(
                    start_date__lt=end,
                    end_date__gt=start
                ).values_list('car_id', flat=True)
                
                queryset = queryset.exclude(id__in=blocked_car_ids)
                
            except ValueError:
                pass  # Invalid date format, ignore filtering
        
        # Filter by owner (for business owner dashboard)
        owner_id = self.request.query_params.get('owner')
        if owner_id and self.request.user.is_authenticated:
            queryset = queryset.filter(owner_id=owner_id)
        
        return queryset
    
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
    
    @action(detail=True, methods=['post'], url_path='upload-photos')
    def upload_photos(self, request, pk=None):
        """
        Upload additional photos to a car
        POST /api/cars/{id}/upload-photos/
        """
        car = self.get_object()
        self.check_object_permissions(request, car)
        
        photos = request.FILES.getlist('photos')
        if not photos:
            return Response(
                {'error': 'No photos provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        created_photos = []
        for photo in photos:
            car_photo = CarPhoto.objects.create(
                car=car,
                image=photo,
                is_primary=False
            )
            created_photos.append(CarPhotoSerializer(car_photo).data)
        
        return Response({
            'message': f'{len(created_photos)} photos uploaded successfully',
            'photos': created_photos
        }, status=status.HTTP_201_CREATED)
    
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