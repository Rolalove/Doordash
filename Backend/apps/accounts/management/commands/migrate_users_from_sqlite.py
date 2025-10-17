# apps/accounts/management/commands/migrate_users_from_sqlite.py
import os
import sqlite3
from django.core.management.base import BaseCommand
from django.db import transaction, IntegrityError
from django.conf import settings
from django.utils import timezone

# import your custom User and UserProfile
from apps.accounts.models import User, UserProfile

DEFAULT_OLD_DB_PATH = os.environ.get("OLD_SQLITE_PATH", "old_db.sqlite3")


class Command(BaseCommand):
    help = "Copy users from an old SQLite auth_user table into the new custom User model."

    def add_arguments(self, parser):
        parser.add_argument(
            "--old-db",
            dest="old_db",
            default=DEFAULT_OLD_DB_PATH,
            help=f"Path to old sqlite DB file (default: {DEFAULT_OLD_DB_PATH})"
        )
        parser.add_argument(
            "--preserve-ids",
            action="store_true",
            help="Attempt to preserve old user IDs when creating new users (recommended)."
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Dry run: show what would be imported, but don't write to DB."
        )

    def handle(self, *args, **options):
        old_db_path = options["old_db"]
        preserve_ids = options["preserve_ids"]
        dry_run = options["dry_run"]

        if not os.path.exists(old_db_path):
            self.stderr.write(self.style.ERROR(f"Old DB file not found: {old_db_path}"))
            return

        conn = sqlite3.connect(old_db_path)
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()

        # Check table exists
        cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='auth_user'")
        if not cur.fetchone():
            self.stderr.write(self.style.ERROR("No auth_user table found in old DB."))
            return

        cur.execute("""
            SELECT
                id, username, first_name, last_name, email, password,
                is_staff, is_superuser, is_active, last_login, date_joined
            FROM auth_user
        """)
        rows = cur.fetchall()
        total = len(rows)
        self.stdout.write(self.style.NOTICE(f"Found {total} users to import."))

        imported = 0
        skipped = 0
        errors = 0

        for row in rows:
            old_id = row["id"]
            username = row["username"] or ""
            email = (row["email"] or "").lower().strip()
            first_name = row["first_name"] or ""
            last_name = row["last_name"] or ""
            password_hash = row["password"] or ""
            is_staff = bool(row["is_staff"])
            is_superuser = bool(row["is_superuser"])
            is_active = bool(row["is_active"])
            last_login = row["last_login"]
            date_joined = row["date_joined"]

            # Basic normalization
            username = username.strip().lower() if username else f"user_{old_id}"
            email = email if email else f"user{old_id}@migrated.local"

            # Skip existing user in target DB (avoid duplicate)
            qs = User.objects.filter(email=email)
            if qs.exists():
                self.stdout.write(self.style.WARNING(f"Skipping existing user with email {email}"))
                skipped += 1
                continue

            # Build the create kwargs
            create_kwargs = {
                "username": username,
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
                "is_staff": is_staff,
                "is_superuser": is_superuser,
                "is_active": is_active,
                # We will set password field directly to preserve hash:
                "password": password_hash,
            }

            # Optionally preserve id (works in SQLite)
            if preserve_ids:
                create_kwargs["id"] = old_id

            # Convert date strings to python datetimes if present (SQLite may store ISO strings)
            try:
                if isinstance(last_login, str) and last_login:
                    # try sqlite isoformat parse
                    # fallback: leave as-is (Django will handle None)
                    pass
                if isinstance(date_joined, str) and date_joined:
                    pass
            except Exception:
                pass

            try:
                if dry_run:
                    self.stdout.write(self.style.NOTICE(f"[DRY] Would create user: {email} (id={old_id})"))
                else:
                    with transaction.atomic():
                        user = User.objects.create(**create_kwargs)
                        # ensure a profile exists
                        UserProfile.objects.get_or_create(user=user)
                        imported += 1
                        self.stdout.write(self.style.SUCCESS(f"Imported user {email} (id={user.id})"))
            except IntegrityError as exc:
                errors += 1
                self.stderr.write(self.style.ERROR(f"IntegrityError importing {email}: {exc}"))
            except Exception as exc:
                errors += 1
                self.stderr.write(self.style.ERROR(f"Error importing {email}: {exc}"))

        conn.close()

        self.stdout.write(self.style.SUCCESS(f"Import complete. imported={imported}, skipped={skipped}, errors={errors}"))
