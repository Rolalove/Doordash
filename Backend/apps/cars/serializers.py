from rest_framework import serializers
from .models import Car, CarPhoto, CarAvailabilityBlock
from django.utils import timezone


class CarPhotoSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = CarPhoto
        fields = ['id', 'image', 'is_primary', 'caption', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image:
            try:
                if request:
                    return request.build_absolute_uri(obj.image.url)
                return obj.image.url
            except Exception:
                return None
        return None


class CarAvailabilityBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarAvailabilityBlock
        fields = ['id', 'start_date', 'end_date', 'reason', 'notes']
        read_only_fields = ['id']


class CarListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    primary_photo = serializers.SerializerMethodField()
    owner_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Car
        fields = [
            'id', 'make', 'model', 'year', 'car_type',
            'price_per_day', 'status', 'primary_photo',
            'seats', 'transmission', 'fuel_type', 'owner_name',
            'city', 'state', 'pickup_address'
        ]
    
    def get_owner_name(self, obj):
        """Safely get owner name"""
        try:
            if obj.owner:
                full_name = obj.owner.get_full_name()
                return full_name if full_name else obj.owner.username
            return "Unknown"
        except Exception:
            return "Unknown"
    
    def get_primary_photo(self, obj):
        """Safely get primary photo"""
        try:
            primary = obj.photos.filter(is_primary=True).first()
            if primary and primary.image:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(primary.image.url)
                return primary.image.url
        except Exception:
            pass
        return None


class CarDetailSerializer(serializers.ModelSerializer):
    photos = CarPhotoSerializer(many=True, read_only=True)
    uploaded_photos = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False
    )
    owner_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Car
        fields = [
            'id', 'make', 'model', 'year', 'car_type', 'color',
            'license_plate', 'vin', 'seats', 'transmission', 'fuel_type',
            'price_per_day', 'deposit_amount', 'status', 'is_active',
            'owner', 'owner_name', 'pickup_address', 'city', 'state', 
            'zip_code', 'latitude', 'longitude', 'description', 'rules',
            'mileage', 'photos', 'uploaded_photos', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def get_owner_name(self, obj):
        """Safely get owner name"""
        try:
            if obj.owner:
                full_name = obj.owner.get_full_name()
                return full_name if full_name else obj.owner.username
            return "Unknown"
        except Exception:
            return "Unknown"

    def create(self, validated_data):
        uploaded_photos = validated_data.pop('uploaded_photos', [])
        car = Car.objects.create(**validated_data)

        for idx, photo in enumerate(uploaded_photos):
            CarPhoto.objects.create(
                car=car,
                image=photo,
                is_primary=(idx == 0)
            )

        return car

    def update(self, instance, validated_data):
        uploaded_photos = validated_data.pop('uploaded_photos', [])

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        for photo in uploaded_photos:
            CarPhoto.objects.create(
                car=instance,
                image=photo,
                is_primary=False
            )

        return instance


class CarAvailabilityCheckSerializer(serializers.Serializer):
    """Serializer for checking car availability"""
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    
    def validate(self, data):
        if data['start_date'] >= data['end_date']:
            raise serializers.ValidationError(
                "End date must be after start date"
            )
        if data['start_date'] < timezone.now().date():
            raise serializers.ValidationError(
                "Start date cannot be in the past"
            )
        return data