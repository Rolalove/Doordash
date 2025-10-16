# apps/accounts/views.py
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import login, logout
from django.utils import timezone

# Import for Swagger/OpenAPI documentation
from drf_spectacular.utils import extend_schema, OpenApiExample, extend_schema_view, OpenApiParameter
from drf_spectacular.types import OpenApiTypes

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
    serializer_class = UserRegistrationSerializer

    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'login_user':
            return UserLoginSerializer
        return UserRegistrationSerializer

    @extend_schema(
        summary='Register new user',
        description='Create a new user account with email and password',
        tags=['Authentication'],
        request=UserRegistrationSerializer,
        examples=[
            OpenApiExample(
                'Registration Example',
                value={
                    'username': 'johndoe',
                    'email': 'john@example.com',
                    'password': 'SecurePass123!',
                    'password_confirm': 'SecurePass123!',
                    'first_name': 'John',
                    'last_name': 'Doe',
                    'phone_number': '+234-800-1234567',
                    'is_business_owner': False
                }
            )
        ],
        responses={
            201: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'user': {'$ref': '#/components/schemas/UserDetail'},
                    'access': {'type': 'string'},
                    'refresh': {'type': 'string'},
                }
            }
        }
    )
    @action(detail=False, methods=['post'], url_path='register')
    def register(self, request):
        """
        Register a new user
        
        POST /api/auth/register/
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

    @extend_schema(
        summary='Login user',
        description='Authenticate user and receive JWT tokens',
        tags=['Authentication'],
        request=UserLoginSerializer,
        examples=[
            OpenApiExample(
                'Login Example',
                value={
                    'email': 'john@example.com',
                    'password': 'SecurePass123!'
                }
            )
        ],
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'user': {'$ref': '#/components/schemas/UserDetail'},
                    'access': {'type': 'string'},
                    'refresh': {'type': 'string'},
                }
            }
        }
    )
    @action(detail=False, methods=['post'], url_path='login')
    def login_user(self, request):
        """
        Login a user
        
        POST /api/auth/login/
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

    @extend_schema(
        summary='Logout user',
        description='Blacklist refresh token and log out the user. Requires the Refresh Token in the body.',
        tags=['Authentication'],
        request={
            'application/json': {
                'type': 'object',
                'properties': {
                    'refresh': {'type': 'string', 'description': 'The Refresh Token to blacklist'}
                },
                'required': ['refresh']
            }
        },
        responses={200: {'description': 'Logout successful!'}}
    )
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


@extend_schema_view(
    my_profile=extend_schema(
        summary='Get Current User Profile',
        description='Retrieve the full details of the currently authenticated user and their profile.',
        tags=['User Profile'],
        responses={200: UserDetailSerializer}
    ),
    update_basic_info=extend_schema(
        summary='Update Basic User Info',
        description='Update fields like first name, last name, and phone number. PATCH request.',
        tags=['User Profile'],
        request=UserUpdateSerializer,
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'user': {'$ref': '#/components/schemas/UserDetail'}
                }
            }
        }
    ),
    update_profile=extend_schema(
        summary='Update Detailed Profile Info',
        description='Update details on the UserProfile model like address and driver\'s license information. PATCH request.',
        tags=['User Profile'],
        request=UserProfileSerializer,
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'profile': {'$ref': '#/components/schemas/UserProfile'}
                }
            }
        }
    ),
    upload_license=extend_schema(
        summary='Upload Driver\'s License Images',
        description='Upload front and back images of the driver\'s license.',
        tags=['User Profile'],
        request={
            'multipart/form-data': {
                'type': 'object',
                'properties': {
                    'drivers_license_front': {'type': 'string', 'format': 'binary', 'description': 'Front image of the driver\'s license'},
                    'drivers_license_back': {'type': 'string', 'format': 'binary', 'description': 'Back image of the driver\'s license'}
                }
            }
        },
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'profile': {'$ref': '#/components/schemas/UserProfile'}
                }
            }
        }
    ),
    change_password=extend_schema(
        summary='Change Password',
        description='Allows the authenticated user to change their password by providing the old password.',
        tags=['User Profile'],
        request=ChangePasswordSerializer,
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'access': {'type': 'string', 'description': 'New Access Token'},
                    'refresh': {'type': 'string', 'description': 'New Refresh Token'},
                }
            }
        }
    ),
    login_history=extend_schema(
        summary='Get Login History',
        description='Retrieve the last 20 login attempts/sessions for the current user.',
        tags=['User Profile'],
        responses={200: LoginHistorySerializer(many=True)}
    ),
)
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


