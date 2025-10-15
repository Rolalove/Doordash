# apps/accounts/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.utils import timezone
import uuid


class User(AbstractUser):
    """
    Custom user model extending Django's AbstractUser
    """
    # Override email to be unique and required
    email = models.EmailField(unique=True)
    
    # Phone number
    phone_regex = RegexValidator(
        regex=r'^\+?1?\d{9,15}$',
        message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
    )
    phone_number = models.CharField(
        validators=[phone_regex],
        max_length=17,
        blank=True,
        help_text="Contact phone number"
    )
    
    # Email verification
    email_verified = models.BooleanField(default=False)
    email_verification_token = models.UUIDField(default=uuid.uuid4, editable=False)
    
    # Account type
    is_business_owner = models.BooleanField(
        default=False,
        help_text="Can list cars for rent"
    )
    
    # Profile completion
    profile_completed = models.BooleanField(default=False)
    
    # Timestamps
    date_joined = models.DateTimeField(default=timezone.now)
    last_login = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'users'
        ordering = ['-date_joined']
    
    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.email})"
    
    def get_full_name(self):
        """Return the full name"""
        return f"{self.first_name} {self.last_name}".strip()


class UserProfile(models.Model):
    """
    Extended user profile with driver's license and additional info
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )
    
    # Profile picture
    profile_picture = models.ImageField(
        upload_to='profiles/',
        null=True,
        blank=True,
        help_text="User profile picture"
    )
    
    # Address information
    address_line1 = models.CharField(max_length=255, blank=True)
    address_line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    zip_code = models.CharField(max_length=20, blank=True)
    country = models.CharField(max_length=100, default='Nigeria')
    
    # Driver's License Information
    drivers_license_number = models.CharField(
        max_length=50,
        blank=True,
        unique=True,
        null=True,
        help_text="Driver's license number"
    )
    drivers_license_state = models.CharField(
        max_length=100,
        blank=True,
        help_text="State/Country that issued the license"
    )
    drivers_license_expiry = models.DateField(
        null=True,
        blank=True,
        help_text="License expiration date"
    )
    drivers_license_verified = models.BooleanField(
        default=False,
        help_text="Whether license has been verified by admin"
    )
    
    # License document upload
    drivers_license_front = models.ImageField(
        upload_to='licenses/front/',
        null=True,
        blank=True,
        help_text="Front of driver's license"
    )
    drivers_license_back = models.ImageField(
        upload_to='licenses/back/',
        null=True,
        blank=True,
        help_text="Back of driver's license"
    )
    
    # Emergency contact
    emergency_contact_name = models.CharField(max_length=255, blank=True)
    emergency_contact_phone = models.CharField(max_length=17, blank=True)
    emergency_contact_relationship = models.CharField(max_length=100, blank=True)
    
    # Additional info
    date_of_birth = models.DateField(null=True, blank=True)
    bio = models.TextField(blank=True, help_text="Short bio")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_profiles'
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
    
    def __str__(self):
        return f"Profile of {self.user.username}"
    
    @property
    def is_license_valid(self):
        """Check if driver's license is still valid"""
        if not self.drivers_license_expiry:
            return False
        return self.drivers_license_expiry > timezone.now().date()
    
    @property
    def has_complete_license_info(self):
        """Check if all required license info is provided"""
        return all([
            self.drivers_license_number,
            self.drivers_license_state,
            self.drivers_license_expiry,
            self.drivers_license_front,
        ])


class SavedPaymentMethod(models.Model):
    """
    Saved payment methods for users
    Note: In production, use a payment gateway like Stripe for secure storage
    This model stores only metadata, not actual card details
    """
    PAYMENT_TYPE_CHOICES = [
        ('CARD', 'Credit/Debit Card'),
        ('BANK', 'Bank Transfer'),
        ('MOBILE', 'Mobile Money'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='saved_payment_methods'
    )
    
    payment_type = models.CharField(
        max_length=10,
        choices=PAYMENT_TYPE_CHOICES,
        default='CARD'
    )
    
    # Card information (last 4 digits only for display)
    card_last4 = models.CharField(
        max_length=4,
        blank=True,
        help_text="Last 4 digits of card"
    )
    card_brand = models.CharField(
        max_length=20,
        blank=True,
        help_text="Card brand (Visa, Mastercard, etc.)"
    )
    card_expiry_month = models.IntegerField(null=True, blank=True)
    card_expiry_year = models.IntegerField(null=True, blank=True)
    
    # Payment gateway reference (e.g., Stripe customer ID, Paystack token)
    payment_gateway = models.CharField(
        max_length=50,
        blank=True,
        help_text="Payment gateway (Stripe, Paystack, etc.)"
    )
    gateway_customer_id = models.CharField(
        max_length=255,
        blank=True,
        help_text="Customer ID in payment gateway"
    )
    gateway_payment_method_id = models.CharField(
        max_length=255,
        blank=True,
        help_text="Payment method ID in gateway"
    )
    
    # For bank transfer
    bank_name = models.CharField(max_length=100, blank=True)
    account_number_last4 = models.CharField(max_length=4, blank=True)
    
    # For mobile money
    mobile_provider = models.CharField(max_length=50, blank=True)
    mobile_number_last4 = models.CharField(max_length=4, blank=True)
    
    # Default payment method
    is_default = models.BooleanField(default=False)
    
    # Metadata
    nickname = models.CharField(
        max_length=100,
        blank=True,
        help_text="User-friendly name (e.g., 'Work Card', 'Personal Card')"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'saved_payment_methods'
        ordering = ['-is_default', '-created_at']
        verbose_name = 'Saved Payment Method'
        verbose_name_plural = 'Saved Payment Methods'
    
    def __str__(self):
        if self.payment_type == 'CARD':
            return f"{self.card_brand} ****{self.card_last4}"
        elif self.payment_type == 'BANK':
            return f"{self.bank_name} ****{self.account_number_last4}"
        else:
            return f"{self.mobile_provider} ****{self.mobile_number_last4}"
    
    def save(self, *args, **kwargs):
        """If this is set as default, unset other defaults"""
        if self.is_default:
            SavedPaymentMethod.objects.filter(
                user=self.user,
                is_default=True
            ).update(is_default=False)
        super().save(*args, **kwargs)
    
    @property
    def is_card_expired(self):
        """Check if card is expired (for card type only)"""
        if self.payment_type != 'CARD':
            return False
        
        if not self.card_expiry_month or not self.card_expiry_year:
            return False
        
        from datetime import date
        today = date.today()
        # Card expires at end of expiry month
        return (self.card_expiry_year < today.year or 
                (self.card_expiry_year == today.year and 
                 self.card_expiry_month < today.month))


class LoginHistory(models.Model):
    """
    Track user login history for security
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='login_history'
    )
    
    # Login details
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    # Location (optional, can be derived from IP)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)
    
    # Status
    success = models.BooleanField(default=True)
    failure_reason = models.CharField(max_length=255, blank=True)
    
    # Timestamp
    login_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'login_history'
        ordering = ['-login_at']
        verbose_name = 'Login History'
        verbose_name_plural = 'Login Histories'
    
    def __str__(self):
        status = "Success" if self.success else "Failed"
        return f"{self.user.username} - {status} - {self.login_at}"