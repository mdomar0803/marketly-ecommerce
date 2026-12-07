from fastapi import APIRouter, Depends, HTTPException, status, Request, Response
from fastapi.responses import JSONResponse
from app.database.session import SessionDep
from app.database.models import User
from app.api.schemas.user import (
    PasswordResetRequest,
    UserCreate,
    UserOut,
    PasswordChangeRequest,
    PasswordResetEmailRequest,
)
from app.services.user import user_service
from fastapi.security import OAuth2PasswordRequestForm
from typing import Annotated
from app.utils import (
    create_tokens,
    revoke_refresh_token,
    verify_password,
    verify_refresh_token,
)
from app.api.dependencies import get_current_user, require_admin
from app.config import security_settings

user_router = APIRouter()


@user_router.post("/register", response_model=UserOut)
async def register(session: SessionDep, user_data: UserCreate):
    user = await user_service.create_user(session, user_data)

    return user


@user_router.post("/login")
async def login(
    session: SessionDep, form_data: Annotated[OAuth2PasswordRequestForm, Depends()]
):
    user = await user_service.user_exists(session, form_data.username)

    if user is None or not verify_password(form_data.password, user.hash_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Credentials!"
        )

    tokens = await create_tokens(session, user)

    response = JSONResponse(content={"message": "Login successful"})

    response.set_cookie(
        "access_token",
        value=tokens["access_token"],
        httponly=True,
        samesite="lax",
        secure=security_settings.COOKIE_SECURE,
        max_age=60 * 60 * 24 * 1,
    )

    response.set_cookie(
        "refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        samesite="lax",
        secure=security_settings.COOKIE_SECURE,
        max_age=60 * 60 * 24 * 7,
    )

    return response


@user_router.get("/me", response_model=UserOut)
async def me(user: Annotated[User, Depends(get_current_user)]):
    return user


@user_router.post("/refresh")
async def refresh_token(session: SessionDep, request: Request):
    token = request.cookies.get("refresh_token")

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token"
        )

    user = await verify_refresh_token(session, token)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )
    tokens = await create_tokens(session, user)

    response = JSONResponse(content={"message": "Token refreshed successfully"})

    response.set_cookie(
        "access_token",
        value=tokens["access_token"],
        httponly=True,
        samesite="lax",
        secure=security_settings.COOKIE_SECURE,
        max_age=60 * 60 * 24 * 1,
    )

    response.set_cookie(
        "refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        samesite="lax",
        secure=security_settings.COOKIE_SECURE,
        max_age=60 * 60 * 24 * 7,
    )

    return response


@user_router.post("/send-verification-email")
async def send_verification_email(user: Annotated[User, Depends(get_current_user)]):
    return await user_service.email_verification_send(user)


@user_router.get("/verify-email")
async def verify_email(session: SessionDep, token: str):
    return await user_service.verify_email_token(session, token)


@user_router.post("/change-password")
async def password_change(
    session: SessionDep,
    data: PasswordChangeRequest,
    user: Annotated[User, Depends(get_current_user)],
):
    await user_service.change_password(session, user, data)

    return {"message": "Password changed successfully"}


@user_router.post("/send-password-reset-email")
async def send_password_reset_email(
    session: SessionDep, email: PasswordResetEmailRequest
):
    return await user_service.password_reset_email_send(session, email)


@user_router.post("/verify-password-reset-token")
async def verify_password_reset_email(session: SessionDep, email: PasswordResetRequest):
    return await user_service.verify_password_reset_token(session, email)


@user_router.get("/admin")
async def admin(user: Annotated[User, Depends(require_admin)]):
    return {"message": f"Welcome Admin {user.email}"}


@user_router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    session: SessionDep,
    user: User = Depends(get_current_user),
):
    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        await revoke_refresh_token(session, refresh_token)

    response.delete_cookie(
        key="access_token",
        path="/",
        httponly=True,
        samesite="lax",
        secure=security_settings.COOKIE_SECURE,
    )

    response.delete_cookie(
        key="refresh_token",
        path="/",
        httponly=True,
        samesite="lax",
        secure=security_settings.COOKIE_SECURE,
    )

    return {"detail": "Logged out successfully"}
