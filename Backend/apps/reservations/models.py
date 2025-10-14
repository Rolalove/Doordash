# apps/reservations/models.py
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal


class ReservationType(models.TextChoices):
    """Types of reservations"""
    SOFT = 'SOFT', 'Soft Reserve (Guest)'
    FIRM = 'FIRM', 'Firm Reserve (Account Holder)'


class ReservationStatus(models.TextChoices):
    """Status of a reservation"""
    PENDING = 'PENDING', 'Pending'
    CONFIRMED = 'CONFIRMED', 'Confirmed'
    CANCELLED = 'CANCELLED', 'Cancelled'
    COMPLETED = 'COMPLETED', 'Completed'
    EXPIRED = 'EXPIRED', 'Expired'
    OVERRIDDEN = 'OVERRIDDEN', 'Overridden by Firm Reserve'


class BusinessOwnerSettings(models.Model):
    """Configurable settings per business owner"""
    owner = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='reservation_settings'
    )
    
    # Soft reserve time window (in hours)
    soft_reserve_window_hours = models.IntegerField(
        default=24,
        validators=[MinValueValidator(1)],
        help_text="Hours before soft reserve expires"
    )
    
    # Allow firm reserves to override soft reserves
    allow_firm_override = models.BooleanField(
        default=True,
        help_text="Allow account holders to override guest soft reserves"
    )
    
    # Require deposit for reservations
    require_deposit = models.BooleanField(default=True)
    
    # Cancellation policy (hours before pickup)
    cancellation_deadline_hours = models.IntegerField(
        default=24,
        validators=[MinValueValidator(0)],
        help_text="Hours before pickup when cancellation is allowed"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'business_owner_settings'
        verbose_name = 'Business Owner Setting'
        verbose_name_plural = 'Business Owner Settings'
    
    def __str__(self):
        return f"Settings for {self.owner.username}"


class Reservation(models.Model):
    """Unified reservation model for both guest and account holders"""
    
    # Car being reserved
    car = models.ForeignKey(
        'cars.Car',
        on_delete=models.CASCADE,
        related_name='reservations',
    )
    
    reminder_sent = models.BooleanField(
        default=False,
        help_text="Whether 2-hour countdown email was sent"
    )
    # Reservation type
    reservation_type = models.CharField(
        max_length=10,
        choices=ReservationType.choices,
        default=ReservationType.SOFT
    )
    
    # User (null for guest reservations)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='reservations',
        null=True,
        blank=True,
        help_text="Account holder (null for guest reservations)"
    )
    
    # Guest information (for soft reserves)
    guest_name = models.CharField(max_length=255, blank=True)
    guest_email = models.EmailField(blank=True)
    guest_phone = models.CharField(max_length=20, blank=True)
    
    # Reservation dates
    start_date = models.DateField()
    end_date = models.DateField()
    pickup_time = models.TimeField(default='09:00:00')
    return_time = models.TimeField(default='09:00:00')
    
    pickup_time = models.TimeField(
        null=True,
        blank=True,
        help_text="Scheduled pickup time (HH:MM:SS format)"
    )
    return_time = models.TimeField(
        null=True,
        blank=True,
        help_text="Scheduled return time (HH:MM:SS format)"
    )
    
    # Status and timing
    status = models.CharField(
        max_length=20,
        choices=ReservationStatus.choices,
        default=ReservationStatus.PENDING
    )
    
    # Soft reserve expiration (for guest reservations)
    soft_reserve_expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When soft reserve expires (auto-calculated)"
    )
    
    # Pricing
    total_days = models.IntegerField(validators=[MinValueValidator(1)])
    price_per_day = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )
    deposit_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    
    # Payment status
    deposit_paid = models.BooleanField(default=False)
    deposit_paid_at = models.DateTimeField(null=True, blank=True)
    full_payment_paid = models.BooleanField(default=False)
    full_payment_paid_at = models.DateTimeField(null=True, blank=True)
    
    # Notes
    special_requests = models.TextField(blank=True)
    admin_notes = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'reservations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['car', 'start_date', 'end_date']),
            models.Index(fields=['status', 'reservation_type']),
            models.Index(fields=['soft_reserve_expires_at']),
            models.Index(fields=['user']),
            models.Index(fields=['guest_email']),
        ]
    
    def __str__(self):
        if self.user:
            return f"{self.reservation_type} - {self.car} by {self.user.username}"
        return f"{self.reservation_type} - {self.car} by {self.guest_name}"
    
    def save(self, *args, **kwargs):
        """Auto-calculate fields on save"""
        # Calculate total days
        self.total_days = (self.end_date - self.start_date).days + 1
        
        # Calculate total price
        self.total_price = self.price_per_day * self.total_days
        
        # Set expiration for soft reserves
        if self.reservation_type == ReservationType.SOFT and not self.soft_reserve_expires_at:
            # Get owner's settings or use default 24 hours
            try:
                settings = self.car.owner.reservation_settings
                hours = settings.soft_reserve_window_hours
            except BusinessOwnerSettings.DoesNotExist:
                hours = 24
            
            self.soft_reserve_expires_at = timezone.now() + timedelta(hours=hours)
        
        # Update status timestamps
        if self.status == ReservationStatus.CONFIRMED and not self.confirmed_at:
            self.confirmed_at = timezone.now()
        elif self.status == ReservationStatus.CANCELLED and not self.cancelled_at:
            self.cancelled_at = timezone.now()
        elif self.status == ReservationStatus.COMPLETED and not self.completed_at:
            self.completed_at = timezone.now()
        
        super().save(*args, **kwargs)
    
    @property
    def is_expired(self):
        """Check if soft reserve has expired"""
        if self.reservation_type == ReservationType.SOFT and self.soft_reserve_expires_at:
            return timezone.now() > self.soft_reserve_expires_at
        return False
    
    @property
    def time_remaining(self):
        """Get remaining time in seconds for soft reserve"""
        if self.reservation_type == ReservationType.SOFT and self.soft_reserve_expires_at:
            delta = self.soft_reserve_expires_at - timezone.now()
            return max(0, int(delta.total_seconds()))
        return None
    
    @property
    def time_remaining_formatted(self):
        """Get human-readable remaining time"""
        seconds = self.time_remaining
        if seconds is None:
            return "N/A"
        
        hours = seconds // 3600
        minutes = (seconds % 3600) // 60
        return f"{hours}h {minutes}m"
    
    def can_be_cancelled(self):
        """Check if reservation can be cancelled based on owner's policy"""
        if self.status not in [ReservationStatus.PENDING, ReservationStatus.CONFIRMED]:
            return False
        
        try:
            settings = self.car.owner.reservation_settings
            deadline_hours = settings.cancellation_deadline_hours
        except BusinessOwnerSettings.DoesNotExist:
            deadline_hours = 24
        
        # Convert pickup_time to time object if it's a string
        from datetime import time as dt_time
        pickup_time = self.pickup_time
        if isinstance(pickup_time, str):
            # Parse time string (HH:MM:SS format)
            hours, minutes, seconds = map(int, pickup_time.split(':'))
            pickup_time = dt_time(hours, minutes, seconds)
        
        # Combine date and time
        import datetime
        pickup_datetime = datetime.datetime.combine(self.start_date, pickup_time)
        
        # Make timezone aware
        if timezone.is_naive(pickup_datetime):
            pickup_datetime = timezone.make_aware(pickup_datetime)
        
        deadline = pickup_datetime - timedelta(hours=deadline_hours)
        
        return timezone.now() < deadline
    
    def convert_to_firm(self, user):
        """Convert guest soft reserve to firm reserve when user creates account"""
        if self.reservation_type == ReservationType.SOFT:
            self.reservation_type = ReservationType.FIRM
            self.user = user
            self.soft_reserve_expires_at = None
            self.status = ReservationStatus.CONFIRMED
            self.save()
            
            # Create status history
            ReservationStatusHistory.objects.create(
                reservation=self,
                old_status=ReservationStatus.PENDING,
                new_status=ReservationStatus.CONFIRMED,
                changed_by=user,
                notes="Converted from soft to firm reserve"
            )


class ReservationStatusHistory(models.Model):
    """Track all status changes for audit trail"""
    reservation = models.ForeignKey(
        Reservation,
        on_delete=models.CASCADE,
        related_name='status_history'
    )
    
    old_status = models.CharField(
        max_length=20,
        choices=ReservationStatus.choices
    )
    new_status = models.CharField(
        max_length=20,
        choices=ReservationStatus.choices
    )
    
    changed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    
    changed_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        db_table = 'reservation_status_history'
        ordering = ['-changed_at']
        verbose_name = 'Reservation Status History'
        verbose_name_plural = 'Reservation Status Histories'
    
    def __str__(self):
        return f"{self.reservation} - {self.old_status} → {self.new_status}"

class EmailLog(models.Model):
    reservation = models.ForeignKey(Reservation, on_delete=models.CASCADE)
    email_type = models.CharField(max_length=50)  # 'created', 'countdown', 'override', etc.
    sent_at = models.DateTimeField(auto_now_add=True)
    success = models.BooleanField(default=True)
    error_message = models.TextField(blank=True)