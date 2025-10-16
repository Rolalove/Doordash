# apps/reservations/management/commands/check_expired_reservations.py
from django.core.management.base import BaseCommand
from django.utils import timezone
from apps.reservations.models import Reservation, ReservationStatus, ReservationType
from datetime import timedelta


class Command(BaseCommand):
    help = 'Mark expired soft reservations and send expiring notifications'

    def handle(self, *args, **options):
        from apps.reservations.notifications import ReservationNotificationService
        
        now = timezone.now()
        
        # 1. Mark expired reservations
        expired = Reservation.objects.filter(
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            soft_reserve_expires_at__lt=now
        )
        
        expired_count = 0
        for reservation in expired:
            reservation.status = ReservationStatus.EXPIRED
            reservation.save()
            expired_count += 1
            self.stdout.write(
                self.style.SUCCESS(f"✓ Expired reservation #{reservation.id}")
            )
        
        if expired_count > 0:
            self.stdout.write(
                self.style.SUCCESS(f"\n✅ Marked {expired_count} reservations as expired")
            )
        
        # 2. Send 2-hour warning emails
        two_hours_from_now = now + timedelta(hours=2)
        expiring_soon = Reservation.objects.filter(
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            soft_reserve_expires_at__lte=two_hours_from_now,
            soft_reserve_expires_at__gt=now,
            reminder_sent=False
        )
        
        reminder_count = 0
        for reservation in expiring_soon:
            hours_left = int((reservation.soft_reserve_expires_at - now).total_seconds() / 3600)
            
            success = ReservationNotificationService.send_reservation_expiring_soon(
                reservation, hours_left
            )
            
            if success:
                reservation.reminder_sent = True
                reservation.save(update_fields=['reminder_sent'])
                reminder_count += 1
                self.stdout.write(
                    self.style.WARNING(f"⏰ Sent reminder for reservation #{reservation.id}")
                )
        
        if reminder_count > 0:
            self.stdout.write(
                self.style.SUCCESS(f"\n✅ Sent {reminder_count} expiration reminders")
            )
        
        if expired_count == 0 and reminder_count == 0:
            self.stdout.write(
                self.style.SUCCESS("✅ No actions needed - all reservations are up to date")
            )