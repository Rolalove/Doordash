# apps/cars/management/commands/seed_cars.py
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import date, timedelta
from random import choice, randint, uniform
from pathlib import Path

from apps.cars.models import Car, CarPhoto, Reservation

# ------------ Static sample data ------------
MAKES = [
    ("Toyota", "Corolla", "sedan"),
    ("Toyota", "RAV4", "suv"),
    ("Honda", "Civic", "sedan"),
    ("Hyundai", "Elantra", "sedan"),
    ("Kia", "Sportage", "suv"),
    ("Ford", "F-150", "truck"),
    ("Tesla", "Model 3", "sedan"),
    ("Nissan", "Rogue", "suv"),
]

CITIES = [
    ("Lagos", "LA"),
    ("Abuja", "FC"),
    ("Ibadan", "OY"),
    ("Port Harcourt", "RV"),
]

TRANSMISSIONS = ["automatic", "manual"]
FUELS = ["petrol", "diesel", "hybrid", "electric"]

# ------------ Command ------------
class Command(BaseCommand):
    help = "Seed demo cars, photos, and a few reservations/guest holds"

    def add_arguments(self, parser):
        parser.add_argument("--cars", type=int, default=24, help="How many cars to create")
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Delete existing cars/reservations before seeding",
        )
        parser.add_argument(
            "--holds",
            type=int,
            default=8,
            help="How many guest holds to sprinkle (overlapping some dates)",
        )
        parser.add_argument(
            "--resv",
            type=int,
            default=6,
            help="How many firm reservations to add",
        )
        parser.add_argument(
            "--photo",
            type=str,
            default="placeholder.jpg",
            help="Relative path under MEDIA_ROOT for a placeholder image",
        )

    def handle(self, *args, **opts):
        cars_count = opts["cars"]
        make_holds = opts["holds"]
        make_resv = opts["resv"]
        placeholder_rel = opts["photo"]
        do_clear = opts["clear"]

        # Optional cleanup
        if do_clear:
            self.stdout.write("Clearing existing data…")
            Reservation.objects.all().delete()
            Car.objects.all().delete()

        # Ensure placeholder file exists (helpful for ImageField)
        # MEDIA_ROOT/placeholder.jpg
        from django.conf import settings
        media_root = Path(settings.MEDIA_ROOT)
        media_root.mkdir(parents=True, exist_ok=True)
        ph = media_root / placeholder_rel
        if not ph.exists():
            # create a tiny empty file so .url resolves during dev
            ph.write_bytes(b"")

        # Create cars
        created_cars = []
        for _ in range(cars_count):
            make, model, ctype = choice(MAKES)
            city, state = choice(CITIES)
            car = Car.objects.create(
                make=make,
                model=model,
                year=randint(2016, 2024),
                type=ctype,
                transmission=choice(TRANSMISSIONS),
                fuel=choice(FUELS),
                seats=choice([4, 5, 7]),
                daily_price=round(uniform(25, 120), 2),
                features=["AC", "Bluetooth", "Backup Camera"][: randint(1, 3)],
                city=city,
                state=state,
                rating=round(uniform(3.8, 4.9), 2),
                is_active=True,
            )
            CarPhoto.objects.create(
                car=car,
                image=placeholder_rel,  # stored path under MEDIA_ROOT
                is_primary=True,
            )
            created_cars.append(car)

        # Sprinkle guest holds (active)
        now = timezone.now()
        base = date.today()
        for car in created_cars[:make_holds]:
            start = base + timedelta(days=3)
            end = start + timedelta(days=randint(2, 5))
            Reservation.objects.create(
                car=car,
                status=Reservation.Status.GUEST_HOLD,
                start_date=start,
                end_date=end,
                hold_expires_at=now + timedelta(hours=2),
            )

        # Sprinkle firm reservations (non-overlapping with above window for variety)
        for car in created_cars[:make_resv]:
            start = base + timedelta(days=10)
            end = start + timedelta(days=randint(2, 6))
            Reservation.objects.create(
                car=car,
                status=Reservation.Status.RESERVED,
                start_date=start,
                end_date=end,
                hold_expires_at=None,
            )

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(created_cars)} cars, {make_holds} holds, {make_resv} reservations."))