@extend_schema_view(
    list=extend_schema(
        summary='List Saved Payment Methods',
        description='Retrieve all saved payment methods for the authenticated user.',
        tags=['Payments'],
        responses={200: SavedPaymentMethodSerializer(many=True)},
    ),
    create=extend_schema(
        summary='Add New Payment Method',
        description='Create a new saved payment method entry. Requires payment gateway IDs.',
        tags=['Payments'],
        request=SavedPaymentMethodSerializer,
        examples=[
            OpenApiExample(
                'Add Card Example',
                value={
                    "payment_type": "CARD",
                    "card_last4": "4242",
                    "card_brand": "Visa",
                    "card_expiry_month": 12,
                    "card_expiry_year": 2026,
                    "nickname": "Personal Visa",
                    "is_default": False,
                    "gateway_customer_id": "cus_xxxxx",
                    "gateway_payment_method_id": "pm_xxxxx"
                }
            )
        ],
        responses={
            201: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'payment_method': {'$ref': '#/components/schemas/SavedPaymentMethod'}
                }
            }
        }
    ),
    update=extend_schema(
        summary='Update Payment Method',
        description='Update details like nickname or default status for a specific payment method (full update).',
        tags=['Payments'],
        request=SavedPaymentMethodSerializer,
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'payment_method': {'$ref': '#/components/schemas/SavedPaymentMethod'}
                }
            }
        }
    ),
    partial_update=extend_schema(
        summary='Partially Update Payment Method',
        description='Update details like nickname or default status for a specific payment method (partial update).',
        tags=['Payments'],
        request=SavedPaymentMethodSerializer,
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'payment_method': {'$ref': '#/components/schemas/SavedPaymentMethod'}
                }
            }
        }
    ),
    destroy=extend_schema(
        summary='Delete Payment Method',
        description='Remove a saved payment method. Prevents deleting the last method.',
        tags=['Payments'],
        responses={204: None}
    ),
)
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
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment_method = serializer.save(user=request.user)
        
        return Response({
            'message': 'Payment method added successfully!',
            'payment_method': SavedPaymentMethodSerializer(payment_method).data
        }, status=status.HTTP_201_CREATED)
    
    def update(self, request, pk=None):
        """
        Update payment method (nickname, default status)
        
        PATCH /api/payments/{id}/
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
                first_other = other_methods.first()
                first_other.is_default = True
                first_other.save()
        
        payment_method.delete()
        
        return Response({
            'message': 'Payment method deleted successfully!'
        }, status=status.HTTP_204_NO_CONTENT)
    
    @extend_schema(
        summary='Set as Default Payment',
        description='Set a specific saved payment method as the default.',
        tags=['Payments'],
        responses={
            200: {
                'type': 'object',
                'properties': {
                    'message': {'type': 'string'},
                    'payment_method': {'$ref': '#/components/schemas/SavedPaymentMethod'}
                }
            }
        }
    )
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
    
    @extend_schema(
        summary='Get Default Payment Method',
        description='Retrieve the currently set default payment method.',
        tags=['Payments'],
        responses={
            200: SavedPaymentMethodSerializer,
            404: {'description': 'No default payment method set.'}
        }
    )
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