import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import master_router
from app.config import app_settings, security_settings
from app.database.migrations import run_migrations
from app.middleware import (
    RateLimitMiddleware,
    RequestLoggingMiddleware,
    register_exception_handlers,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # A hosted database is only migrated when this runs, so do it before the
    # app serves its first request (see app/database/migrations.py).
    await run_migrations()
    yield


app = FastAPI(title="Tanimshut E-Commerce Backend", lifespan=lifespan)

# Surfaces the cookie policy and allow-list at boot — the two settings that
# silently break sign-in when they do not match the deployed frontend origin.
logger.info(
    "Auth cookies: secure=%s samesite=%s | CORS origins: %s",
    security_settings.COOKIE_SECURE,
    security_settings.cookie_samesite,
    app_settings.cors_origins_list,
)

app.mount("/media", StaticFiles(directory="media"), name="media")

# Middleware is applied inner-to-outer: the last added wraps the others.
if app_settings.RATE_LIMIT_ENABLED:
    app.add_middleware(
        RateLimitMiddleware,
        requests_per_minute=app_settings.RATE_LIMIT_PER_MINUTE,
    )

app.add_middleware(RequestLoggingMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=app_settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)


@app.get("/")
def root():
    return {"message": "Welcome to the Tanimshut E-Commerce API"}


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(master_router)