"""Lightweight notification hooks.

The project has no mail provider configured yet, so notifications are printed
to the backend console (matching the existing verification/reset link flow).
When a mailer is added, only these functions need to change.
"""

from app.config import app_settings


def _orders_link() -> str:
    return f"{app_settings.FRONTEND_BASE_URL}/account/orders"


def notify_order_placed(order_id) -> None:
    print(
        f"[notification] Order {order_id} was placed. "
        f"The customer can track it at {_orders_link()}"
    )


def notify_shipping_status_changed(order_id, new_status) -> None:
    value = getattr(new_status, "value", new_status)
    print(
        f"[notification] Order {order_id} shipping status is now {value}. "
        f"Track it at {_orders_link()}"
    )