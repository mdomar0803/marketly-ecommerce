from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.dependencies import require_admin
from app.api.schemas.admin import (
    AdminPaymentOut,
    PaginatedAdminOrderOut,
    PaginatedAdminUserOut,
)
from app.database.models import (
    OrderStatus,
    PaymentGateway,
    PaymentStatus,
    ShippingStatusEnum,
    User,
)
from app.database.session import SessionDep
from app.services.order import order_service
from app.services.payment import payment_service
from app.services.user import user_service

# Admin-only reporting endpoints. Everything here requires `require_admin`.
admin_router = APIRouter()


@admin_router.get("/orders", response_model=PaginatedAdminOrderOut)
async def list_admin_orders(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    status: OrderStatus | None = Query(default=None),
    shipping_status: ShippingStatusEnum | None = Query(default=None),
    date_from: datetime | None = Query(default=None),
    date_to: datetime | None = Query(default=None),
    search: str | None = Query(default=None),
):
    return await order_service.list_all_orders_for_admin(
        session,
        page=page,
        limit=limit,
        order_status=status,
        shipping_status=shipping_status,
        date_from=date_from,
        date_to=date_to,
        search=search,
    )


@admin_router.get("/payments", response_model=list[AdminPaymentOut])
async def list_admin_payments(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    status: PaymentStatus | None = Query(default=None),
    gateway: PaymentGateway | None = Query(default=None),
):
    return await payment_service.list_all_payments_for_admin(
        session,
        status_filter=status,
        gateway=gateway,
    )


@admin_router.get("/users", response_model=PaginatedAdminUserOut)
async def list_admin_users(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None),
):
    return await user_service.list_users_for_admin(
        session,
        page=page,
        limit=limit,
        search=search,
    )