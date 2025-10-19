# apps/accounts/signals.py
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.conf import settings
from django.core.mail import send_mail

from .models import User, UserProfile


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
    # Auto-create profile if it doesn't exist
    UserProfile.objects.get_or_create(user=instance)


@receiver(post_save, sender=UserProfile)
def sync_profile_completion(sender, instance: UserProfile, **kwargs):
    """
    When the UserProfile is saved, attempt to mark the User's profile_completed flag.
    """
    try:
        instance.mark_profile_completed()
    except Exception:
        # Avoid breaking save flows; replace with logging in production
        pass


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
    except Exception:
        # In production, replace with proper logging
        pass
