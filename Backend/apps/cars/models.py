from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.conf import settings
from decimal import Decimal

class CarType(models.TextChoices):
    SEDAN = 'SEDAN', 'Sedan'
    SUV = 'SUV', 'SUV'
    TRUCK = 'TRUCK', 'Truck'
    VAN = 'VAN', 'Van'
    COUPE = 'COUPE', 'Coupe'
    CONVERTIBLE = 'CONVERTIBLE', 'Convertible'
    HATCHBACK = 'HATCHBACK', 'Hatchback'

class CarStatus(models.TextChoices):
    AVAILABLE = 'AVAILABLE', 'Available'
    RENTED = 'RENTED', 'Rented'
    MAINTENANCE = 'MAINTENANCE', 'Maintenance'
    UNAVAILABLE = 'UNAVAILABLE', 'Unavailable'

class Car(models.Model):
    # Basic Information
    make = models.CharField(max_length=50, db_index=True)
    model = models.CharField(max_length=50, db_index=True)
    year = models.IntegerField(
        validators=[MinValueValidator(1900), MaxValueValidator(2030)]
    )
    car_type = models.CharField(
        max_length=20,
        choices=CarType.choices,
        db_index=True
    )
    
    # Specifications
    color = models.CharField(max_length=30)
    license_plate = models.CharField(max_length=20, unique=True, null=True, blank=True)
    vin = models.CharField(max_length=17, unique=True, blank=True, null=True)
    seats = models.IntegerField(validators=[MinValueValidator(1)])
    transmission = models.CharField(
        max_length=20,
        choices=[('AUTOMATIC', 'Automatic'), ('MANUAL', 'Manual')]
    )
    fuel_type = models.CharField(
        max_length=20,
        choices=[
            ('GASOLINE', 'Gasoline'),
            ('DIESEL', 'Diesel'),
            ('ELECTRIC', 'Electric'),
            ('HYBRID', 'Hybrid')
        ]
    )
    
    # Pricing
    price_per_day = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )
    deposit_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    
    # Status & Availability
    status = models.CharField(
        max_length=20,
        choices=CarStatus.choices,
        default=CarStatus.AVAILABLE,
        db_index=True
    )
    is_active = models.BooleanField(default=True, db_index=True)
    
    # Business Owner
    owner = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.CASCADE,
    related_name='cars'
)


    
    # Location Information
    pickup_address = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100, blank=True, db_index=True)
    state = models.CharField(max_length=50, blank=True)
    zip_code = models.CharField(max_length=20, blank=True)
    latitude = models.DecimalField(
        max_digits=9, 
        decimal_places=6, 
        null=True, 
        blank=True,
        help_text="Latitude for map display"
    )
    longitude = models.DecimalField(
        max_digits=9, 
        decimal_places=6, 
        null=True, 
        blank=True,
        help_text="Longitude for map display"
    )
    
    # Additional Details
    description = models.TextField(blank=True)
    rules = models.TextField(blank=True, help_text="Rental rules and conditions")
    mileage = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['make', 'model']),
            models.Index(fields=['car_type', 'status']),
            models.Index(fields=['price_per_day']),
            models.Index(fields=['city', 'state']),
        ]
    
    def __str__(self):
        return f"{self.year} {self.make} {self.model}"
    
    def is_available_for_dates(self, start_date, end_date):
        """Check if car is available for given date range"""
        # Import here to avoid circular import at module load time
        from django.apps import apps
        Reservation = apps.get_model('reservations', 'Reservation')

        
        conflicting_reservations = Reservation.objects.filter(
            car=self,
            status__in=['CONFIRMED', 'PENDING'],
            start_date__lt=end_date,
            end_date__gt=start_date
        )
        return not conflicting_reservations.exists()


def car_photo_upload_path(instance, filename):
    """Generate upload path for car photos"""
    return f'car_photos/{instance.car.id}/{filename}'

from cloudinary.models import CloudinaryField

class CarPhoto(models.Model):
    car = models.ForeignKey(
        Car,
        on_delete=models.CASCADE,
        related_name='photos'
    )
    image = CloudinaryField('image')  # Use CloudinaryField instead of ImageField
    is_primary = models.BooleanField(default=False)
    caption = models.CharField(max_length=200, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Photo for {self.car}"
    
    def save(self, *args, **kwargs):
        # Ensure only one primary photo per car
        if self.is_primary:
            CarPhoto.objects.filter(
                car=self.car,
                is_primary=True
            ).exclude(pk=self.pk).update(is_primary=False)
        super().save(*args, **kwargs)


class CarAvailabilityBlock(models.Model):
    """Track specific date ranges when a car is unavailable"""
    car = models.ForeignKey(
        Car,
        on_delete=models.CASCADE,
        related_name='availability_blocks'
    )
    start_date = models.DateField(db_index=True)
    end_date = models.DateField(db_index=True)
    reason = models.CharField(
        max_length=50,
        choices=[
            ('MAINTENANCE', 'Maintenance'),
            ('RESERVED', 'Reserved'),
            ('OWNER_USE', 'Owner Use'),
            ('OTHER', 'Other')
        ]
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['start_date']
        indexes = [
            models.Index(fields=['car', 'start_date', 'end_date']),
        ]
    
    def __str__(self):
        return f"{self.car} unavailable: {self.start_date} to {self.end_date}"