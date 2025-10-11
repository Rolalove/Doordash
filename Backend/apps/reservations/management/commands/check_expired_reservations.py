# apps/reservations/management/commands/check_expired_reservations.py
from django.core.management.base import BaseCommand
from django.utils import timezone
from apps.reservations.models import Reservation, ReservationStatus, ReservationType


class Command(BaseCommand):
    help = 'Check and expire soft reservations that have passed their time limit'
    
    def handle(self, *args, **options):
        now = timezone.now()
        
        # Find all soft reserves that should be expired
        expired_reservations = Reservation.objects.filter(
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            soft_reserve_expires_at__lte=now
        )
        
        count = expired_reservations.count()
        
        if count == 0:
            self.stdout.write(
                self.style.SUCCESS('No expired reservations found.')
            )
            return
        
        # Expire them
        for reservation in expired_reservations:
            old_status = reservation.status
            reservation.status = ReservationStatus.EXPIRED
            reservation.save()
            
            self.stdout.write(
                self.style.WARNING(
                    f'Expired: Reservation #{reservation.id} for {reservation.car}'
                )
            )
        
        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully expired {count} reservation(s).'
            )
        )