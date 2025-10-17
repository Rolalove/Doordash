"""
Notification service for sending reservation-related emails.
"""
from typing import Optional
from threading import Thread
import logging
import socket
from smtplib import SMTPException

from django.core.mail import send_mail
from django.conf import settings
from apps.reservations.models import Reservation

logger = logging.getLogger(__name__)


class ReservationNotificationService:
    """Service for handling reservation notifications via email."""

    @staticmethod
    def _send_email(
        subject: str,
        html_content: str,
        recipient_email: str,
        reservation: Reservation = None,
        email_type: str = "general",
    ) -> bool:
        """
        Internal method to send HTML emails with proper error handling and logging.

        This implementation sends email in a background thread (fire-and-forget)
        so that slow/misconfigured SMTP endpoints don't block or kill the web worker.

        Args:
            subject: Email subject
            html_content: HTML body content
            recipient_email: Recipient's email address
            reservation: The reservation instance (for logging)
            email_type: Type of email being sent

        Returns:
            True if email task was queued (always True for background send).
        """
        from apps.reservations.models import EmailLog

        def _send():
            try:
                send_mail(
                    subject=subject,
                    message="",  # Plain text fallback
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[recipient_email],
                    html_message=html_content,
                    fail_silently=False,
                )
                logger.info("✅ Email sent successfully to %s: %s", recipient_email, subject)
                # Log successful email
                if reservation:
                    try:
                        EmailLog.objects.create(
                            reservation=reservation, email_type=email_type, success=True
                        )
                    except Exception as db_e:
                        logger.exception(
                            "Failed to log successful email for reservation %s: %s",
                            getattr(reservation, "id", "<unknown>"),
                            db_e,
                        )

            except (SMTPException, socket.timeout, OSError, ConnectionError) as e:
                error_msg = str(e)
                logger.exception("❌ Failed to send email to %s: %s", recipient_email, error_msg)
                # Log failed email
                if reservation:
                    try:
                        EmailLog.objects.create(
                            reservation=reservation,
                            email_type=email_type,
                            success=False,
                            error_message=error_msg[:500],  # Limit error message length
                        )
                    except Exception as db_e:
                        logger.exception(
                            "Failed to log failed email for reservation %s: %s",
                            getattr(reservation, "id", "<unknown>"),
                            db_e,
                        )
            except Exception as e:
                error_msg = str(e)
                logger.exception("❌ Unexpected error sending email to %s: %s", recipient_email, error_msg)
                if reservation:
                    try:
                        EmailLog.objects.create(
                            reservation=reservation,
                            email_type=email_type,
                            success=False,
                            error_message=error_msg[:500],  # Limit error message length
                        )
                    except Exception as db_e:
                        logger.exception(
                            "Failed to log unexpected email error for reservation %s: %s",
                            getattr(reservation, "id", "<unknown>"),
                            db_e,
                        )

        # Start background thread and return immediately so the web worker isn't blocked.
        try:
            t = Thread(target=_send, daemon=True)
            t.start()
            logger.info("📧 Email queued for %s: %s", recipient_email, subject)
            return True
        except Exception as e:
            # If thread creation fails (unlikely), log error and return False
            # Don't fall back to synchronous - this could still cause timeout
            logger.exception("❌ Failed to queue email thread: %s", e)
            
            # Still try to log the failure
            if reservation:
                try:
                    EmailLog.objects.create(
                        reservation=reservation,
                        email_type=email_type,
                        success=False,
                        error_message=f"Failed to queue email: {str(e)[:500]}",
                    )
                except Exception as db_e:
                    logger.exception("Failed to log thread creation failure: %s", db_e)
            
            return False

    @staticmethod
    def send_guest_reservation_created(reservation: Reservation) -> bool:
        """
        Send confirmation email when guest creates a soft reservation.

        Args:
            reservation: The reservation instance

        Returns:
            True if email task queued successfully
        """
        if not reservation.guest_email:
            logger.warning("No guest email for reservation %s", reservation.id)
            return False

        subject = f"🎉 Reservation Request Received - {reservation.car.make} {reservation.car.model}"

        # Format pickup time safely
        pickup_time_str = reservation.pickup_time if reservation.pickup_time else "TBD"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .card {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
                .badge {{ display: inline-block; padding: 5px 15px; background: #fbbf24; color: #000; border-radius: 20px; font-weight: bold; font-size: 12px; }}
                .info-row {{ padding: 10px 0; border-bottom: 1px solid #eee; }}
                .info-label {{ font-weight: bold; color: #667eea; }}
                .warning {{ background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }}
                .button {{ display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="margin: 0; font-size: 28px;">🚗 Reservation Request Received</h1>
                    <p style="margin: 10px 0 0 0; opacity: 0.9;">Thank you for choosing us!</p>
                </div>

                <div class="content">
                    <p>Dear <strong>{reservation.guest_name}</strong>,</p>

                    <p>We've received your reservation request. Here are your details:</p>

                    <div class="card">
                        <h2 style="margin-top: 0; color: #667eea;">🚙 Vehicle Details</h2>
                        <p style="font-size: 18px; margin: 10px 0;"><strong>{reservation.car.year} {reservation.car.make} {reservation.car.model}</strong></p>
                        <p style="margin: 5px 0;">{reservation.start_date.strftime('%b %d')}-{reservation.end_date.strftime('%d, %Y')} | {pickup_time_str} pickup</p>
                        <p style="margin: 5px 0;"><span class="badge">SOFT RESERVATION</span></p>
                    </div>

                    <div class="card">
                        <h3 style="margin-top: 0;">📋 Reservation Summary</h3>
                        <div class="info-row">
                            <span class="info-label">Reservation ID:</span> #{reservation.id}
                        </div>
                        <div class="info-row">
                            <span class="info-label">Pick-up Date:</span> {reservation.start_date.strftime('%B %d, %Y')}
                        </div>
                        <div class="info-row">
                            <span class="info-label">Return Date:</span> {reservation.end_date.strftime('%B %d, %Y')}
                        </div>
                        <div class="info-row">
                            <span class="info-label">Duration:</span> {(reservation.end_date - reservation.start_date).days} days
                        </div>
                        <div class="info-row">
                            <span class="info-label">Daily Rate:</span> ${reservation.price_per_day}
                        </div>
                        <div class="info-row" style="border-bottom: none;">
                            <span class="info-label">Status:</span> <strong style="color: #fbbf24;">Pending Confirmation</strong>
                        </div>
                    </div>

                    <div class="warning">
                        <strong>⚠️ Important Notice:</strong><br>
                        This is a <strong>SOFT RESERVATION</strong>. Your booking is currently on hold, but it can be overridden by a firm booking. We'll notify you immediately if this happens.
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <p><strong>Want to secure your reservation?</strong></p>
                        <p>Create an account to convert this to a firm booking!</p>
                    </div>

                    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

                    <p style="font-size: 14px; color: #666;">
                        Questions? Contact us at <a href="mailto:{settings.DEFAULT_FROM_EMAIL}">{settings.DEFAULT_FROM_EMAIL}</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        """

        return ReservationNotificationService._send_email(
            subject=subject, 
            html_content=html_content, 
            recipient_email=reservation.guest_email, 
            reservation=reservation, 
            email_type="guest_reservation_created"
        )

    @staticmethod
    def send_reservation_expiring_soon(reservation: Reservation, hours_left: int) -> bool:
        """
        Send notification when soft reservation is about to expire.

        Args:
            reservation: The reservation instance
            hours_left: Hours until expiration

        Returns:
            True if email task queued successfully
        """
        if not reservation.guest_email:
            logger.warning("No guest email for reservation %s", reservation.id)
            return False

        subject = f"⏰ Your Reservation Expires in {hours_left} Hours!"

        # Format pickup time safely
        pickup_time_str = reservation.pickup_time if reservation.pickup_time else "TBD"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .urgent {{ background: #fee2e2; border: 2px solid #ef4444; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }}
                .countdown {{ font-size: 48px; font-weight: bold; color: #ef4444; margin: 10px 0; }}
                .button {{ display: inline-block; padding: 15px 40px; background: #ef4444; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }}
                .card {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="margin: 0; font-size: 28px;">⏰ Reservation Expiring Soon!</h1>
                </div>

                <div class="content">
                    <p>Dear <strong>{reservation.guest_name}</strong>,</p>

                    <div class="urgent">
                        <p style="margin: 0 0 10px 0; font-size: 18px;"><strong>⚠️ Time is running out!</strong></p>
                        <div class="countdown">{hours_left}</div>
                        <p style="margin: 0;">Hours until your soft reservation expires</p>
                    </div>

                    <div class="card">
                        <h3 style="margin-top: 0; color: #ef4444;">Your Reservation Details</h3>
                        <p><strong>Vehicle:</strong> {reservation.car.year} {reservation.car.make} {reservation.car.model}</p>
                        <p><strong>Dates:</strong> {reservation.start_date.strftime('%B %d')} - {reservation.end_date.strftime('%B %d, %Y')}</p>
                        <p><strong>Pickup Time:</strong> {pickup_time_str}</p>
                        <p><strong>Reservation ID:</strong> #{reservation.id}</p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <p style="font-size: 18px;"><strong>Don't lose your reservation!</strong></p>
                        <p>Create an account now to convert your soft reservation to a firm booking.</p>
                    </div>

                    <p style="font-size: 14px; color: #666; margin-top: 30px;">
                        Need help? Contact us at <a href="mailto:{settings.DEFAULT_FROM_EMAIL}">{settings.DEFAULT_FROM_EMAIL}</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        """

        return ReservationNotificationService._send_email(
            subject=subject, 
            html_content=html_content, 
            recipient_email=reservation.guest_email, 
            reservation=reservation, 
            email_type="reservation_expiring_soon"
        )

    @staticmethod
    def send_guest_reservation_overridden(soft_reservation: Reservation, firm_reservation: Reservation) -> bool:
        """
        Send notification when guest's soft reservation is overridden by firm booking.

        Args:
            soft_reservation: The overridden soft reservation
            firm_reservation: The firm reservation that overrode it

        Returns:
            True if email task queued successfully
        """
        if not soft_reservation.guest_email:
            logger.warning("No guest email for reservation %s", soft_reservation.id)
            return False

        subject = f"❌ Reservation Update - {soft_reservation.car.make} {soft_reservation.car.model}"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .notice {{ background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; }}
                .card {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
                .status-cancelled {{ color: #ef4444; font-weight: bold; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="margin: 0; font-size: 28px;">📋 Reservation Status Update</h1>
                </div>

                <div class="content">
                    <p>Dear <strong>{soft_reservation.guest_name}</strong>,</p>

                    <div class="notice">
                        <p style="margin: 0 0 10px 0;"><strong>⚠️ Important Notice</strong></p>
                        <p style="margin: 0;">Your soft reservation has been overridden by a firm booking.</p>
                    </div>

                    <div class="card">
                        <h3 style="margin-top: 0;">Your Original Reservation</h3>
                        <p><strong>Vehicle:</strong> {soft_reservation.car.year} {soft_reservation.car.make} {soft_reservation.car.model}</p>
                        <p><strong>Dates:</strong> {soft_reservation.start_date.strftime('%B %d')} - {soft_reservation.end_date.strftime('%B %d, %Y')}</p>
                        <p><strong>Reservation ID:</strong> #{soft_reservation.id}</p>
                        <p><strong>Status:</strong> <span class="status-cancelled">OVERRIDDEN</span></p>
                    </div>

                    <p>As explained in our reservation policy, soft reservations can be overridden by firm bookings from registered users. We apologize for any inconvenience this may cause.</p>

                    <div style="background: #e0f2fe; border-left: 4px solid #0ea5e9; padding: 20px; margin: 20px 0; border-radius: 4px;">
                        <p style="margin: 0 0 10px 0;"><strong>💡 Want to prevent this in the future?</strong></p>
                        <p style="margin: 0;">Create an account to make firm bookings that cannot be overridden!</p>
                    </div>

                    <div style="margin-top: 30px;">
                        <h3>What You Can Do:</h3>
                        <ul style="margin: 10px 0;">
                            <li>Browse our available vehicles for alternative options</li>
                            <li>Try different dates for the same vehicle</li>
                            <li>Contact us for personalized assistance</li>
                        </ul>
                    </div>

                    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

                    <p style="font-size: 14px; color: #666;">
                        We value your business. Contact us at <a href="mailto:{settings.DEFAULT_FROM_EMAIL}">{settings.DEFAULT_FROM_EMAIL}</a> if you need assistance.
                    </p>
                </div>
            </div>
        </body>
        </html>
        """

        return ReservationNotificationService._send_email(
            subject=subject,
            html_content=html_content,
            recipient_email=soft_reservation.guest_email,
            reservation=soft_reservation,
            email_type="guest_reservation_overridden",
        )

    @staticmethod
    def send_soft_to_firm_conversion(reservation: Reservation) -> bool:
        """
        Send congratulations email when guest converts soft reservation to firm.

        Args:
            reservation: The converted reservation

        Returns:
            True if email task queued successfully
        """
        if not reservation.user or not reservation.user.email:
            logger.warning("No user email for reservation %s", reservation.id)
            return False

        subject = f"🎉 Reservation Confirmed - {reservation.car.make} {reservation.car.model}"

        # Format pickup time safely
        pickup_time_str = reservation.pickup_time if reservation.pickup_time else "TBD"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .card {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
                .success {{ background: #d1fae5; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; }}
                .badge {{ display: inline-block; padding: 5px 15px; background: #10b981; color: white; border-radius: 20px; font-weight: bold; font-size: 12px; }}
                .info-row {{ padding: 10px 0; border-bottom: 1px solid #eee; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 style="margin: 0; font-size: 32px;">🎉 Congratulations!</h1>
                    <p style="margin: 10px 0 0 0; font-size: 18px;">Your Reservation is Now Confirmed</p>
                </div>

                <div class="content">
                    <p>Dear <strong>{reservation.user.get_full_name() or reservation.user.username}</strong>,</p>

                    <div class="success">
                        <p style="margin: 0;"><strong>✅ Success!</strong> Your soft reservation has been upgraded to a <strong>FIRM BOOKING</strong>.</p>
                    </div>

                    <p>Your reservation is now protected and cannot be overridden. Thank you for creating an account!</p>

                    <div class="card">
                        <h2 style="margin-top: 0; color: #10b981;">🚙 Your Confirmed Booking</h2>
                        <p style="font-size: 18px; margin: 10px 0;"><strong>{reservation.car.year} {reservation.car.make} {reservation.car.model}</strong></p>
                        <p style="margin: 5px 0;">{reservation.start_date.strftime('%b %d')}-{reservation.end_date.strftime('%d, %Y')} | {pickup_time_str} pickup</p>
                        <p style="margin: 5px 0;"><span class="badge">FIRM BOOKING</span></p>
                    </div>

                    <div class="card">
                        <h3 style="margin-top: 0;">📋 Booking Details</h3>
                        <div class="info-row">
                            <strong>Reservation ID:</strong> #{reservation.id}
                        </div>
                        <div class="info-row">
                            <strong>Pick-up:</strong> {reservation.start_date.strftime('%B %d, %Y')}
                        </div>
                        <div class="info-row">
                            <strong>Return:</strong> {reservation.end_date.strftime('%B %d, %Y')}
                        </div>
                        <div class="info-row">
                            <strong>Duration:</strong> {(reservation.end_date - reservation.start_date).days} days
                        </div>
                        <div class="info-row">
                            <strong>Daily Rate:</strong> ${reservation.price_per_day}
                        </div>
                        <div class="info-row" style="border-bottom: none;">
                            <strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">CONFIRMED</span>
                        </div>
                    </div>

                    <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">📝 Next Steps:</h3>
                        <ul style="margin: 10px 0;">
                            <li>Check your dashboard for booking details</li>
                            <li>Arrive 15 minutes before pickup time</li>
                            <li>Bring a valid driver's license</li>
                            <li>We'll send you a reminder before your trip</li>
                        </ul>
                    </div>

                    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

                    <p style="font-size: 14px; color: #666;">
                        Questions? We're here to help! Contact us at <a href="mailto:{settings.DEFAULT_FROM_EMAIL}">{settings.DEFAULT_FROM_EMAIL}</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        """

        return ReservationNotificationService._send_email(
            subject=subject, 
            html_content=html_content, 
            recipient_email=reservation.user.email, 
            reservation=reservation, 
            email_type="soft_to_firm_conversion"
        )