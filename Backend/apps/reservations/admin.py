# apps/reservations/admin.py
from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import EmailLog
from .models import (
    Reservation,
    ReservationType,
    ReservationStatus,
    BusinessOwnerSettings,
    ReservationStatusHistory
)
from unfold.admin import ModelAdmin

class ReservationStatusHistoryInline(admin.TabularInline):
    """Inline display of status history"""
    model = ReservationStatusHistory
    extra = 0
    readonly_fields = ['old_status', 'new_status', 'changed_by', 'changed_at', 'notes']
    can_delete = False
    
    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Reservation)
class ReservationAdmin(ModelAdmin):
    """Admin interface for Reservations"""
    list_display = [
        'id',
        'car_info',
        'customer_info',
        'reservation_type',
        'status_badge',
        'start_date',
        'end_date',
        'total_price',
        'deposit_status',
        'timer_display',
        'created_at',
    ]
    
    list_filter = [
        'status',
        'reservation_type',
        'deposit_paid',
        'full_payment_paid',
        'start_date',
        'created_at',
    ]
    
    search_fields = [
        'id',
        'car__make',
        'car__model',
        'car__license_plate',
        'user__username',
        'user__email',
        'guest_name',
        'guest_email',
    ]
    
    readonly_fields = [
        'total_days',
        'total_price',
        'soft_reserve_expires_at',
        'time_remaining_display',
        'is_expired',
        'created_at',
        'updated_at',
        'confirmed_at',
        'cancelled_at',
        'completed_at',
    ]
    
    fieldsets = (
        ('Reservation Info', {
            'fields': (
                'car',
                'reservation_type',
                'status',
            )
        }),
        ('Customer Info', {
            'fields': (
                'user',
                'guest_name',
                'guest_email',
                'guest_phone',
            )
        }),
        ('Dates & Times', {
            'fields': (
                'start_date',
                'end_date',
                'pickup_time',
                'return_time',
                'total_days',
            )
        }),
        ('Pricing', {
            'fields': (
                'price_per_day',
                'total_price',
                'deposit_amount',
                'deposit_paid',
                'deposit_paid_at',
                'full_payment_paid',
                'full_payment_paid_at',
            )
        }),
        ('Timer (Soft Reserves)', {
            'fields': (
                'soft_reserve_expires_at',
                'time_remaining_display',
                'is_expired',
            ),
            'classes': ('collapse',)
        }),
        ('Notes', {
            'fields': (
                'special_requests',
                'admin_notes',
            ),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': (
                'created_at',
                'updated_at',
                'confirmed_at',
                'cancelled_at',
                'completed_at',
            ),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [ReservationStatusHistoryInline]
    
    actions = [
        'confirm_reservations',
        'cancel_reservations',
        'mark_as_completed',
        'expire_soft_reserves',
    ]
    
    def car_info(self, obj):
        """Display car information"""
        return f"{obj.car.make} {obj.car.model} ({obj.car.year})"
    car_info.short_description = 'Car'
    
    def customer_info(self, obj):
        """Display customer information"""
        if obj.user:
            return f"{obj.user.username} (Account)"
        return f"{obj.guest_name} (Guest)"
    customer_info.short_description = 'Customer'
    
    def status_badge(self, obj):
        """Display status with color badge"""
        colors = {
            ReservationStatus.PENDING: '#FFA500',
            ReservationStatus.CONFIRMED: '#28a745',
            ReservationStatus.CANCELLED: '#dc3545',
            ReservationStatus.COMPLETED: '#6c757d',
            ReservationStatus.EXPIRED: '#6c757d',
            ReservationStatus.OVERRIDDEN: '#dc3545',
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def deposit_status(self, obj):
        """Display deposit payment status"""
        if obj.deposit_paid:
            return format_html('<span style="color: green;">✓ Paid</span>')
        return format_html('<span style="color: red;">✗ Unpaid</span>')
    deposit_status.short_description = 'Deposit'
    
    def timer_display(self, obj):
        """Display timer for soft reserves"""
        if obj.reservation_type == ReservationType.SOFT:
            if obj.is_expired:
                return format_html('<span style="color: red;">EXPIRED</span>')
            return obj.time_remaining_formatted
        return 'N/A'
    timer_display.short_description = 'Time Left'
    
    def time_remaining_display(self, obj):
        """Display time remaining in detail view"""
        if obj.reservation_type == ReservationType.SOFT:
            if obj.is_expired:
                return format_html('<span style="color: red; font-weight: bold;">EXPIRED</span>')
            return format_html(
                '<span style="color: green;">{} (Expires at {})</span>',
                obj.time_remaining_formatted,
                obj.soft_reserve_expires_at.strftime('%Y-%m-%d %H:%M:%S')
            )
        return 'N/A (Firm Reserve)'
    time_remaining_display.short_description = 'Time Remaining'
    
    # Admin actions
    def confirm_reservations(self, request, queryset):
        """Bulk confirm reservations"""
        updated = queryset.filter(
            status=ReservationStatus.PENDING
        ).update(
            status=ReservationStatus.CONFIRMED,
            confirmed_at=timezone.now()
        )
        self.message_user(request, f'{updated} reservation(s) confirmed.')
    confirm_reservations.short_description = 'Confirm selected reservations'
    
    def cancel_reservations(self, request, queryset):
        """Bulk cancel reservations"""
        updated = queryset.exclude(
            status__in=[ReservationStatus.CANCELLED, ReservationStatus.COMPLETED]
        ).update(
            status=ReservationStatus.CANCELLED,
            cancelled_at=timezone.now()
        )
        self.message_user(request, f'{updated} reservation(s) cancelled.')
    cancel_reservations.short_description = 'Cancel selected reservations'
    
    def mark_as_completed(self, request, queryset):
        """Mark reservations as completed"""
        updated = queryset.filter(
            status=ReservationStatus.CONFIRMED
        ).update(
            status=ReservationStatus.COMPLETED,
            completed_at=timezone.now()
        )
        self.message_user(request, f'{updated} reservation(s) marked as completed.')
    mark_as_completed.short_description = 'Mark as completed'
    
    def expire_soft_reserves(self, request, queryset):
        """Expire soft reserves"""
        now = timezone.now()
        updated = queryset.filter(
            reservation_type=ReservationType.SOFT,
            status=ReservationStatus.PENDING,
            soft_reserve_expires_at__lte=now
        ).update(status=ReservationStatus.EXPIRED)
        self.message_user(request, f'{updated} soft reserve(s) expired.')
    expire_soft_reserves.short_description = 'Expire soft reserves'


@admin.register(BusinessOwnerSettings)
class BusinessOwnerSettingsAdmin(ModelAdmin):
    """Admin interface for Business Owner Settings"""
    list_display = [
        'owner',
        'soft_reserve_window_hours',
        'allow_firm_override',
        'require_deposit',
        'cancellation_deadline_hours',
        'created_at',
    ]
    
    list_filter = [
        'allow_firm_override',
        'require_deposit',
        'created_at',
    ]
    
    search_fields = ['owner__username', 'owner__email']
    
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Owner', {
            'fields': ('owner',)
        }),
        ('Reservation Rules', {
            'fields': (
                'soft_reserve_window_hours',
                'allow_firm_override',
                'require_deposit',
                'cancellation_deadline_hours',
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ReservationStatusHistory)
class ReservationStatusHistoryAdmin(ModelAdmin):
    """Admin interface for Status History"""
    list_display = [
        'reservation',
        'old_status',
        'new_status',
        'changed_by',
        'changed_at',
    ]
    
    list_filter = ['old_status', 'new_status', 'changed_at']
    
    search_fields = [
        'reservation__id',
        'reservation__car__make',
        'changed_by__username',
    ]
    
    readonly_fields = [
        'reservation',
        'old_status',
        'new_status',
        'changed_by',
        'changed_at',
        'notes',
    ]
    
    def has_add_permission(self, request):
        return False
    
    def has_delete_permission(self, request, obj=None):
        return False
    

@admin.register(EmailLog)
class EmailLogAdmin(ModelAdmin):
    list_display = ['id', 'reservation', 'email_type', 'sent_at', 'success']
    list_filter = ['email_type', 'success', 'sent_at']
    search_fields = ['reservation__guest_email', 'reservation__guest_name', 'error_message']
    readonly_fields = ['reservation', 'email_type', 'sent_at', 'success', 'error_message']
    date_hierarchy = 'sent_at'
    
    def has_add_permission(self, request):
        return False