from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.api.schemas.content import (
    ContactMessageCreate,
    NewsletterSubscribeRequest,
)
from app.database.models import ContactMessage, NewsletterSubscriber


class ContentService:
    async def create_contact_message(
        self, session: AsyncSession, data: ContactMessageCreate
    ) -> ContactMessage:
        message = ContactMessage(
            name=data.name.strip(),
            email=str(data.email).lower(),
            subject=data.subject.strip(),
            message=data.message.strip(),
        )

        session.add(message)
        await session.commit()
        await session.refresh(message)

        return message

    async def subscribe_newsletter(
        self, session: AsyncSession, data: NewsletterSubscribeRequest
    ) -> dict:
        email = str(data.email).lower()

        statement = await session.execute(
            select(NewsletterSubscriber).where(NewsletterSubscriber.email == email)
        )
        subscriber = statement.scalar_one_or_none()

        if subscriber:
            # Idempotent: re-subscribing simply reactivates an existing record.
            if not subscriber.is_active:
                subscriber.is_active = True
                session.add(subscriber)
                await session.commit()

            return {"msg": "You are already subscribed to the newsletter."}

        subscriber = NewsletterSubscriber(email=email)
        session.add(subscriber)
        await session.commit()

        return {"msg": "Subscribed successfully!"}


content_service = ContentService()