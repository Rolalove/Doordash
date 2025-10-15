import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.core.mail import send_mail
from django.conf import settings

try:
    send_mail(
        subject='Test Email from DoorDash Clone',
        message='Hello Success! This is a test email to verify SendGrid is working.',
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=['successadeyiwola@gmail.com'],
        fail_silently=False,
    )
    print("✅ Email sent successfully!")
except Exception as e:
    print(f"❌ Error: {e}")