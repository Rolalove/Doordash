# apps/reservations/serializers.py
from rest_framework import serializers
from django.utils import timezone
from .models import (
    Reservation, 
    ReservationStatus, 
    ReservationType,
    BusinessOwnerSettings,
    ReservationStatusHistory
)


class BusinessOwnerSettingsSerializer(serializers.ModelSerializer):
    """Serializer for business owner settings"""
    owner_username = serializers.CharField(source='owner.username', read_only=True)
    
    class Meta:
        model = BusinessOwnerSettings
        fields = [
            'id',
            'owner',
            'owner_username',
            'soft_reserve_window_hours',
            'allow_firm_override',
            'require_deposit',
            'cancellation_deadline_hours',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['owner', 'created_at', 'updated_at']


class ReservationStatusHistorySerializer(serializers.ModelSerializer):
    """Serializer for status change history"""
    changed_by_username = serializers.CharField(
        source='changed_by.username', 
        read_only=True,
        allow_null=True
    )
    
    class Meta:
        model = ReservationStatusHistory
        fields = [
            'id',
            'old_status',
            'new_status',
            'changed_by',
            'changed_by_username',
            'changed_at',
            'notes',
        ]
        read_only_fields = ['changed_at']


class ReservationListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing reservations"""
    car_make = serializers.CharField(source='car.make', read_only=True)
    car_model = serializers.CharField(source='car.model', read_only=True)
    car_year = serializers.IntegerField(source='car.year', read_only=True)
    car_owner = serializers.CharField(source='car.owner.username', read_only=True)
    user_name = serializers.SerializerMethodField()
    time_remaining_formatted = serializers.CharField(read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Reservation
        fields = [
            'id',
            'car',
            'car_make',
            'car_model',
            'car_year',
            'car_owner',
            'reservation_type',
            'user',
            'user_name',
            'guest_name',
            'guest_email',
            'start_date',
            'end_date',
            'status',
            'total_days',
            'total_price',
            'deposit_paid',
            'soft_reserve_expires_at',
            'time_remaining_formatted',
            'is_expired',
            'created_at',
        ]
    
    def get_user_name(self, obj):
        """Get user name or guest name"""
        if obj.user:
            return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.username
        return obj.guest_name


class ReservationDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for single reservation"""
    car_details = serializers.SerializerMethodField()
    user_name = serializers.SerializerMethodField()
    time_remaining = serializers.IntegerField(read_only=True)
    time_remaining_formatted = serializers.CharField(read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    can_cancel = serializers.SerializerMethodField()
    status_history = ReservationStatusHistorySerializer(many=True, read_only=True)
    
    # 🆕 Include token-related fields for authenticated viewing
    guest_access_url = serializers.SerializerMethodField()
    signup_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Reservation
        fields = [
            'id',
            'car',
            'car_details',
            'reservation_type',
            'user',
            'user_name',
            'guest_name',
            'guest_email',
            'guest_phone',
            'start_date',
            'end_date',
            'pickup_time',
            'return_time',
            'status',
            'soft_reserve_expires_at',
            'time_remaining',
            'time_remaining_formatted',
            'is_expired',
            'total_days',
            'price_per_day',
            'total_price',
            'deposit_amount',
            'deposit_paid',
            'deposit_paid_at',
            'full_payment_paid',
            'full_payment_paid_at',
            'special_requests',
            'admin_notes',
            'can_cancel',
            'guest_access_url',
            'signup_url',
            'created_at',
            'updated_at',
            'confirmed_at',
            'cancelled_at',
            'completed_at',
            'status_history',
        ]
        read_only_fields = [
            'total_days',
            'total_price',
            'soft_reserve_expires_at',
            'created_at',
            'updated_at',
            'confirmed_at',
            'cancelled_at',
            'completed_at',
        ]
    
    def get_car_details(self, obj):
        """Get car details"""
        return {
            'id': obj.car.id,
            'make': obj.car.make,
            'model': obj.car.model,
            'year': obj.car.year,
            'car_type': obj.car.car_type,
            'license_plate': obj.car.license_plate,
            'price_per_day': str(obj.car.price_per_day),
            'owner': obj.car.owner.username,
        }
    
    def get_user_name(self, obj):
        """Get user name or guest name"""
        if obj.user:
            return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.username
        return obj.guest_name
    
    def get_can_cancel(self, obj):
        """Check if reservation can be cancelled"""
        return obj.can_be_cancelled()
    
    def get_guest_access_url(self, obj):
        """Get secure guest access URL (only for soft reserves)"""
        if obj.reservation_type == ReservationType.SOFT and obj.guest_access_token:
            return obj.get_guest_access_url()
        return None
    
    def get_signup_url(self, obj):
        """Get signup URL with reservation (only for soft reserves)"""
        if obj.reservation_type == ReservationType.SOFT and obj.guest_access_token:
            return obj.get_signup_with_reservation_url()
        return None


class GuestReservationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating guest (soft) reservations"""
    
    class Meta:
        model = Reservation
        fields = [
            'car',
            'guest_name',
            'guest_email',
            'guest_phone',
            'start_date',
            'end_date',
            'pickup_time',
            'return_time',
            'special_requests',
        ]
    
    def validate(self, data):
        """Validate reservation data"""
        from datetime import datetime, time as datetime_time
        
        start_date = data['start_date']
        end_date = data['end_date']
        pickup_time = data.get('pickup_time')
        return_time = data.get('return_time')
        
        # Convert dates to datetime objects for proper comparison
        # Combine with times if provided, otherwise use start/end of day
        if isinstance(start_date, datetime):
            start_datetime = start_date
        else:
            # It's a date object, convert to datetime
            time_to_use = pickup_time if pickup_time else datetime_time(0, 0)
            start_datetime = datetime.combine(start_date, time_to_use)
            start_datetime = timezone.make_aware(start_datetime, timezone.get_current_timezone())
        
        if isinstance(end_date, datetime):
            end_datetime = end_date
        else:
            # It's a date object, convert to datetime
            time_to_use = return_time if return_time else datetime_time(23, 59, 59)
            end_datetime = datetime.combine(end_date, time_to_use)
            end_datetime = timezone.make_aware(end_datetime, timezone.get_current_timezone())
        
        # Validate dates
        if end_datetime <= start_datetime:
            raise serializers.ValidationError({
                'end_date': 'End date must be after start date.'
            })
        
        # Compare with current time (not just date)
        if start_datetime < timezone.now():
            raise serializers.ValidationError({
                'start_date': 'Start date cannot be in the past.'
            })
        
        # Check car availability using datetime comparison
        car = data['car']
        
        # Check for conflicting confirmed reservations
        conflicting = Reservation.objects.filter(
            car=car,
            status__in=[ReservationStatus.CONFIRMED, ReservationStatus.PENDING],
            start_date__lt=end_datetime,  # Now comparing datetime with datetime
            end_date__gt=start_datetime    # Now comparing datetime with datetime
        ).exclude(
            status=ReservationStatus.EXPIRED
        )
        
        if conflicting.exists():
            raise serializers.ValidationError({
                'dates': 'Car is not available for the selected dates.'
            })
        
        # Store the datetime objects back (Django will handle the conversion)
        data['start_date'] = start_datetime
        data['end_date'] = end_datetime
        
        return data
    
    def create(self, validated_data):
        """Create soft reservation"""
        car = validated_data['car']
        
        # Set reservation type and pricing
        validated_data['reservation_type'] = ReservationType.SOFT
        validated_data['status'] = ReservationStatus.PENDING
        validated_data['price_per_day'] = car.price_per_day
        validated_data['deposit_amount'] = car.deposit_amount
        
        reservation = Reservation.objects.create(**validated_data)
        
        # 🆕 SEND NOTIFICATION EMAIL
        from .notifications import ReservationNotificationService
        ReservationNotificationService.send_guest_reservation_created(reservation)
        
        return reservation


class AccountHolderReservationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating account holder (firm) reservations"""
    override_soft_reserve = serializers.BooleanField(
        default=False,
        write_only=True,
        help_text="Set to true to override conflicting soft reserves"
    )
    
    class Meta:
        model = Reservation
        fields = [
            'car',
            'start_date',
            'end_date',
            'pickup_time',
            'return_time',
            'special_requests',
            'override_soft_reserve',
        ]
    
    def validate(self, data):
        """Validate reservation data"""
        from datetime import datetime, time as datetime_time
        
        start_date = data['start_date']
        end_date = data['end_date']
        pickup_time = data.get('pickup_time')
        return_time = data.get('return_time')
        
        # Convert dates to datetime objects for proper comparison
        if isinstance(start_date, datetime):
            start_datetime = start_date
        else:
            time_to_use = pickup_time if pickup_time else datetime_time(0, 0)
            start_datetime = datetime.combine(start_date, time_to_use)
            start_datetime = timezone.make_aware(start_datetime, timezone.get_current_timezone())
        
        if isinstance(end_date, datetime):
            end_datetime = end_date
        else:
            time_to_use = return_time if return_time else datetime_time(23, 59, 59)
            end_datetime = datetime.combine(end_date, time_to_use)
            end_datetime = timezone.make_aware(end_datetime, timezone.get_current_timezone())
        
        # Validate dates
        if end_datetime <= start_datetime:
            raise serializers.ValidationError({
                'end_date': 'End date must be after start date.'
            })
        
        if start_datetime < timezone.now():
            raise serializers.ValidationError({
                'start_date': 'Start date cannot be in the past.'
            })
        
        car = data['car']
        
        # Check for conflicting CONFIRMED reservations
        confirmed_conflicts = Reservation.objects.filter(
            car=car,
            status=ReservationStatus.CONFIRMED,
            start_date__lt=end_datetime,
            end_date__gt=start_datetime
        )
        
        if confirmed_conflicts.exists():
            raise serializers.ValidationError({
                'dates': 'Car already has a confirmed reservation for these dates.'
            })
        
        # Check for soft reserves
        soft_conflicts = Reservation.objects.filter(
            car=car,
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            start_date__lt=end_datetime,
            end_date__gt=start_datetime
        )
        
        if soft_conflicts.exists():
            try:
                settings = car.owner.reservation_settings
                if not settings.allow_firm_override:
                    raise serializers.ValidationError({
                        'dates': 'Car owner does not allow overriding soft reserves.'
                    })
            except BusinessOwnerSettings.DoesNotExist:
                pass
            
            if not data.get('override_soft_reserve', False):
                raise serializers.ValidationError({
                    'dates': 'Soft reserve exists. Set override_soft_reserve=true to confirm.',
                    'conflicting_reservations': [r.id for r in soft_conflicts]
                })
            
            data['_soft_conflicts'] = soft_conflicts
        
        # Store datetime objects
        data['start_date'] = start_datetime
        data['end_date'] = end_datetime
        
        return data
    
    def create(self, validated_data):
        """Create firm reservation and override soft reserves if needed"""
        validated_data.pop('override_soft_reserve', None)
        soft_conflicts = validated_data.pop('_soft_conflicts', None)
        
        car = validated_data['car']
        user = self.context['request'].user
        
        validated_data['reservation_type'] = ReservationType.FIRM
        validated_data['status'] = ReservationStatus.CONFIRMED
        validated_data['user'] = user
        validated_data['price_per_day'] = car.price_per_day
        validated_data['deposit_amount'] = car.deposit_amount
        
        reservation = Reservation.objects.create(**validated_data)
        
        if soft_conflicts:
            from .notifications import ReservationNotificationService
            
            for soft_reserve in soft_conflicts:
                soft_reserve.status = ReservationStatus.OVERRIDDEN
                soft_reserve.save()
                
                ReservationStatusHistory.objects.create(
                    reservation=soft_reserve,
                    old_status=ReservationStatus.PENDING,
                    new_status=ReservationStatus.OVERRIDDEN,
                    changed_by=user,
                    notes=f"Overridden by firm reservation #{reservation.id}"
                )
                
                ReservationNotificationService.send_guest_reservation_overridden(
                    soft_reservation=soft_reserve,
                    firm_reservation=reservation
                )
        
        return reservation


class GuestReservationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating guest (soft) reservations"""
    
    class Meta:
        model = Reservation
        fields = [
            'car',
            'guest_name',
            'guest_email',
            'guest_phone',
            'start_date',
            'end_date',
            'pickup_time',
            'return_time',
            'special_requests',
        ]
    
    def validate(self, data):
        """Validate reservation data"""
        from datetime import datetime, time as datetime_time
        
        start_date = data['start_date']
        end_date = data['end_date']
        pickup_time = data.get('pickup_time')
        return_time = data.get('return_time')
        
        # Convert dates to datetime objects for proper comparison
        # Combine with times if provided, otherwise use start/end of day
        if isinstance(start_date, datetime):
            start_datetime = start_date
        else:
            # It's a date object, convert to datetime
            time_to_use = pickup_time if pickup_time else datetime_time(0, 0)
            start_datetime = datetime.combine(start_date, time_to_use)
            start_datetime = timezone.make_aware(start_datetime, timezone.get_current_timezone())
        
        if isinstance(end_date, datetime):
            end_datetime = end_date
        else:
            # It's a date object, convert to datetime
            time_to_use = return_time if return_time else datetime_time(23, 59, 59)
            end_datetime = datetime.combine(end_date, time_to_use)
            end_datetime = timezone.make_aware(end_datetime, timezone.get_current_timezone())
        
        # Validate dates
        if end_datetime <= start_datetime:
            raise serializers.ValidationError({
                'end_date': 'End date must be after start date.'
            })
        
        # Compare with current time (not just date)
        if start_datetime < timezone.now():
            raise serializers.ValidationError({
                'start_date': 'Start date cannot be in the past.'
            })
        
        # Check car availability using datetime comparison
        car = data['car']
        
        # Check for conflicting confirmed reservations
        conflicting = Reservation.objects.filter(
            car=car,
            status__in=[ReservationStatus.CONFIRMED, ReservationStatus.PENDING],
            start_date__lt=end_datetime,  # Now comparing datetime with datetime
            end_date__gt=start_datetime    # Now comparing datetime with datetime
        ).exclude(
            status=ReservationStatus.EXPIRED
        )
        
        if conflicting.exists():
            raise serializers.ValidationError({
                'dates': 'Car is not available for the selected dates.'
            })
        
        # Store the datetime objects back (Django will handle the conversion)
        data['start_date'] = start_datetime
        data['end_date'] = end_datetime
        
        return data
    
    def create(self, validated_data):
        """Create soft reservation"""
        car = validated_data['car']
        
        # Set reservation type and pricing
        validated_data['reservation_type'] = ReservationType.SOFT
        validated_data['status'] = ReservationStatus.PENDING
        validated_data['price_per_day'] = car.price_per_day
        validated_data['deposit_amount'] = car.deposit_amount
        
        reservation = Reservation.objects.create(**validated_data)
        
        # 🆕 SEND NOTIFICATION EMAIL
        from .notifications import ReservationNotificationService
        ReservationNotificationService.send_guest_reservation_created(reservation)
        
        return reservation


class ReservationUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating reservations"""
    
    class Meta:
        model = Reservation
        fields = [
            'status',
            'pickup_time',
            'return_time',
            'special_requests',
            'admin_notes',
            'deposit_paid',
            'full_payment_paid',
        ]
    
    def update(self, instance, validated_data):
        """Update reservation and track status changes"""
        old_status = instance.status
        new_status = validated_data.get('status', old_status)
        
        # Update instance
        instance = super().update(instance, validated_data)
        
        # Track status change
        if old_status != new_status:
            user = self.context['request'].user if 'request' in self.context else None
            ReservationStatusHistory.objects.create(
                reservation=instance,
                old_status=old_status,
                new_status=new_status,
                changed_by=user,
                notes=f"Status changed via API"
            )
        
        return instance