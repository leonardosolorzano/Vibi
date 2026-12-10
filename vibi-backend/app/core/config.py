import os

from dotenv import load_dotenv

load_dotenv()

DEFAULT_FRONTEND_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000"
DEVELOPMENT_JWT_SECRET = "local-development-secret-change-me"
PRODUCTION_ENVIRONMENTS = {"production", "prod"}

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").strip().lower()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://vibi:vibi@localhost:5432/vibi",
)

_jwt_secret = os.getenv("JWT_SECRET_KEY", "").strip()
if ENVIRONMENT in PRODUCTION_ENVIRONMENTS:
    if not _jwt_secret or _jwt_secret == DEVELOPMENT_JWT_SECRET:
        raise RuntimeError(
            "JWT_SECRET_KEY must be set to a strong value when ENVIRONMENT=production."
        )
    if len(_jwt_secret) < 32:
        raise RuntimeError(
            "JWT_SECRET_KEY must be at least 32 characters when ENVIRONMENT=production."
        )
elif not _jwt_secret:
    _jwt_secret = DEVELOPMENT_JWT_SECRET
JWT_SECRET_KEY = _jwt_secret

ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))

AUTH_RATE_LIMIT_WINDOW_SECONDS = max(1, int(os.getenv("AUTH_RATE_LIMIT_WINDOW_SECONDS", "60")))
AUTH_LOGIN_RATE_LIMIT = max(1, int(os.getenv("AUTH_LOGIN_RATE_LIMIT", "10")))
AUTH_REGISTER_RATE_LIMIT = max(1, int(os.getenv("AUTH_REGISTER_RATE_LIMIT", "5")))
AUTH_GUEST_RATE_LIMIT = max(1, int(os.getenv("AUTH_GUEST_RATE_LIMIT", "30")))

FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", DEFAULT_FRONTEND_ORIGINS).split(",")
    if origin.strip()
]
