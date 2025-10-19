# apps/accounts/serializers.py
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password

from .models import User, UserProfile, SavedPaymentMethod, LoginHistory

# drf-spectacular helpers
from drf_spectacular.utils import extend_schema_field, OpenApiTypes


# ----------------------------
# User & Profile Serializers
# ----------------------------
class UserProfileSerializer(serializers.ModelSerializer):
    address = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            'id', 'user', 'address', 'city', 'state', 'country',
            'drivers_license_number', 'drivers_license_state',
            'drivers_license_expiry', 'drivers_license_verified',
            'date_of_birth', 'has_complete_license_info'
        ]
        read_only_fields = ['id', 'user']

    def get_address(self, obj):
        return f"{obj.address_line1 or ''} {obj.address_line2 or ''}".strip()


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={"input_type": "password"}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={"input_type": "password"}
    )

    class Meta:
        model = User
        fields = ["first_name", "last_name", "email", "phone_number", "password", "password_confirm"]

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password": "Passwords don't match."})
        return attrs

    def validate_email(self, value):
        """Ensure email is unique (case-insensitive)."""
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")
        
        # Generate username from email
        email = validated_data.get('email')
        username = email.split('@')[0].lower()
        
        # Ensure username is unique
        base_username = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1
        
        # Create the user with username
        user = User.objects.create_user(
            username=username,
            email=validated_data.get('email'),
            password=password,
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone_number=validated_data.get('phone_number', '')
        )
        
        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={"input_type": "password"}
    )

    def validate(self, attrs):
        email = attrs.get("email", "").lower()
        password = attrs.get("password")

        try:
            user_obj = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")

        user = authenticate(username=user_obj.username, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        attrs["user"] = user
        return attrs


class UserDetailSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name", "full_name",
            "phone_number", "email_verified", "is_business_owner",
            "profile_completed", "date_joined", "last_login", "profile"
        ]
        read_only_fields = ["email_verified", "date_joined", "last_login"]


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user details (profile updates).
    Only allows updating fields that make sense for users to change.
    """
    class Meta:
        model = User
        fields = ["first_name", "last_name", "phone_number", "email"]
        read_only_fields = ["email"]  # Optional: make email immutable if needed

    def update(self, instance, validated_data):
        # Update allowed fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


# apps/accounts/serializers.py

# apps/accounts/serializers.py

class DriverInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            "drivers_license_number", 
            "drivers_license_state", 
            "date_of_birth"
        ]

    def validate_date_of_birth(self, value):
        if value:
            today = timezone.now().date()
            age = today.year - value.year - ((today.month, today.day) < (value.month, value.day))
            if age < 18:
                raise serializers.ValidationError("Driver must be at least 18 years old.")
        else:
            raise serializers.ValidationError("Date of birth is required.")
        return value

    def validate_drivers_license_number(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Driver's license number is required.")
        return value.strip()

    def validate_drivers_license_state(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Driver's license state is required.")
        return value.strip()

    def update(self, instance, validated_data):
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        
        if all([
            instance.drivers_license_number,
            instance.drivers_license_state,
            instance.date_of_birth,
        ]):
            instance.has_complete_license_info = True
        else:
            instance.has_complete_license_info = False
        
        instance.save()
        
        if instance.has_complete_license_info:
            instance.user.profile_completed = True
            instance.user.save(update_fields=['profile_completed'])
        
        return instance
# ----------------------------
# Saved Payment Methods
# ----------------------------
class SavedPaymentMethodSerializer(serializers.ModelSerializer):
    is_expired = serializers.BooleanField(source="is_card_expired", read_only=True)
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = SavedPaymentMethod
        fields = [
            "id", "payment_type", "card_last4", "card_brand",
            "card_expiry_month", "card_expiry_year", "bank_name",
            "account_number_last4", "mobile_provider", "mobile_number_last4",
            "is_default", "nickname", "is_expired", "display_name",
            "created_at", "updated_at"
        ]
        read_only_fields = ["created_at", "updated_at"]

    @extend_schema_field(OpenApiTypes.STR)
    def get_display_name(self, obj) -> str:
        if obj.nickname:
            return obj.nickname
        return str(obj)

    def validate(self, attrs):
        payment_type = attrs.get("payment_type", None)
        if payment_type == "CARD":
            required_fields = ["card_last4", "card_brand", "card_expiry_month", "card_expiry_year"]
            for field in required_fields:
                if not attrs.get(field):
                    raise serializers.ValidationError({field: "This field is required for card payments."})
        elif payment_type == "BANK":
            if not attrs.get("bank_name") or not attrs.get("account_number_last4"):
                raise serializers.ValidationError("Bank name and account number are required for bank payments.")
        elif payment_type == "MOBILE":
            if not attrs.get("mobile_provider") or not attrs.get("mobile_number_last4"):
                raise serializers.ValidationError("Mobile provider and number are required for mobile payments.")
        return attrs

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


# ----------------------------
# Password Management
# ----------------------------
class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(
        required=True,
        write_only=True,
        style={"input_type": "password"}
    )
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={"input_type": "password"}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        write_only=True,
        style={"input_type": "password"}
    )

    def validate(self, attrs):
        if attrs["new_password"] != attrs["new_password_confirm"]:
            raise serializers.ValidationError({"new_password": "Passwords don't match."})
        return attrs

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect.")
        return value


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, data):
        if data.get("new_password") != data.get("new_password_confirm"):
            raise serializers.ValidationError({"new_password": "Passwords don't match."})
        return data


# ----------------------------
# Login History
# ----------------------------
class LoginHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = LoginHistory
        fields = [
            "id", "ip_address", "user_agent", "city", "country",
            "success", "failure_reason", "login_at"
        ]
        read_only_fields = fields