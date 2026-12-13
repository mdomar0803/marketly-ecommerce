from typing import Literal
from urllib.parse import urlsplit

from pydantic_settings import BaseSettings, SettingsConfigDict

_base_config = SettingsConfigDict(
    env_file="./.env", env_ignore_empty=True, extra="ignore"
)


class DatabaseSettings(BaseSettings):
    # Individual connection fields. The defaults match `.env.example`, so a
    # partially copied `.env` still validates instead of dying at import time.
    DATABASE_USER: str = "postgres"
    DATABASE_PASSWORD: str = "postgres"
    DATABASE_HOST: str = "localhost"
    DATABASE_PORT: int = 5432
    DATABASE_NAME: str = "marketly"

    # Optional one-line connection string (Render, Neon, Supabase, ...). When
    # present it wins over the fields above, so a hosted database can be wired
    # in by pasting exactly the URL the provider shows — no splitting it into
    # host/port/user/password by hand.
    DATABASE_URL: str | None = None

    model_config = _base_config

    @property
    def sqlalchemy_url(self) -> str:
        if not self.DATABASE_URL:
            return (
                f"postgresql+asyncpg://{self.DATABASE_USER}:{self.DATABASE_PASSWORD}"
                f"@{self.DATABASE_HOST}:{self.DATABASE_PORT}/{self.DATABASE_NAME}"
            )

        parts = urlsplit(self.DATABASE_URL.strip())
        if parts.scheme not in ("postgres", "postgresql", "postgresql+asyncpg"):
            raise ValueError(
                "DATABASE_URL must be a PostgreSQL connection string, "
                f"got scheme '{parts.scheme}'"
            )

        # asyncpg needs the +asyncpg driver. Query options are dropped because
        # they are libpq syntax (`?sslmode=require`) and asyncpg rejects unknown
        # connect arguments; it negotiates TLS on its own (`ssl='prefer'`).
        return f"postgresql+asyncpg://{parts.netloc}{parts.path}"


class SecuritySettings(BaseSettings):
    JWT_SECRET: str
    JWT_ALGORITHM: str
    JWT_ACCESS_TOKEN_TIME_MIN: int
    JWT_REFRESH_TOKEN_TIME_DAY: int

    EMAIL_VERIFICATION_TOKEN_TIME_HOUR: int
    EMAIL_PASSWORD_RESET_TOKEN_HOUR: int

    # Secure cookies require HTTPS. Local development runs on plain HTTP, so a
    # `.env` value of `False` keeps the auth cookies working there. Default to
    # the safe production value.
    COOKIE_SECURE: bool = True

    # When the storefront and the API live on different sites (e.g. a Vercel
    # frontend calling an API on another domain), browsers drop `SameSite=Lax`
    # auth cookies, so sign-in silently fails. `none` fixes that but is only
    # honoured together with `Secure`, and it makes the API trust cross-site
    # requests (CSRF), so prefer hosting both on the same site when possible.
    # `auto` resolves to `none` for secure cookies and `lax` otherwise.
    COOKIE_SAMESITE: Literal["auto", "lax", "strict", "none"] = "auto"

    model_config = _base_config

    @property
    def cookie_samesite(self) -> Literal["lax", "strict", "none"]:
        if self.COOKIE_SAMESITE == "auto":
            return "none" if self.COOKIE_SECURE else "lax"

        # Browsers reject `SameSite=None` unless the cookie is also `Secure`,
        # so fall back to `lax` on plain-HTTP local runs instead of losing the
        # cookie entirely.
        if self.COOKIE_SAMESITE == "none" and not self.COOKIE_SECURE:
            return "lax"

        return self.COOKIE_SAMESITE


class AppSettings(BaseSettings):
    # Origin of the storefront, used to build links that land in the browser
    # (email verification and password reset).
    FRONTEND_BASE_URL: str = "http://localhost:3000"

    # Comma-separated list of browser origins allowed by CORS. Credentialed
    # requests (cookies) require explicit origins — never a wildcard.
    # Local development plus the deployed Vercel storefront.
    CORS_ORIGINS: str = (
        "http://localhost:3000,"
        "https://marketly-ecommarce.vercel.app"
    )

    # Simple per-client rate limiting. Disable it or raise the cap for load
    # testing; lower it behind a reverse proxy that already throttles.
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_PER_MINUTE: int = 300

    # Deployed databases only change when the migrations run, and a deploy that
    # ships a model change without applying it fails at query time with errors
    # like "column cart_items.created_at does not exist". Upgrade to head on
    # boot so production can never lag behind the models. Turn off if a
    # release process runs `alembic upgrade head` itself.
    RUN_MIGRATIONS_ON_STARTUP: bool = True

    model_config = _base_config

    @property
    def cors_origins_list(self) -> list[str]:
        # Browsers send the `Origin` header without a trailing slash, so strip
        # any trailing "/" from configured values (e.g. a URL pasted straight
        # from the address bar) or the origin will never match.
        origins: list[str] = []
        for origin in self.CORS_ORIGINS.split(","):
            normalized = origin.strip().rstrip("/")
            if normalized and normalized not in origins:
                origins.append(normalized)
        return origins


db_settings = DatabaseSettings()
security_settings = SecuritySettings()
app_settings = AppSettings()
