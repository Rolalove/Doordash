
# apps/accounts/admin.py
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, UserProfile, SavedPaymentMethod, LoginHistory

from unfold.admin import ModelAdmin

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'get_full_name', 'is_business_owner', 'email_verified', 'profile_completed', 'date_joined']
    list_filter = ['is_business_owner', 'email_verified', 'profile_completed', 'is_staff', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'phone_number']
    ordering = ['-date_joined']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {
            'fields': ('phone_number', 'email_verified', 'is_business_owner', 'profile_completed')
        }),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Additional Info', {
            'fields': ('email', 'phone_number', 'first_name', 'last_name', 'is_business_owner')
        }),
    )


@admin.register(UserProfile)
class UserProfileAdmin(ModelAdmin):
    list_display = ['user', 'city', 'state', 'drivers_license_number', 'drivers_license_verified', 'is_license_valid']
    list_filter = ['drivers_license_verified', 'state', 'country']
    search_fields = ['user__username', 'user__email', 'drivers_license_number', 'city']
    readonly_fields = ['created_at', 'updated_at', 'has_complete_license_info', 'is_license_valid']
    
    fieldsets = (
        ('User', {
            'fields': ('user',)
        }),
        ('Profile Picture', {
            'fields': ('profile_picture',)
        }),
        ('Address', {
            'fields': ('address_line1', 'address_line2', 'city', 'state', 'zip_code', 'country')
        }),
        ('Driver\'s License', {
            'fields': (
                'drivers_license_number', 'drivers_license_state', 'drivers_license_expiry',
                'drivers_license_verified', 'drivers_license_front', 'drivers_license_back',
                'has_complete_license_info', 'is_license_valid'
            )
        }),
        ('Emergency Contact', {
            'fields': ('emergency_contact_name', 'emergency_contact_phone', 'emergency_contact_relationship')
        }),
        ('Additional Info', {
            'fields': ('date_of_birth', 'bio')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    actions = ['verify_license', 'unverify_license']
    
    def verify_license(self, request, queryset):
        """Bulk verify licenses"""
        count = queryset.update(drivers_license_verified=True)
        self.message_user(request, f'{count} license(s) verified successfully.')
    verify_license.short_description = "Verify selected licenses"
    
    def unverify_license(self, request, queryset):
        """Bulk unverify licenses"""
        count = queryset.update(drivers_license_verified=False)
        self.message_user(request, f'{count} license(s) unverified.')
    unverify_license.short_description = "Unverify selected licenses"


@admin.register(SavedPaymentMethod)
class SavedPaymentMethodAdmin(ModelAdmin):
    list_display = ['user', 'payment_type', 'display_info', 'is_default', 'is_expired', 'created_at']
    list_filter = ['payment_type', 'is_default', 'card_brand', 'payment_gateway']
    search_fields = ['user__username', 'user__email', 'card_last4', 'nickname']
    readonly_fields = ['created_at', 'updated_at', 'is_expired']
    ordering = ['-created_at']
    
    fieldsets = (
        ('User', {
            'fields': ('user',)
        }),
        ('Payment Type', {
            'fields': ('payment_type', 'is_default', 'nickname')
        }),
        ('Card Details', {
            'fields': ('card_last4', 'card_brand', 'card_expiry_month', 'card_expiry_year', 'is_expired'),
            'classes': ('collapse',)
        }),
        ('Bank Transfer', {
            'fields': ('bank_name', 'account_number_last4'),
            'classes': ('collapse',)
        }),
        ('Mobile Money', {
            'fields': ('mobile_provider', 'mobile_number_last4'),
            'classes': ('collapse',)
        }),
        ('Payment Gateway', {
            'fields': ('payment_gateway', 'gateway_customer_id', 'gateway_payment_method_id'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def display_info(self, obj):
        """Display payment method info"""
        return str(obj)
    display_info.short_description = 'Payment Info'
    
    def is_expired(self, obj):
        """Show if card is expired"""
        return obj.is_card_expired
    is_expired.boolean = True
    is_expired.short_description = 'Expired'


@admin.register(LoginHistory)
class LoginHistoryAdmin(ModelAdmin):
    list_display = ['user', 'ip_address', 'city', 'country', 'success', 'login_at']
    list_filter = ['success', 'country', 'login_at']
    search_fields = ['user__username', 'user__email', 'ip_address', 'city']
    readonly_fields = ['user', 'ip_address', 'user_agent', 'city', 'country', 'success', 'failure_reason', 'login_at']
    ordering = ['-login_at']
    date_hierarchy = 'login_at'
    
    def has_add_permission(self, request):
        # Login history is auto-created
        return False
    
    def has_change_permission(self, request, obj=None):
        # Login history is read-only
        return False