"""Settings for the AAEMS CMS and form-intake API. Everything deployment-specific comes from the environment."""

from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

from .env import database_from_url, env_bool, env_list, env_str, load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

DEBUG = env_bool("DJANGO_DEBUG", False)

SECRET_KEY = env_str("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    if not DEBUG:
        raise ImproperlyConfigured("DJANGO_SECRET_KEY must be set when DJANGO_DEBUG is false.")
    SECRET_KEY = "dev-only-insecure-key-do-not-use-in-production"

ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,[::1]" if DEBUG else "")

INSTALLED_APPS = [
    "config.apps.AAEMSAdminConfig",  # Django's admin with the school's theme and dashboard
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "cms",
    "intake",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        # Project templates first, so they override the admin's own (templates/admin/).
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# --- Database: PostgreSQL via DATABASE_URL or POSTGRES_* (Docker), SQLite fallback for local dev and tests ---
_database_url = env_str("DATABASE_URL")
if _database_url:
    DATABASES = {"default": database_from_url(_database_url)}
elif env_str("POSTGRES_HOST"):
    # The same POSTGRES_* variables the postgres container reads (environments/*.env).
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": env_str("POSTGRES_DB"),
            "USER": env_str("POSTGRES_USER"),
            "PASSWORD": env_str("POSTGRES_PASSWORD"),
            "HOST": env_str("POSTGRES_HOST"),
            "PORT": env_str("POSTGRES_PORT", "5432"),
            "CONN_MAX_AGE": 60,
        }
    }
else:
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 10}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-in"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

# --- Files ---
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
# The admin theme: fonts, logos and stylesheet (static/aaems/admin/).
STATICFILES_DIRS = [BASE_DIR / "static"]
# Public uploads (facility, gallery and content images).
# An absolute URL (e.g. https://www.aaems.in/media/) makes API image links point at the public site even when
# the frontend reads the API over an internal address, as it does in Docker.
MEDIA_URL = env_str("DJANGO_MEDIA_URL", "media/")
MEDIA_ROOT = BASE_DIR / "media"
# Résumés. Deliberately outside MEDIA_ROOT and never mapped to a URL; staff download them through the admin.
PRIVATE_MEDIA_ROOT = BASE_DIR / "private"
# Where seed_content looks for the site photographs.
SEED_IMAGES_DIR = BASE_DIR.parent / "frontend" / "public" / "images"
# The website's photo library (frontend/src/data/images.json), which editors choose photographs from.
# The Django image gets a copy at the same relative path (docker/django/Dockerfile).
PHOTO_LIBRARY_FILE = env_str("PHOTO_LIBRARY_FILE", str(BASE_DIR.parent / "frontend" / "src" / "data" / "images.json"))
# The website's photographs themselves (frontend/public/images, mounted read-only into the Django container):
# read to make each page's sharing picture.
PHOTO_FILES_DIR = env_str("PHOTO_FILES_DIR", str(BASE_DIR.parent / "frontend" / "public" / "images"))

# --- The website (Next.js) ---
# Its public address, for "View on the website", previews and library thumbnails in the admin. Empty when the
# admin and the website share an address behind nginx (Docker); http://localhost:3000 for `npm run dev`.
FRONTEND_URL = env_str("FRONTEND_URL").rstrip("/")
# Where Django tells the website to refresh its cache after a publish, e.g. http://nextjs:3000/api/revalidate.
FRONTEND_REVALIDATE_URL = env_str("FRONTEND_REVALIDATE_URL")
# Shared with the website (its CMS_SHARED_SECRET): lets it read drafts for previews and lets Django refresh its
# cache. Without it, publishing still works and changes appear within a few minutes; previews are off.
CMS_SHARED_SECRET = env_str("CMS_SHARED_SECRET")

RESUME_MAX_BYTES = 5 * 1024 * 1024
# Request bodies without files (JSON/form posts) are capped well below the résumé limit.
DATA_UPLOAD_MAX_MEMORY_SIZE = 1024 * 1024

# --- CORS ---
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS", "http://localhost:3000")
CORS_URLS_REGEX = r"^/api/.*$"
CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS")

# --- Email ---
NOTIFY_EMAIL = env_str("NOTIFY_EMAIL", "info@aaems.in")
# Job applications go to the recruitment address, not the office (Launch Handbook A7)
CAREERS_EMAIL = env_str("CAREERS_EMAIL", "careers@aaems.in")
DEFAULT_FROM_EMAIL = env_str("DEFAULT_FROM_EMAIL", "AAEMS website <no-reply@aaems.in>")
SERVER_EMAIL = DEFAULT_FROM_EMAIL
EMAIL_HOST = env_str("EMAIL_HOST")
if EMAIL_HOST:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_PORT = int(env_str("EMAIL_PORT", "587"))
    EMAIL_HOST_USER = env_str("EMAIL_HOST_USER")
    EMAIL_HOST_PASSWORD = env_str("EMAIL_HOST_PASSWORD")
    EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", True)
    EMAIL_TIMEOUT = 10
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

# --- API ---
_num_proxies = env_str("NUM_PROXIES")
REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
        "rest_framework.parsers.FormParser",
        "rest_framework.parsers.MultiPartParser",
    ],
    # The API is public: reads are open, forms are write-only. No sessions, so no CSRF on the API.
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "UNAUTHENTICATED_USER": None,
    "DEFAULT_THROTTLE_RATES": {
        scope: env_str("FORM_THROTTLE_RATE", "10/hour")
        for scope in ("enquiries", "visit-requests", "contact-messages", "job-applications")
    },
    "NUM_PROXIES": int(_num_proxies) if _num_proxies else None,
}

# Throttle counters live in the default cache. The in-process cache is per worker, so with several gunicorn
# workers set REDIS_URL (Docker does) to share the counters.
_redis_url = env_str("REDIS_URL")
if _redis_url:
    CACHES = {"default": {"BACKEND": "django.core.cache.backends.redis.RedisCache", "LOCATION": _redis_url}}
else:
    CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}

# --- Security ---
X_FRAME_OPTIONS = "DENY"
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SAMESITE = "Lax"

if not DEBUG:
    SECURE_SSL_REDIRECT = env_bool("DJANGO_SECURE_SSL_REDIRECT", True)
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
    if env_bool("DJANGO_BEHIND_PROXY", False):
        # Only enable behind a proxy that always sets (and strips client-supplied) X-Forwarded-Proto.
        SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "INFO"},
}
