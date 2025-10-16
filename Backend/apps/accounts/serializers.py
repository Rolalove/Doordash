# apps/accounts/serializers.py
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User, UserProfile, SavedPaymentMethod, LoginHistory

# drf-spectacular helpers (for explicit schema hints on SerializerMethodField)
from drf_spectacular.utils import extend_schema_field, OpenApiTypes


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration
    """
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'phone_number', 'is_business_owner'
        ]
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'email': {'required': True},
        }
    
    def validate(self, attrs):
        """Validate that passwords match"""
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Passwords don't match."})
        return attrs
    
    def validate_email(self, value):
        """Check if email already exists"""
        if User.objects.filter(email=value.lower()).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()
    
    def validate_username(self, value):
        """Check if username already exists"""
        if User.objects.filter(username=value.lower()).exists():
            raise serializers.ValidationError("A user with this username already exists.")
        return value.lower()
    
    def create(self, validated_data):
        """Create user and profile"""
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        # Create user
        user = User.objects.create_user(
            password=password,
            **validated_data
        )
        
        # Create empty profile
        UserProfile.objects.create(user=user)
        
        return user


class UserLoginSerializer(serializers.Serializer):
    """
    Serializer for user login
    """
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Authenticate user"""
        email = attrs.get('email', '').lower()
        password = attrs.get('password')
        
        # Get user by email
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")
        
        # Authenticate with username (since Django uses username for auth)
        user = authenticate(username=user.username, password=password)
        
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        
        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")
        
        attrs['user'] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile (read/write)
    """
    has_complete_license_info = serializers.BooleanField(read_only=True)
    is_license_valid = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'profile_picture', 'address_line1', 'address_line2',
            'city', 'state', 'zip_code', 'country',
            'drivers_license_number', 'drivers_license_state',
            'drivers_license_expiry', 'drivers_license_verified',
            'drivers_license_front', 'drivers_license_back',
            'emergency_contact_name', 'emergency_contact_phone',
            'emergency_contact_relationship', 'date_of_birth', 'bio',
            'has_complete_license_info', 'is_license_valid',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['drivers_license_verified', 'created_at', 'updated_at']
    
    def validate_drivers_license_expiry(self, value):
        """Validate that license is not expired"""
        from django.utils import timezone
        if value and value < timezone.now().date():
            raise serializers.ValidationError("License expiry date cannot be in the past.")
        return value


class UserDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for user details including profile
    """
    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.CharField(source='get_full_name', read_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone_number', 'email_verified', 'is_business_owner',
            'profile_completed', 'date_joined', 'last_login', 'profile'
        ]
        read_only_fields = ['email_verified', 'date_joined', 'last_login']


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user basic info
    """
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'phone_number']


class SavedPaymentMethodSerializer(serializers.ModelSerializer):
    """
    Serializer for saved payment methods
    """
    is_expired = serializers.BooleanField(source='is_card_expired', read_only=True)
    display_name = serializers.SerializerMethodField()
    
    class Meta:
        model = SavedPaymentMethod
        fields = [
            'id', 'payment_type', 'card_last4', 'card_brand',
            'card_expiry_month', 'card_expiry_year', 'bank_name',
            'account_number_last4', 'mobile_provider', 'mobile_number_last4',
            'is_default', 'nickname', 'is_expired', 'display_name',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    @extend_schema_field(OpenApiTypes.STR)
    def get_display_name(self, obj) -> str:
        """Get display name for payment method"""
        if obj.nickname:
            return obj.nickname
        return str(obj)
    
    def validate(self, attrs):
        """Validate payment method data"""
        payment_type = attrs.get('payment_type')
        
        if payment_type == 'CARD':
            required_fields = ['card_last4', 'card_brand', 'card_expiry_month', 'card_expiry_year']
            for field in required_fields:
                if not attrs.get(field):
                    raise serializers.ValidationError({field: "This field is required for card payment."})
        
        elif payment_type == 'BANK':
            if not attrs.get('bank_name') or not attrs.get('account_number_last4'):
                raise serializers.ValidationError("Bank name and account number are required.")
        
        elif payment_type == 'MOBILE':
            if not attrs.get('mobile_provider') or not attrs.get('mobile_number_last4'):
                raise serializers.ValidationError("Mobile provider and number are required.")
        
        return attrs
    
    def create(self, validated_data):
        """Create payment method with user from context"""
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer for password change
    """
    old_password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Validate passwords"""
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({"new_password": "Passwords don't match."})
        return attrs
    
    def validate_old_password(self, value):
        """Validate old password"""
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect.")
        return value


class LoginHistorySerializer(serializers.ModelSerializer):
    """
    Serializer for login history
    """
    class Meta:
        model = LoginHistory
        fields = [
            'id', 'ip_address', 'user_agent', 'city', 'country',
            'success', 'failure_reason', 'login_at'
        ]
        read_only_fields = fields
