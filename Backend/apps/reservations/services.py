# apps/reservations/services.py
from django.db import transaction
from django.db.models import F, Q
from django.utils import timezone
from .models import Reservation, ReservationStatus, ReservationType
from .notifications import ReservationNotificationService


class ReservationService:
    """Service layer for reservation operations with transaction handling"""
    
    @staticmethod
    @transaction.atomic
    def create_guest_reservation(car, guest_data, reservation_dates):
        """
        Create guest reservation with database locking to prevent race conditions
        
        Args:
            car: Car instance
            guest_data: dict with guest_name, guest_email, guest_phone
            reservation_dates: dict with start_date, end_date, pickup_time, return_time
        
        Returns:
            Reservation instance or raises ValidationError
        """
        # Lock the car row to prevent concurrent reservations
        car = car.__class__.objects.select_for_update().get(pk=car.pk)
        
        start_date = reservation_dates['start_date']
        end_date = reservation_dates['end_date']
        
        # Double-check availability with database lock
        conflicting = Reservation.objects.select_for_update().filter(
            car=car,
            status__in=[ReservationStatus.CONFIRMED, ReservationStatus.PENDING],
            start_date__lt=end_date,
            end_date__gt=start_date
        ).exclude(
            status=ReservationStatus.EXPIRED
        )
        
        if conflicting.exists():
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'dates': 'Car is not available for the selected dates. Another reservation was just created.'
            })
        
        # Create reservation
        reservation = Reservation.objects.create(
            car=car,
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            guest_name=guest_data['guest_name'],
            guest_email=guest_data['guest_email'],
            guest_phone=guest_data.get('guest_phone', ''),
            start_date=start_date,
            end_date=end_date,
            pickup_time=reservation_dates.get('pickup_time', '09:00:00'),
            return_time=reservation_dates.get('return_time', '09:00:00'),
            price_per_day=car.price_per_day,
            deposit_amount=car.deposit_amount,
            special_requests=reservation_dates.get('special_requests', '')
        )
        
        # Send notification outside transaction if possible
        transaction.on_commit(
            lambda: ReservationNotificationService.send_guest_reservation_created(reservation)
        )
        
        return reservation
    
    @staticmethod
    @transaction.atomic
    def create_firm_reservation(car, user, reservation_dates, override_soft=False):
        """
        Create firm reservation with optional override of soft reserves
        
        Args:
            car: Car instance
            user: User instance
            reservation_dates: dict with dates and times
            override_soft: bool to override conflicting soft reserves
        
        Returns:
            Reservation instance or raises ValidationError
        """
        # Lock the car row
        car = car.__class__.objects.select_for_update().get(pk=car.pk)
        
        start_date = reservation_dates['start_date']
        end_date = reservation_dates['end_date']
        
        # Check for confirmed conflicts (cannot override)
        confirmed_conflicts = Reservation.objects.select_for_update().filter(
            car=car,
            status=ReservationStatus.CONFIRMED,
            start_date__lt=end_date,
            end_date__gt=start_date
        )
        
        if confirmed_conflicts.exists():
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'dates': 'Car already has a confirmed reservation for these dates.'
            })
        
        # Check for soft reserve conflicts
        soft_conflicts = Reservation.objects.select_for_update().filter(
            car=car,
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            start_date__lt=end_date,
            end_date__gt=start_date
        )
        
        if soft_conflicts.exists():
            # Check if owner allows overriding
            try:
                from .models import BusinessOwnerSettings
                settings = BusinessOwnerSettings.objects.get(owner=car.owner)
                if not settings.allow_firm_override:
                    from rest_framework.exceptions import ValidationError
                    raise ValidationError({
                        'dates': 'Car owner does not allow overriding soft reserves.'
                    })
            except:
                pass  # Default to allowing
            
            if not override_soft:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({
                    'dates': 'Soft reserve exists. Set override_soft_reserve=true to confirm.',
                    'conflicting_reservations': [r.id for r in soft_conflicts]
                })
        
        # Create firm reservation
        reservation = Reservation.objects.create(
            car=car,
            reservation_type=ReservationType.FIRM,
            status=ReservationStatus.CONFIRMED,
            user=user,
            start_date=start_date,
            end_date=end_date,
            pickup_time=reservation_dates.get('pickup_time', '09:00:00'),
            return_time=reservation_dates.get('return_time', '09:00:00'),
            price_per_day=car.price_per_day,
            deposit_amount=car.deposit_amount,
            special_requests=reservation_dates.get('special_requests', '')
        )
        
        # Override soft reserves if they exist
        if soft_conflicts.exists():
            from .models import ReservationStatusHistory
            
            for soft_reserve in soft_conflicts:
                soft_reserve.status = ReservationStatus.OVERRIDDEN
                soft_reserve.save()
                
                # Create status history
                ReservationStatusHistory.objects.create(
                    reservation=soft_reserve,
                    old_status=ReservationStatus.PENDING,
                    new_status=ReservationStatus.OVERRIDDEN,
                    changed_by=user,
                    notes=f"Overridden by firm reservation #{reservation.id}"
                )
                
                # Send notification (deferred)
                transaction.on_commit(
                    lambda sr=soft_reserve, r=reservation: 
                        ReservationNotificationService.send_guest_reservation_overridden(sr, r)
                )
        
        # Send confirmation
        transaction.on_commit(
            lambda: ReservationNotificationService.send_reservation_confirmed(reservation)
        )
        
        return reservation
    
    @staticmethod
    @transaction.atomic
    def cancel_reservation(reservation, user=None):
        """
        Cancel a reservation with proper locking
        
        Args:
            reservation: Reservation instance
            user: User who cancelled (optional)
        
        Returns:
            Updated reservation
        """
        # Lock the reservation
        reservation = Reservation.objects.select_for_update().get(pk=reservation.pk)
        
        # Check if already cancelled
        if reservation.status in [ReservationStatus.CANCELLED, ReservationStatus.COMPLETED]:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'detail': f'Cannot cancel reservation with status: {reservation.status}'
            })
        
        # Check cancellation policy
        if not reservation.can_be_cancelled():
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'detail': 'Cancellation deadline has passed.'
            })
        
        # Update status
        old_status = reservation.status
        reservation.status = ReservationStatus.CANCELLED
        reservation.save()
        
        # Create status history
        from .models import ReservationStatusHistory
        ReservationStatusHistory.objects.create(
            reservation=reservation,
            old_status=old_status,
            new_status=ReservationStatus.CANCELLED,
            changed_by=user,
            notes="Cancelled by user" if user else "Cancelled by guest"
        )
        
        # Send notification
        transaction.on_commit(
            lambda: ReservationNotificationService.send_reservation_cancelled(reservation)
        )
        
        return reservation
    
    @staticmethod
    @transaction.atomic
    def convert_soft_to_firm(reservation, user):
        """
        Convert guest soft reserve to firm reserve
        
        Args:
            reservation: Soft reservation instance
            user: User who created account
        
        Returns:
            Updated reservation
        """
        # Lock the reservation
        reservation = Reservation.objects.select_for_update().get(pk=reservation.pk)
        
        # Validate
        if reservation.reservation_type != ReservationType.SOFT:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'detail': 'Only soft reserves can be converted.'
            })
        
        if reservation.status != ReservationStatus.PENDING:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'detail': 'Only pending reservations can be converted.'
            })
        
        if reservation.is_expired:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'detail': 'Reservation has expired.'
            })
        
        # Verify email matches
        if reservation.guest_email.lower() != user.email.lower():
            from rest_framework.exceptions import ValidationError
            raise ValidationError({
                'detail': 'Email does not match reservation.'
            })
        
        # Convert
        old_status = reservation.status
        reservation.reservation_type = ReservationType.FIRM
        reservation.user = user
        reservation.soft_reserve_expires_at = None
        reservation.status = ReservationStatus.CONFIRMED
        reservation.save()
        
        # Create status history
        from .models import ReservationStatusHistory
        ReservationStatusHistory.objects.create(
            reservation=reservation,
            old_status=old_status,
            new_status=ReservationStatus.CONFIRMED,
            changed_by=user,
            notes="Converted from soft to firm reserve"
        )
        
        # Send confirmation
        transaction.on_commit(
            lambda: ReservationNotificationService.send_reservation_confirmed(reservation)
        )
        
        return reservation