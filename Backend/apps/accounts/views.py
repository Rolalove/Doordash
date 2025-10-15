# apps/accounts/views.py
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import login, logout

from django.utils import timezone

from .models import User, UserProfile, SavedPaymentMethod, LoginHistory
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer,
    UserDetailSerializer, UserUpdateSerializer,
    UserProfileSerializer, SavedPaymentMethodSerializer,
    ChangePasswordSerializer, LoginHistorySerializer
)


def get_tokens_for_user(user):
    """Generate JWT tokens for user"""
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def get_client_ip(request):
    """Get client IP address from request"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


class AuthViewSet(viewsets.GenericViewSet):
    """
    ViewSet for authentication endpoints
    """
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer  # Add default serializer
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'login_user':
            return UserLoginSerializer
        return UserRegistrationSerializer
    
    @action(detail=False, methods=['post'], url_path='register')
    def register(self, request):
        """
        Register a new user
        
        POST /api/auth/register/
        {
            "username": "johndoe",
            "email": "john@example.com",
            "password": "SecurePass123!",
            "password_confirm": "SecurePass123!",
            "first_name": "John",
            "last_name": "Doe",
            "phone_number": "+2348001234567",
            "is_business_owner": false
        }
        """
        serializer = UserRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate JWT tokens
        tokens = get_tokens_for_user(user)
        
        # Log the registration as a login
        LoginHistory.objects.create(
            user=user,
            ip_address=get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            success=True
        )
        
        return Response({
            'message': 'Registration successful!',
            'user': UserDetailSerializer(user).data,
            'access': tokens['access'],
            'refresh': tokens['refresh']
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'], url_path='login')
    def login_user(self, request):
        """
        Login a user
        
        POST /api/auth/login/
        {
            "email": "john@example.com",
            "password": "SecurePass123!"
        }
        """
        serializer = UserLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = serializer.validated_data['user']
        
        # Update last login
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])
        
        # Generate JWT tokens
        tokens = get_tokens_for_user(user)
        
        # Log the login
        LoginHistory.objects.create(
            user=user,
            ip_address=get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            success=True
        )
        
        # Django session login (optional)
        login(request, user)
        
        return Response({
            'message': 'Login successful!',
            'user': UserDetailSerializer(user).data,
            'access': tokens['access'],
            'refresh': tokens['refresh']
        }, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['post'], url_path='logout', permission_classes=[IsAuthenticated])
    def logout_user(self, request):
        """
        Logout current user (Blacklist refresh token)
        
        POST /api/auth/logout/
        Headers: Authorization: Bearer <access-token>
        Body: { "refresh": "<refresh-token>" }
        """
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass
        
        # Django session logout
        logout(request)
        
        return Response({
            'message': 'Logout successful!'
        }, status=status.HTTP_200_OK)


class UserProfileViewSet(viewsets.GenericViewSet):
    """
    ViewSet for user profile management
    """
    permission_classes = [IsAuthenticated]
    serializer_class = UserProfileSerializer
    
    def get_queryset(self):
        return UserProfile.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['get'], url_path='me')
    def my_profile(self, request):
        """
        Get current user's complete profile
        
        GET /api/profile/me/
        """
        user = request.user
        serializer = UserDetailSerializer(user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['patch'], url_path='update-basic-info')
    def update_basic_info(self, request):
        """
        Update basic user info (name, phone)
        
        PATCH /api/profile/update-basic-info/
        {
            "first_name": "John",
            "last_name": "Doe",
            "phone_number": "+2348001234567"
        }
        """
        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'message': 'Basic info updated successfully!',
            'user': UserDetailSerializer(request.user).data
        })
    
    @action(detail=False, methods=['patch'], url_path='update-profile')
    def update_profile(self, request):
        """
        Update profile details
        
        PATCH /api/profile/update-profile/
        {
            "address_line1": "123 Main St",
            "city": "Lagos",
            "state": "Lagos",
            "drivers_license_number": "LAG12345",
            "drivers_license_state": "Lagos",
            "drivers_license_expiry": "2026-12-31"
        }
        """
        profile = request.user.profile
        serializer = UserProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        # Check if profile is complete
        if profile.has_complete_license_info:
            request.user.profile_completed = True
            request.user.save(update_fields=['profile_completed'])
        
        return Response({
            'message': 'Profile updated successfully!',
            'profile': serializer.data
        })
    
    @action(detail=False, methods=['post'], url_path='upload-license')
    def upload_license(self, request):
        """
        Upload driver's license images
        
        POST /api/profile/upload-license/
        Content-Type: multipart/form-data
        {
            "drivers_license_front": <file>,
            "drivers_license_back": <file>
        }
        """
        profile = request.user.profile
        
        if 'drivers_license_front' in request.FILES:
            profile.drivers_license_front = request.FILES['drivers_license_front']
        
        if 'drivers_license_back' in request.FILES:
            profile.drivers_license_back = request.FILES['drivers_license_back']
        
        profile.save()
        
        return Response({
            'message': 'License images uploaded successfully!',
            'profile': UserProfileSerializer(profile).data
        })
    
    @action(detail=False, methods=['post'], url_path='change-password')
    def change_password(self, request):
        """
        Change user password
        
        POST /api/profile/change-password/
        {
            "old_password": "OldPass123!",
            "new_password": "NewPass123!",
            "new_password_confirm": "NewPass123!"
        }
        """
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        
        # Change password
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        # Generate new JWT tokens
        tokens = get_tokens_for_user(user)
        
        return Response({
            'message': 'Password changed successfully!',
            'access': tokens['access'],
            'refresh': tokens['refresh']
        })
    
    @action(detail=False, methods=['get'], url_path='login-history')
    def login_history(self, request):
        """
        Get user's login history
        
        GET /api/profile/login-history/
        """
        history = LoginHistory.objects.filter(user=request.user)[:20]
        serializer = LoginHistorySerializer(history, many=True)
        return Response(serializer.data)


class SavedPaymentMethodViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing saved payment methods
    """
    permission_classes = [IsAuthenticated]
    serializer_class = SavedPaymentMethodSerializer
    
    def get_queryset(self):
        return SavedPaymentMethod.objects.filter(user=self.request.user)
    
    def list(self, request):
        """
        Get all saved payment methods
        
        GET /api/payments/
        """
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """
        Add a new payment method
        
        POST /api/payments/
        {
            "payment_type": "CARD",
            "card_last4": "4242",
            "card_brand": "Visa",
            "card_expiry_month": 12,
            "card_expiry_year": 2026,
            "nickname": "Personal Visa",
            "is_default": false,
            "gateway_customer_id": "cus_xxxxx",
            "gateway_payment_method_id": "pm_xxxxx"
        }
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment_method = serializer.save()
        
        return Response({
            'message': 'Payment method added successfully!',
            'payment_method': SavedPaymentMethodSerializer(payment_method).data
        }, status=status.HTTP_201_CREATED)
    
    def update(self, request, pk=None):
        """
        Update payment method (nickname, default status)
        
        PATCH /api/payments/{id}/
        {
            "nickname": "Work Card",
            "is_default": true
        }
        """
        payment_method = self.get_object()
        serializer = self.get_serializer(
            payment_method,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'message': 'Payment method updated successfully!',
            'payment_method': serializer.data
        })
    
    def destroy(self, request, pk=None):
        """
        Delete a payment method
        
        DELETE /api/payments/{id}/
        """
        payment_method = self.get_object()
        
        # Don't allow deleting default if there are others
        if payment_method.is_default:
            other_methods = self.get_queryset().exclude(id=payment_method.id)
            if other_methods.exists():
                # Set another as default
                other_methods.first().is_default = True
                other_methods.first().save()
        
        payment_method.delete()
        
        return Response({
            'message': 'Payment method deleted successfully!'
        }, status=status.HTTP_204_NO_CONTENT)
    
    @action(detail=True, methods=['post'], url_path='set-default')
    def set_default(self, request, pk=None):
        """
        Set a payment method as default
        
        POST /api/payments/{id}/set-default/
        """
        payment_method = self.get_object()
        
        # Unset other defaults
        SavedPaymentMethod.objects.filter(
            user=request.user,
            is_default=True
        ).update(is_default=False)
        
        # Set this as default
        payment_method.is_default = True
        payment_method.save()
        
        return Response({
            'message': 'Default payment method updated!',
            'payment_method': SavedPaymentMethodSerializer(payment_method).data
        })
    
    @action(detail=False, methods=['get'], url_path='default')
    def get_default(self, request):
        """
        Get default payment method
        
        GET /api/payments/default/
        """
        payment_method = self.get_queryset().filter(is_default=True).first()
        
        if not payment_method:
            return Response({
                'message': 'No default payment method set.'
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = self.get_serializer(payment_method)
        return Response(serializer.data)