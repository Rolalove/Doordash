# apps/accounts/signals.py
import logging
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from .models import User, UserProfile

logger = logging.getLogger(__name__)


@receiver(pre_save, sender=User)
def normalize_user_fields(sender, instance: User, **kwargs):
    """
    Normalize username and email before saving to keep uniqueness consistent.
    """
    if instance.email:
        instance.email = instance.email.strip().lower()
    if instance.username:
        instance.username = instance.username.strip().lower()


@receiver(post_save, sender=User)
def ensure_profile_on_user_create(sender, instance: User, created: bool, **kwargs):
    """
    Create an empty UserProfile when a new User is created.
    """
    if created:
        UserProfile.objects.get_or_create(user=instance)


@receiver(pre_save, sender=UserProfile)
def update_profile_flags(sender, instance: UserProfile, **kwargs):
    """
    Update profile completion flags before saving UserProfile.
    This runs BEFORE the profile is saved, avoiding infinite loops.
    """
    # Check if profile has complete license info
    has_complete_info = all([
        instance.drivers_license_number,
        instance.drivers_license_state,
        instance.drivers_license_expiry,
        instance.drivers_license_front,
        instance.drivers_license_back,
    ])
    
    # Update the completion flags on the profile instance
    instance.has_complete_license_info = has_complete_info
    instance.is_license_valid = (
        has_complete_info and 
        instance.drivers_license_expiry and 
        instance.drivers_license_expiry >= timezone.now().date()
    )


@receiver(post_save, sender=UserProfile)
def sync_user_profile_completion(sender, instance: UserProfile, **kwargs):
    """
    After UserProfile is saved, update the User's profile_completed flag.
    Uses update() to avoid triggering signals and prevent infinite loops.
    """
    # Only update if the flag state has changed
    if instance.has_complete_license_info and not instance.user.profile_completed:
        User.objects.filter(pk=instance.user.pk).update(profile_completed=True)
    elif not instance.has_complete_license_info and instance.user.profile_completed:
        User.objects.filter(pk=instance.user.pk).update(profile_completed=False)


@receiver(post_save, sender=User)
def send_verification_email(sender, instance: User, created: bool, **kwargs):
    """
    Send email verification upon user creation.
    """
    if not created or instance.email_verified:
        return

    frontend_base = getattr(settings, "FRONTEND_BASE_URL", "")
    token = instance.email_verification_token
    verify_url = f"{frontend_base.rstrip('/')}/verify-email/?token={token}" if frontend_base else f"/verify-email/?token={token}"

    subject = "Verify your AutoMate email"
    message = (
        f"Welcome {instance.get_full_name() or instance.username},\n\n"
        f"Please verify your email by visiting the link below:\n\n{verify_url}\n\n"
        "If you did not sign up for AutoMate, you can ignore this message."
    )
    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", None) or getattr(settings, "EMAIL_HOST_USER", None)

    try:
        send_mail(subject, message, from_email, [instance.email], fail_silently=False)
    except Exception as e:
        logger.error(
            f"Failed to send verification email to {instance.email}: {str(e)}",
            exc_info=True,
            extra={
                'user_id': instance.id,
                'username': instance.username,
                'email': instance.email
            }
        )