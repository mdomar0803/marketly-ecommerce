import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import master_router
from app.config import app_settings
from app.middleware import (
    RateLimitMiddleware,
    RequestLoggingMiddleware,
    register_exception_handlers,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

app = FastAPI(title="Marketly E-Commerce Backend")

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
    return {"message": "Welcome to the Marketly E-Commerce API"}


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(master_router)