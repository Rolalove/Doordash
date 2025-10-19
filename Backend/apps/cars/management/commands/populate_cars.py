from django.core.management.base import BaseCommand
from apps.cars.models import Car
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Populate database with car listings'

    def handle(self, *args, **options):
        # Try to find user by username or email
        owner = None
        try:
            owner = User.objects.get(username='Automate7')
            self.stdout.write(self.style.WARNING(f'Found user by username: {owner.username}'))
        except User.DoesNotExist:
            try:
                owner = User.objects.get(email='automate7@example.com')
                self.stdout.write(self.style.WARNING(f'Found user by email: {owner.username}'))
            except User.DoesNotExist:
                pass
        
        if owner:
            # User exists, make sure they're a superuser
            if not owner.is_superuser or not owner.is_staff:
                owner.is_staff = True
                owner.is_superuser = True
                owner.save()
                self.stdout.write(self.style.SUCCESS('✓ Upgraded user to superuser'))
        else:
            # Create new user
            owner = User.objects.create_user(
                username='Automate7',
                email='automate7@example.com',
                password='AutomateSecure2024!',  # Change this password!
                first_name='Automate',
                last_name='Seven'
            )
            owner.is_staff = True
            owner.is_superuser = True
            owner.save()
            self.stdout.write(self.style.SUCCESS(f'✓ Created superuser: {owner.username}'))

        # Car data
        cars_data = [
            {
                'make': 'Mercedes-Benz',
                'model': 'E-Class',
                'year': 2024,
                'car_type': 'SEDAN',
                'price_per_day': 80000.00,
                'status': 'AVAILABLE',
                'seats': 5,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Victoria Island',
                'state': 'Lagos',
                'pickup_address': '23 Akin Adesola Street, Victoria Island'
            },
            {
                'make': 'Nissan',
                'model': 'Altima',
                'year': 2023,
                'car_type': 'SEDAN',
                'price_per_day': 22000.00,
                'status': 'AVAILABLE',
                'seats': 5,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Yaba',
                'state': 'Lagos',
                'pickup_address': '12 Herbert Macaulay Way, Yaba'
            },
            {
                'make': 'Toyota',
                'model': 'Highlander',
                'year': 2024,
                'car_type': 'SUV',
                'price_per_day': 65000.00,
                'status': 'AVAILABLE',
                'seats': 8,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Victoria Island',
                'state': 'Lagos',
                'pickup_address': '23 Akin Adesola Street, Victoria Island'
            },
            {
                'make': 'Honda',
                'model': 'CR-V',
                'year': 2024,
                'car_type': 'SUV',
                'price_per_day': 48000.00,
                'status': 'AVAILABLE',
                'seats': 5,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'HYBRID',
                'city': 'Lekki',
                'state': 'Lagos',
                'pickup_address': '42 Admiralty Way, Lekki Phase 1'
            },
            {
                'make': 'Ford',
                'model': 'Explorer',
                'year': 2024,
                'car_type': 'SUV',
                'price_per_day': 55000.00,
                'status': 'AVAILABLE',
                'seats': 7,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Ikeja',
                'state': 'Lagos',
                'pickup_address': '15 Allen Avenue, Ikeja'
            },
            {
                'make': 'Toyota',
                'model': 'Camry',
                'year': 2023,
                'car_type': 'SEDAN',
                'price_per_day': 28000.00,
                'status': 'AVAILABLE',
                'seats': 5,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Surulere',
                'state': 'Lagos',
                'pickup_address': '78 Adeniran Ogunsanya Street, Surulere'
            },
            {
                'make': 'Lexus',
                'model': 'RX350',
                'year': 2024,
                'car_type': 'SUV',
                'price_per_day': 60000.00,
                'status': 'AVAILABLE',
                'seats': 7,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Victoria Island',
                'state': 'Lagos',
                'pickup_address': '23 Akin Adesola Street, Victoria Island'
            },
            {
                'make': 'Toyota',
                'model': 'Sienna',
                'year': 2024,
                'car_type': 'VAN',
                'price_per_day': 45000.00,
                'status': 'AVAILABLE',
                'seats': 8,
                'transmission': 'AUTOMATIC',
                'fuel_type': 'GASOLINE',
                'city': 'Lekki',
                'state': 'Lagos',
                'pickup_address': '42 Admiralty Way, Lekki Phase 1'
            },
        ]

        # Create cars
        created_count = 0
        for car_data in cars_data:
            car, created = Car.objects.get_or_create(
                owner=owner,
                make=car_data['make'],
                model=car_data['model'],
                year=car_data['year'],
                defaults=car_data
            )
            
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'✓ Created: {car.year} {car.make} {car.model}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'⚠ Already exists: {car.year} {car.make} {car.model}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'\n✅ Done! Created {created_count} new cars.')
        )