from pydantic_settings import BaseSettings, SettingsConfigDict

_base_config = SettingsConfigDict(
    env_file="./.env", env_ignore_empty=True, extra="ignore"
)


class DatabaseSettings(BaseSettings):
    DATABASE_USER: str
    DATABASE_PASSWORD: str
    DATABASE_HOST: str
    DATABASE_PORT: int
    DATABASE_NAME: str

    model_config = _base_config

    @property
    def DATABASE_URL(self):
        return f"postgresql+asyncpg://{self.DATABASE_USER}:{self.DATABASE_PASSWORD}@{self.DATABASE_HOST}:{self.DATABASE_PORT}/{self.DATABASE_NAME}"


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

    model_config = _base_config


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
