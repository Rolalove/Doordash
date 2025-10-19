# apps/accounts/views.py
from django.conf import settings
from django.contrib.auth import login, logout, get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from drf_spectacular.utils import extend_schema, extend_schema_view, OpenApiParameter
from drf_spectacular.types import OpenApiTypes

from .models import User, UserProfile, SavedPaymentMethod, LoginHistory
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer,
    UserDetailSerializer, UserUpdateSerializer,
    UserProfileSerializer, SavedPaymentMethodSerializer,
    ChangePasswordSerializer, LoginHistorySerializer,
    DriverInfoSerializer, PasswordResetRequestSerializer, PasswordResetConfirmSerializer
)

User = get_user_model()


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"refresh": str(refresh), "access": str(refresh.access_token)}


def get_client_ip(request):
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0]
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip


# -----------------------------
# AUTHENTICATION ENDPOINTS
# -----------------------------
class AuthViewSet(viewsets.GenericViewSet):
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

    def get_serializer_class(self):
        if self.action == "login_user":
            return UserLoginSerializer
        if self.action == "password_reset_request":
            return PasswordResetRequestSerializer
        if self.action == "password_reset_confirm":
            return PasswordResetConfirmSerializer
        return UserRegistrationSerializer

    @action(detail=False, methods=["post"], url_path="register")
    def register(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = get_tokens_for_user(user)
        LoginHistory.objects.create(
            user=user,
            ip_address=get_client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", ""),
            success=True
        )
        return Response({
            "message": "Registration successful!",
            "user": UserDetailSerializer(user).data,
            "access": tokens["access"],
            "refresh": tokens["refresh"]
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"], url_path="login")
    def login_user(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])
        tokens = get_tokens_for_user(user)
        LoginHistory.objects.create(
            user=user,
            ip_address=get_client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", ""),
            success=True
        )
        login(request, user)
        return Response({
            "message": "Login successful!",
            "user": UserDetailSerializer(user).data,
            "access": tokens["access"],
            "refresh": tokens["refresh"]
        })

    @action(detail=False, methods=["post"], url_path="logout", permission_classes=[IsAuthenticated])
    def logout_user(self, request):
        refresh_token = request.data.get("refresh")
        try:
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass
        logout(request)
        return Response({"message": "Logout successful!"})

    @action(detail=False, methods=["post"], url_path="password-reset-request", permission_classes=[AllowAny])
    def password_reset_request(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower()
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"detail": "If an account with that email exists, you will receive a password reset email."})
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        frontend_base = getattr(settings, "FRONTEND_BASE_URL", "")
        reset_url = f"{frontend_base.rstrip('/')}/reset-password-confirm/?uid={uid}&token={token}" if frontend_base else request.build_absolute_uri(f"/reset-password-confirm/?uid={uid}&token={token}")
        try:
            send_mail(
                "Reset your AutoMate password",
                f"Reset your password using this link:\n{reset_url}",
                getattr(settings, "DEFAULT_FROM_EMAIL", getattr(settings, "EMAIL_HOST_USER", None)),
                [user.email],
                fail_silently=False
            )
        except Exception:
            pass
        return Response({"detail": "If an account with that email exists, you will receive a password reset email."})

    @action(detail=False, methods=["post"], url_path="password-reset-confirm", permission_classes=[AllowAny])
    def password_reset_confirm(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uid_decoded = force_str(urlsafe_base64_decode(serializer.validated_data["uid"]))
        try:
            user = User.objects.get(pk=uid_decoded)
        except User.DoesNotExist:
            return Response({"detail": "Invalid UID."}, status=status.HTTP_400_BAD_REQUEST)
        if not default_token_generator.check_token(user, serializer.validated_data["token"]):
            return Response({"detail": "Invalid or expired token."}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(serializer.validated_data["new_password"])
        user.save()
        return Response({"detail": "Password has been reset."})


# -----------------------------
# USER PROFILE ENDPOINTS
# -----------------------------
class UserProfileViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = UserProfileSerializer

    def get_queryset(self):
        return UserProfile.objects.filter(user=self.request.user)

    @action(detail=False, methods=["get"], url_path="me")
    def my_profile(self, request):
        serializer = UserDetailSerializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=["patch"], url_path="update-basic-info")
    def update_basic_info(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Basic info updated successfully!", "user": UserDetailSerializer(request.user).data})

    @action(detail=False, methods=["patch"], url_path="update-profile")
    def update_profile(self, request):
        profile = request.user.profile
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        if profile.has_complete_license_info:
            request.user.profile_completed = True
            request.user.save(update_fields=["profile_completed"])
        return Response({"message": "Profile updated successfully!", "profile": serializer.data})

    @action(detail=False, methods=["post"], url_path="complete-driver-info")
    def complete_driver_info(self, request):
        profile = request.user.profile
        serializer = DriverInfoSerializer(profile, data=request.data)
        serializer.is_valid(raise_exception=True)
        updated_profile = serializer.save()
        
        # Manually ensure flags are set
        has_complete = all([
            updated_profile.drivers_license_number,
            updated_profile.drivers_license_state,
            updated_profile.date_of_birth,
        ])
        
        updated_profile.has_complete_license_info = has_complete
        updated_profile.save(update_fields=['has_complete_license_info'])
        
        # Update user's profile_completed flag
        if has_complete:
            request.user.profile_completed = True
            request.user.save(update_fields=['profile_completed'])
        
        # Refresh the user object to get updated data
        request.user.refresh_from_db()
        
        return Response({
            "message": "Driver information saved. Profile completion status updated.",
            "profile": UserProfileSerializer(updated_profile, context={'request': request}).data,
            "user": UserDetailSerializer(request.user, context={'request': request}).data
        })

    @action(detail=False, methods=["post"], url_path="upload-license")
    def upload_license(self, request):
        profile = request.user.profile
        if "drivers_license_front" in request.FILES:
            profile.drivers_license_front = request.FILES["drivers_license_front"]
        if "drivers_license_back" in request.FILES:
            profile.drivers_license_back = request.FILES["drivers_license_back"]
        profile.save()
        if profile.has_complete_license_info:
            request.user.profile_completed = True
            request.user.save(update_fields=["profile_completed"])
        return Response({"message": "License images uploaded successfully!", "profile": UserProfileSerializer(profile).data})

    @action(detail=False, methods=["post"], url_path="change-password")
    def change_password(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        tokens = get_tokens_for_user(request.user)
        return Response({"message": "Password changed successfully!", "access": tokens["access"], "refresh": tokens["refresh"]})

    @action(detail=False, methods=["get"], url_path="login-history")
    def login_history(self, request):
        history = LoginHistory.objects.filter(user=request.user)[:20]
        serializer = LoginHistorySerializer(history, many=True)
        return Response(serializer.data)


# -----------------------------
# SAVED PAYMENT METHODS
# -----------------------------
class SavedPaymentMethodViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SavedPaymentMethodSerializer

    def get_queryset(self):
        return SavedPaymentMethod.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        payment_method = serializer.save()
        return Response({"message": "Payment method added successfully!", "payment_method": serializer.data}, status=status.HTTP_201_CREATED)

    def update(self, request, pk=None, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Payment method updated successfully!", "payment_method": serializer.data})

    def destroy(self, request, pk=None, *args, **kwargs):
        instance = self.get_object()
        if instance.is_default:
            other = self.get_queryset().exclude(pk=instance.pk).first()
            if other:
                other.is_default = True
                other.save()
        instance.delete()
        return Response({"message": "Payment method deleted successfully!"}, status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'], url_path='set-default')
    def set_default(self, request, pk=None):
        payment_method = self.get_object()
        SavedPaymentMethod.objects.filter(user=request.user, is_default=True).exclude(pk=payment_method.pk).update(is_default=False)
        payment_method.is_default = True
        payment_method.save()
        return Response({"message": "Default payment method updated!", "payment_method": self.get_serializer(payment_method).data})

    @action(detail=False, methods=['get'], url_path='default')
    def get_default(self, request):
        payment_method = self.get_queryset().filter(is_default=True).first()
        if not payment_method:
            return Response({"message": "No default payment method set."}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(payment_method)
        return Response(serializer.data)