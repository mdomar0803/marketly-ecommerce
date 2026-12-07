from datetime import datetime
import uuid

from pydantic import BaseModel, EmailStr

from app.api.schemas.order import OrderOut
from app.api.schemas.payment import PaymentOut


class AdminOrderOut(OrderOut):
    """A customer order enriched with buyer identity and its payment row."""

    user_name: str
    user_email: EmailStr | str
    payment: PaymentOut | None = None


class PaginatedAdminOrderOut(BaseModel):
    total: int
    page: int
    limit: int
    items: list[AdminOrderOut]


class AdminPaymentOut(PaymentOut):
    user_name: str
    user_email: EmailStr | str


class AdminUserOut(BaseModel):
    id: uuid.UUID
    name: str
    email: EmailStr
    is_active: bool
    is_admin: bool
    is_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedAdminUserOut(BaseModel):
    total: int
    page: int
    limit: int
    items: list[AdminUserOut]