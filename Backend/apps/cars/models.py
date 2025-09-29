from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator
from django.conf import settings

def car_photo_path(instance, filename):
    return f"cars/instance{instance.car_id}/{filename}"

class Car(models.Model):
    SEDAN = "sedan"
    SUV = "suv"
    HATCHBACK = "hatchback"
    TRUCK = "truck"
    VAN = "van"
    COUPE = "coupe"
    WAGON = "wagon"
    TYPE_CHOICES = [
        (SEDAN, "Sedan"), (SUV, "SUV"), (HATCHBACK, "Hatchback"),
        (TRUCK, "Truck"), (VAN, "Van"), (COUPE, "Coupe"), (WAGON, "Wagon"),
    ]

    AUTO = "automatic"
    MANUAL = "manual"
    TRANSMISSION_CHOICES = [(AUTO, "Automatic"), (MANUAL, "Manual")]

    PETROL = "petrol"
    DIESEL = "diesel"
    HYBRID = "hybrid"
    ELECTRIC = "electric"
    FUEL_CHOICES = [(PETROL, "Petrol"), (DIESEL, "Diesel"),
                    (HYBRID, "Hybrid"), (ELECTRIC, "Electric")]

    # core identity
    make = models.CharField(max_length=64, db_index=True)
    model = models.CharField(max_length=64, db_index=True)
    year = models.PositiveIntegerField(db_index=True)
    type = models.CharField(max_length=16, choices=TYPE_CHOICES, db_index=True)

    # attributes
    transmission = models.CharField(max_length=16, choices=TRANSMISSION_CHOICES, db_index=True)
    fuel = models.CharField(max_length=16, choices=FUEL_CHOICES, db_index=True)
    seats = models.PositiveSmallIntegerField(default=4, validators=[MinValueValidator(1)])
    daily_price = models.DecimalField(max_digits=10, decimal_places=2, db_index=True)
    features = models.JSONField(default=list, blank=True)  # e.g. ["AC","Bluetooth"]

    # location (simple MVP)
    city = models.CharField(max_length=64, db_index=True)
    state = models.CharField(max_length=64, blank=True, default="", db_index=True)

    rating = models.DecimalField(max_digits=3, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["make", "model"]),
            models.Index(fields=["type", "transmission", "fuel"]),
            models.Index(fields=["city", "state"]),
            models.Index(fields=["daily_price"]),
        ]

    def __str__(self):
        return f"{self.make} {self.model} {self.year}"

class CarPhoto(models.Model):
    car = models.ForeignKey(Car, related_name="photos", on_delete=models.CASCADE)
    image = models.ImageField(upload_to=car_photo_path)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["car", "is_primary"])]

class Reservation(models.Model):
    class Status(models.TextChoices):
        GUEST_HOLD = "guest_hold", "Guest Hold"
        RESERVED   = "reserved",   "Reserved"
        CANCELLED  = "cancelled",  "Cancelled"

    car = models.ForeignKey('cars.Car', related_name='reservations', on_delete=models.CASCADE)

    # who placed it (nullable for guest)
    user = models.ForeignKey(getattr(settings, 'AUTH_USER_MODEL', 'auth.User'),
                             null=True, blank=True, on_delete=models.SET_NULL,
                             related_name='reservations')

    status = models.CharField(max_length=16, choices=Status.choices, db_index=True, default=Status.GUEST_HOLD)

    # reservation window
    start_date = models.DateField(db_index=True)
    end_date   = models.DateField(db_index=True)

    # guest hold expiry window (MVP: 1–4 hours; configurable)
    hold_expires_at = models.DateTimeField(null=True, blank=True)

    # payments (placeholder fields)
    deposit_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    payment_ref    = models.CharField(max_length=128, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["car", "start_date", "end_date", "status"]),
            models.Index(fields=["status", "hold_expires_at"]),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(end_date__gte=models.F("start_date")),
                name="reservation_dates_valid",
            ),
        ]

    @property
    def is_active_hold(self):
        return self.status == self.Status.GUEST_HOLD and (self.hold_expires_at is None or self.hold_expires_at > timezone.now())