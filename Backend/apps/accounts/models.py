# apps/accounts/models.py
from datetime import date
import uuid

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.utils import timezone
from django.core.exceptions import ValidationError


phone_regex = RegexValidator(
    regex=r'^\+?1?\d{9,15}$',
    message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
)


class User(AbstractUser):
    """
    Custom user model extending Django's AbstractUser.
    """
    email = models.EmailField(unique=True)
    phone_number = models.CharField(validators=[phone_regex], max_length=17, blank=True)
    email_verified = models.BooleanField(default=False)
    email_verification_token = models.UUIDField(default=uuid.uuid4, editable=False)
    is_business_owner = models.BooleanField(default=False, help_text="Can list cars for rent")
    profile_completed = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    last_login = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "users"
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.email})"

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}".strip()


# apps/accounts/models.py

from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    profile_picture = models.ImageField(upload_to="profile_pics/", blank=True, null=True)
    
    # Address
    address_line1 = models.CharField(max_length=255, blank=True, default="")
    address_line2 = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="")
    state = models.CharField(max_length=100, blank=True, default="")
    zip_code = models.CharField(max_length=20, blank=True, default="")
    country = models.CharField(max_length=100, blank=True, default="")

    # Driver's license info
    drivers_license_number = models.CharField(max_length=50, blank=True, default="")
    drivers_license_state = models.CharField(max_length=50, blank=True, default="")
    drivers_license_expiry = models.DateField(blank=True, null=True)
    drivers_license_verified = models.BooleanField(default=False)
    drivers_license_front = models.ImageField(upload_to="licenses/", blank=True, null=True)
    drivers_license_back = models.ImageField(upload_to="licenses/", blank=True, null=True)

    # Profile completion helper fields
    has_complete_license_info = models.BooleanField(default=False)
    is_license_valid = models.BooleanField(default=False)

    # Emergency contact
    emergency_contact_name = models.CharField(max_length=100, blank=True, default="")
    emergency_contact_phone = models.CharField(max_length=20, blank=True, default="")
    emergency_contact_relationship = models.CharField(max_length=50, blank=True, default="")

    # Other info
    date_of_birth = models.DateField(blank=True, null=True)
    bio = models.TextField(blank=True, default="")

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} Profile"




class SavedPaymentMethod(models.Model):
    """
    Saved payment methods for users (metadata only).
    In production, use gateway tokens - NEVER store raw card numbers.
    """
    PAYMENT_TYPE_CHOICES = [
        ("CARD", "Credit/Debit Card"),
        ("BANK", "Bank Transfer"),
        ("MOBILE", "Mobile Money"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="saved_payment_methods"
    )

    payment_type = models.CharField(
        max_length=10,
        choices=PAYMENT_TYPE_CHOICES,
        default="CARD"
    )

    # Card information (last 4 digits only for display)
    card_last4 = models.CharField(max_length=4, blank=True, help_text="Last 4 digits of card")
    card_brand = models.CharField(max_length=20, blank=True, help_text="Card brand (Visa, Mastercard, etc.)")
    card_expiry_month = models.IntegerField(null=True, blank=True)
    card_expiry_year = models.IntegerField(null=True, blank=True)

    # Payment gateway reference (e.g., Stripe customer ID, Paystack token)
    payment_gateway = models.CharField(max_length=50, blank=True, help_text="Payment gateway (Stripe, Paystack, etc.)")
    gateway_customer_id = models.CharField(max_length=255, blank=True, help_text="Customer ID in payment gateway")
    gateway_payment_method_id = models.CharField(max_length=255, blank=True, help_text="Payment method ID in gateway")

    # For bank transfer
    bank_name = models.CharField(max_length=100, blank=True)
    account_number_last4 = models.CharField(max_length=4, blank=True)

    # For mobile money
    mobile_provider = models.CharField(max_length=50, blank=True)
    mobile_number_last4 = models.CharField(max_length=4, blank=True)

    # Default payment method
    is_default = models.BooleanField(default=False)

    # Metadata
    nickname = models.CharField(max_length=100, blank=True, help_text="User-friendly name (e.g., 'Work Card')")

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "saved_payment_methods"
        ordering = ["-is_default", "-created_at"]
        verbose_name = "Saved Payment Method"
        verbose_name_plural = "Saved Payment Methods"

    def __str__(self):
        if self.payment_type == "CARD" and self.card_last4:
            return f"{self.card_brand or 'Card'} ****{self.card_last4}"
        if self.payment_type == "BANK" and self.account_number_last4:
            return f"{self.bank_name or 'Bank'} ****{self.account_number_last4}"
        if self.payment_type == "MOBILE" and self.mobile_number_last4:
            return f"{self.mobile_provider or 'Mobile'} ****{self.mobile_number_last4}"
        return f"{self.get_payment_type_display()} ({self.nickname or 'saved'})"

    def save(self, *args, **kwargs):
        """If this is set as default, unset other defaults for this user."""
        if self.is_default:
            SavedPaymentMethod.objects.filter(user=self.user, is_default=True).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)

    @property
    def is_card_expired(self):
        """Check if card is expired (for card type only)."""
        if self.payment_type != "CARD":
            return False

        if not self.card_expiry_month or not self.card_expiry_year:
            return False

        today = date.today()
        return (self.card_expiry_year < today.year or
                (self.card_expiry_year == today.year and self.card_expiry_month < today.month))


class LoginHistory(models.Model):
    """
    Track user login history for security/analytics.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="login_history"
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
        db_table = "login_history"
        ordering = ["-login_at"]
        verbose_name = "Login History"
        verbose_name_plural = "Login Histories"

    def __str__(self):
        status = "Success" if self.success else "Failed"
        return f"{self.user.username} - {status} - {self.login_at}"
