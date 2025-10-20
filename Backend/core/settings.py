"""
Django settings for core project.
"""

from pathlib import Path
from datetime import timedelta
import dj_database_url
import os

# Load .env after BASE_DIR is known
BASE_DIR = Path(__file__).resolve().parent.parent

# dotenv (load .env from project root)
from dotenv import load_dotenv
load_dotenv(BASE_DIR / ".env")

# Cloudinary imports (we will configure later)
import cloudinary

AUTH_USER_MODEL = "accounts.User"

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.getenv("SECRET_KEY", "django-insecure-REPLACE_ME_FOR_DEV")

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.getenv("DEBUG", "True") == "True"

ALLOWED_HOSTS = ["*"]

# Application definition
INSTALLED_APPS = [
    "unfold",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "django_filters",
    "corsheaders",
    "drf_spectacular",
    "apps.cars",
    "apps.reservations",
    "apps.accounts.apps.AccountsConfig",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "cloudinary",
    "cloudinary_storage",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
# CORS Configuration
if DEBUG:
    # Allow all origins in development
    CORS_ALLOW_ALL_ORIGINS = True
else:
    # In production, specify your frontend domain
    CORS_ALLOWED_ORIGINS = [
    "https://doordash-nine.vercel.app",  # No trailing slash
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

CORS_ALLOW_CREDENTIALS = True

CORS_ALLOW_METHODS = [
    'DELETE',
    'GET',
    'OPTIONS',
    'PATCH',
    'POST',
    'PUT',
]

CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]


ROOT_URLCONF = "core.urls"

# REST Framework Configuration
REST_FRAMEWORK = {
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 8,
    "PAGE_SIZE_QUERY_PARAM": None,
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
}

# Cloudinary storage (DEFAULT_FILE_STORAGE uses cloudinary_storage)
# Values are read from environment (.env) so no secrets are kept in source.
CLOUDINARY_STORAGE = {
    "CLOUD_NAME": os.getenv("CLOUDINARY_CLOUD_NAME"),
    "API_KEY": os.getenv("CLOUDINARY_API_KEY"),
    "API_SECRET": os.getenv("CLOUDINARY_API_SECRET"),
}
DEFAULT_FILE_STORAGE = "cloudinary_storage.storage.MediaCloudinaryStorage"

# Initialize cloudinary client for every Django process.
# This strips accidental angle-brackets and prefers the single CLOUDINARY_URL if present.
def _strip_angle(s: str | None) -> str | None:
    if not s:
        return None
    return s.strip().lstrip("<").rstrip(">")

CLOUDINARY_URL_ENV = _strip_angle(os.getenv("CLOUDINARY_URL"))
CLOUD_NAME = _strip_angle(os.getenv("CLOUDINARY_CLOUD_NAME") or CLOUDINARY_STORAGE.get("CLOUD_NAME"))
API_KEY = _strip_angle(os.getenv("CLOUDINARY_API_KEY") or CLOUDINARY_STORAGE.get("API_KEY"))
API_SECRET = _strip_angle(os.getenv("CLOUDINARY_API_SECRET") or CLOUDINARY_STORAGE.get("API_SECRET"))

# If CLOUDINARY_URL is provided, prefer it (cloudinary lib will parse it),
# otherwise configure explicitly from CLOUD_NAME/API_KEY/API_SECRET.
if CLOUDINARY_URL_ENV:
    os.environ["CLOUDINARY_URL"] = CLOUDINARY_URL_ENV

if (CLOUD_NAME and API_KEY and API_SECRET) or os.getenv("CLOUDINARY_URL"):
    # cloudinary will read CLOUDINARY_URL or explicit config below
    if not os.getenv("CLOUDINARY_URL"):
        cloudinary.config(cloud_name=CLOUD_NAME, api_key=API_KEY, api_secret=API_SECRET, secure=True)
    else:
        # If CLOUDINARY_URL exists, cloudinary lib auto-reads it; ensure secure urls:
        cloudinary.config(secure=True)
else:
    # In development it's helpful to fail fast, but in production you may want a log.
    if DEBUG:
        missing = []
        if not CLOUD_NAME:
            missing.append("CLOUDINARY_CLOUD_NAME")
        if not API_KEY and not os.getenv("CLOUDINARY_URL"):
            missing.append("CLOUDINARY_API_KEY")
        if not API_SECRET and not os.getenv("CLOUDINARY_URL"):
            missing.append("CLOUDINARY_API_SECRET")
        raise RuntimeError(
            "Cloudinary is not configured. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET in your .env"
            + (f" (missing: {', '.join(missing)})" if missing else "")
        )

# Spectacular (API Documentation) Settings
SPECTACULAR_SETTINGS = {
    "TITLE": "AutoMate Car Rental API",
    "DESCRIPTION": "Complete API documentation for AutoMate - A modern car rental platform",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
    "SCHEMA_PATH_PREFIX": r"/api",
    "SECURITY": [{"BearerAuth": []}],
    "SECURITY_DEFINITIONS": {
        "BearerAuth": {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}
    },
    "CONTACT": {"name": "AutoMate API Support", "email": "automate128@gmail.com"},
    "TAGS": [
        {"name": "Authentication", "description": "User registration, login, and token management"},
        {"name": "Cars", "description": "Car listings and management"},
        {"name": "Reservations", "description": "Booking and reservation management"},
        {"name": "Profile", "description": "User profile and settings"},
        {"name": "Payments", "description": "Payment methods management"},
    ],
}

# JWT Configuration
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=1),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

# Unfold Admin Configuration
UNFOLD = {
    "SITE_TITLE": "Automate Rentals",
    "SITE_HEADER": "Automate Rentals Administration",
    "SITE_URL": "/",
}


# Templates
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ]
        },
    }
]

WSGI_APPLICATION = "core.wsgi.application"

# Database
DATABASES = {
    'default': dj_database_url.config(
        default=os.environ.get('DATABASE_URL'),
        conn_max_age=600,
        conn_health_checks=True,
    )
}

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# Internationalization
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"

# Media files (local fallbacks are ignored because DEFAULT_FILE_STORAGE uses Cloudinary)
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# Email Configuration (Gmail)
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"
EMAIL_USE_TLS = True
EMAIL_PORT = 587
EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER", "automate373@gmail.com")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD")
DEFAULT_FROM_EMAIL = f"AutoMate <{os.getenv('EMAIL_HOST_USER', 'automate373@gmail.com')}>"
# Default primary key field type
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
