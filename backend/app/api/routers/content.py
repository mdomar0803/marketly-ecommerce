from fastapi import APIRouter

from app.api.schemas.content import (
    ContactMessageCreate,
    ContentMessageOut,
    NewsletterSubscribeRequest,
)
from app.database.session import SessionDep
from app.services.content import content_service

# Public content endpoints (no authentication required).
content_router = APIRouter()


@content_router.post("/contact", response_model=ContentMessageOut)
async def submit_contact_message(
    session: SessionDep, data: ContactMessageCreate
):
    await content_service.create_contact_message(session, data)
    return {"msg": "Thanks for reaching out! We usually reply within one business day."}


@content_router.post("/newsletter", response_model=ContentMessageOut)
async def subscribe_to_newsletter(
    session: SessionDep, data: NewsletterSubscribeRequest
):
    return await content_service.subscribe_newsletter(session, data)