# apps/reservations/management/commands/check_expiring_soon.py
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from apps.reservations.models import Reservation, ReservationStatus, ReservationType
from apps.reservations.notifications import ReservationNotificationService

class Command(BaseCommand):
    help = 'Send reminder emails for reservations expiring in 2 hours'
    
    def handle(self, *args, **options):
        now = timezone.now()
        two_hours = now + timedelta(hours=2)
        two_hours_one_min = now + timedelta(hours=2, minutes=1)
        
        # Find reservations expiring in ~2 hours
        expiring_soon = Reservation.objects.filter(
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            soft_reserve_expires_at__gte=two_hours,
            soft_reserve_expires_at__lt=two_hours_one_min,
            reminder_sent=False  
        )
        
        count = 0
        for reservation in expiring_soon:
            ReservationNotificationService.send_reservation_expiring_soon(reservation, hours_left=2)
            reservation.reminder_sent = True
            reservation.save()
            count += 1
        
        self.stdout.write(
            self.style.SUCCESS(f'Sent {count} reminder email(s)')
        )