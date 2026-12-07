from app.database.models import User
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.schemas.user import (
    PasswordResetRequest,
    UserCreate,
    PasswordChangeRequest,
    PasswordResetEmailRequest,
)
from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlmodel import select, func
from app.config import app_settings
from app.utils import (
    get_user_by_email,
    password_hash,
    verify_password,
    create_email_verification_token,
    verify_email_token_and_get_user_id,
    create_password_reset_token,
)


class UserService:
    async def user_exists(self, session: AsyncSession, email: str):
        statement = await session.execute(select(User).where(User.email == email))
        user = statement.scalar_one_or_none()

        return user if user else None

    async def create_user(self, session: AsyncSession, user_data: UserCreate):
        user = await self.user_exists(session, user_data.email)
        if user is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered!",
            )

        new_user = User(
            **user_data.model_dump(exclude=["password"]),
            hash_password=password_hash(user_data.password),
        )

        session.add(new_user)
        await session.commit()
        await session.refresh(new_user)

        return new_user

    async def email_verification_send(self, user: User):
        token = create_email_verification_token(user.id)
        link = f"{app_settings.FRONTEND_BASE_URL}/verify-email?token={token}"

        print(f"Verify your email: {link}")

        return {"msg": "Verification email sent!"}

    async def verify_email_token(self, session: AsyncSession, token: str):
        user_id = verify_email_token_and_get_user_id(token, "verify_email")

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired token!",
            )

        statement = await session.execute(select(User).where(User.id == user_id))

        user = statement.scalar_one_or_none()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found!",
            )
        user.is_verified = True
        session.add(user)
        await session.commit()

        return {"msg": "Email verified successfully!"}

    async def change_password(
        self, session: AsyncSession, user: User, data: PasswordChangeRequest
    ):

        if not verify_password(data.old_password, user.hash_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Old password is incorrect",
            )

        user.hash_password = password_hash(data.new_password)

        session.add(user)
        await session.commit()

    async def password_reset_email_send(
        self, session: AsyncSession, data: PasswordResetEmailRequest
    ):
        user = await get_user_by_email(session, data.email)

        # Respond identically whether or not the email is registered, so the
        # endpoint cannot be used to enumerate accounts.
        response = {
            "msg": "If an account with that email exists, a password reset link has been sent."
        }

        if not user:
            return response

        token = create_password_reset_token(user.id)

        link = f"{app_settings.FRONTEND_BASE_URL}/reset-password?token={token}"

        print(f"Reset your password: {link}")

        return response

    async def verify_password_reset_token(
        self, session: AsyncSession, data: PasswordResetRequest
    ):
        user_id = verify_email_token_and_get_user_id(data.token, "password_reset")

        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired token!",
            )

        statement = await session.execute(select(User).where(User.id == user_id))

        user = statement.scalar_one_or_none()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found!",
            )
        user.hash_password = password_hash(data.new_password)
        session.add(user)
        await session.commit()

        return {"msg": "Password reset successfully!"}

    async def list_users_for_admin(
        self,
        session: AsyncSession,
        *,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
    ) -> dict:
        base = select(User)

        if search and search.strip():
            needle = f"%{search.strip()}%"
            base = base.where(
                or_(User.email.ilike(needle), User.name.ilike(needle))
            )

        total = await session.scalar(
            select(func.count()).select_from(base.subquery())
        )

        statement = (
            base.order_by(User.created_at.desc())
            .limit(limit)
            .offset((page - 1) * limit)
        )
        result = await session.execute(statement)

        return {
            "total": total or 0,
            "page": page,
            "limit": limit,
            "items": result.scalars().all(),
        }


user_service = UserService()
