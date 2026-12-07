from pydantic import BaseModel, Field
import uuid
from typing import Literal
from app.database.models import PaymentGateway


class PaymentCreate(BaseModel):
    # Optional: the checkout flow computes the authoritative total from the cart.
    # When supplied it must match that total (validated in order_service.checkout).
    amount: float | None = None
    shipping_address_id: uuid.UUID
    gateway: Literal["mock", "razorpay"] = Field(default="mock")
    # Mock gateway only: omit for a successful payment, set false to force a failure.
    simulate_success: bool | None = None


class PaymentOut(BaseModel):
    id: uuid.UUID
    order_id: uuid.UUID
    amount: float
    status: str
    is_paid: bool
    payment_gateway: PaymentGateway

    model_config = {"from_attributes": True}
