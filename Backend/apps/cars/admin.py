from django.contrib import admin
from .models import Car, CarPhoto, CarAvailabilityBlock

class CarPhotoInline(admin.TabularInline):
    model = CarPhoto
    extra = 1
    fields = ['image', 'is_primary', 'caption']

class CarAvailabilityBlockInline(admin.TabularInline):
    model = CarAvailabilityBlock
    extra = 0
    fields = ['start_date', 'end_date', 'reason', 'notes']

@admin.register(Car)
class CarAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'make', 'model', 'year', 'car_type',
        'price_per_day', 'status', 'owner', 'is_active'
    ]
    list_filter = ['car_type', 'status', 'transmission', 'fuel_type', 'is_active']
    search_fields = ['make', 'model', 'license_plate', 'vin']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [CarPhotoInline, CarAvailabilityBlockInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('make', 'model', 'year', 'car_type', 'color')
        }),
        ('Identification', {
            'fields': ('license_plate', 'vin')
        }),
        ('Specifications', {
            'fields': ('seats', 'transmission', 'fuel_type', 'mileage')
        }),
        ('Pricing', {
            'fields': ('price_per_day', 'deposit_amount')
        }),
        ('Status & Availability', {
            'fields': ('status', 'is_active')
        }),
        ('Ownership', {
            'fields': ('owner',)
        }),
        ('Additional Details', {
            'fields': ('description', 'rules'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

@admin.register(CarPhoto)
class CarPhotoAdmin(admin.ModelAdmin):
    list_display = ['id', 'car', 'is_primary', 'uploaded_at']
    list_filter = ['is_primary', 'uploaded_at']
    search_fields = ['car__make', 'car__model', 'caption']
    readonly_fields = ['uploaded_at']

@admin.register(CarAvailabilityBlock)
class CarAvailabilityBlockAdmin(admin.ModelAdmin):
    list_display = ['id', 'car', 'start_date', 'end_date', 'reason']
    list_filter = ['reason', 'start_date']
    search_fields = ['car__make', 'car__model', 'notes']
    readonly_fields = ['created_at']
