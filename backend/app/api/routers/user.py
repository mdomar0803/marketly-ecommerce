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

ACCESS_TOKEN_MAX_AGE = 60 * 60 * 24 * 1
REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7


def _auth_cookie_options() -> dict:
    # Single source of truth for the auth cookie attributes: every set/delete
    # call must match, or the browser keeps the old cookie around.
    return {
        "path": "/",
        "httponly": True,
        "secure": security_settings.COOKIE_SECURE,
        "samesite": security_settings.cookie_samesite,
    }


def _set_auth_cookies(response: Response, tokens: dict) -> None:
    options = _auth_cookie_options()

    response.set_cookie(
        "access_token",
        value=tokens["access_token"],
        max_age=ACCESS_TOKEN_MAX_AGE,
        **options,
    )

    response.set_cookie(
        "refresh_token",
        value=tokens["refresh_token"],
        max_age=REFRESH_TOKEN_MAX_AGE,
        **options,
    )


def _clear_auth_cookies(response: Response) -> None:
    options = _auth_cookie_options()

    response.delete_cookie(key="access_token", **options)
    response.delete_cookie(key="refresh_token", **options)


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

    _set_auth_cookies(response, tokens)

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

    _set_auth_cookies(response, tokens)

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

    _clear_auth_cookies(response)

    return {"detail": "Logged out successfully"}
