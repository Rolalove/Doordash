from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from apps.reservations.models import Reservation, ReservationStatus, ReservationType
from apps.reservations.notifications import ReservationNotificationService


class Command(BaseCommand):
    help = 'Send countdown reminder emails for reservations expiring in 2 hours'
    
    def handle(self, *args, **options):
        now = timezone.now()
        two_hours_from_now = now + timedelta(hours=2)
        two_hours_5_min = now + timedelta(hours=2, minutes=5)
        
        # Find reservations expiring in ~2 hours that haven't been reminded
        expiring_soon = Reservation.objects.filter(
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            soft_reserve_expires_at__gte=two_hours_from_now,
            soft_reserve_expires_at__lt=two_hours_5_min,
            reminder_sent=False
        )
        
        count = 0
        for reservation in expiring_soon:
            # Send countdown email
            success = ReservationNotificationService.send_reservation_expiring_soon(
                reservation, 
                hours_left=2
            )
            
            if success:
                reservation.reminder_sent = True
                reservation.save()
                count += 1
                self.stdout.write(
                    self.style.SUCCESS(
                        f'✅ Sent reminder for SR-{reservation.id} to {reservation.guest_email}'
                    )
                )
        
        if count == 0:
            self.stdout.write(
                self.style.WARNING('No reservations expiring in 2 hours.')
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(f'📧 Sent {count} countdown reminder(s)')
            )