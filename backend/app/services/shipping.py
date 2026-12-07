from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import (
    ShippingAddress,
    ShippingStatus,
    Order,
    OrderItem,
    OrderStatus,
    Product,
    ShippingStatusEnum,
)
from app.api.schemas.shipping import (
    ShippingAddressCreate,
    ShippingAddressOut,
    ShippingAddressUpdate,
)
from sqlmodel import select
from fastapi import HTTPException, status
from typing import List
from app.services.notifications import notify_shipping_status_changed


# Fulfilment moves forward one step at a time; cancellation is only possible
# while an order is still pending. Terminal states have no outgoing edges.
ALLOWED_SHIPPING_TRANSITIONS: dict[ShippingStatusEnum, set[ShippingStatusEnum]] = {
    ShippingStatusEnum.pending: {
        ShippingStatusEnum.processing,
        ShippingStatusEnum.cancelled,
    },
    ShippingStatusEnum.processing: {ShippingStatusEnum.shipped},
    ShippingStatusEnum.shipped: {ShippingStatusEnum.delivered},
    ShippingStatusEnum.delivered: set(),
    ShippingStatusEnum.cancelled: set(),
}


class ShippingService:
    async def create_shipping_address(
        self, session: AsyncSession, user_id: str, data: ShippingAddressCreate
    ) -> ShippingAddressOut:
        address = ShippingAddress(user_id=user_id, **data.model_dump())
        session.add(address)
        await session.commit()
        await session.refresh(address)

        return address

    async def list_user_shipping_addresses(
        self, session: AsyncSession, user_id: str
    ) -> list[ShippingAddressOut]:
        statement = await session.execute(
            select(ShippingAddress).where(ShippingAddress.user_id == user_id)
        )
        addresses = statement.scalars().all()

        if not addresses:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Empty Addresses!"
            )

        return addresses

    async def get_user_shipping_address_by_address_id(
        self, session: AsyncSession, address_id: str, user_id: str
    ) -> ShippingAddressOut:
        address = await session.get(ShippingAddress, address_id)

        if not address or address.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Address not found or not authorized!",
            )

        return address

    async def update_user_shipping_address_by_address_id(
        self,
        session: AsyncSession,
        address_id: str,
        user_id: str,
        data: ShippingAddressUpdate,
    ) -> ShippingAddressOut:
        address = await session.get(ShippingAddress, address_id)

        if not address or address.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Address not found or not authorized!",
            )

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(address, key, value)

        await session.commit()
        session.refresh(address)

        return address

    async def delete_user_shipping_address_by_address_id(
        self, session: AsyncSession, address_id: str, user_id: str
    ):
        address = await session.get(ShippingAddress, address_id)

        if not address or address.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Address not found or not authorized!",
            )

        await session.delete(address)
        await session.commit()

        return {"message": "Address deleted successfully!"}

    async def get_user_order_shipping_status(
        self, session: AsyncSession, order_id: str, user_id: str
    ):
        statement = select(Order).where(Order.id == order_id, Order.user_id == user_id)

        result = await session.execute(statement)

        order = result.scalar_one_or_none()

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found or not authorized",
            )

        statement = select(ShippingStatus).where(ShippingStatus.order_id == order_id)

        result = await session.execute(statement)

        shipping_status = result.scalar_one_or_none()

        if not shipping_status:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Shipping status not found for this order",
            )

        return shipping_status

    async def update_shipping_status(
        self, session: AsyncSession, order_id: str, new_status: ShippingStatusEnum
    ):
        statement = select(ShippingStatus).where(ShippingStatus.order_id == order_id)

        result = await session.execute(statement)

        shipping_status = result.scalar_one_or_none()

        if not shipping_status:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Shipping status not found for this order",
            )

        current_status = shipping_status.status
        status_changed = new_status != current_status

        if status_changed:
            allowed = ALLOWED_SHIPPING_TRANSITIONS.get(current_status, set())

            if new_status not in allowed:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"Invalid status transition from {current_status.value} "
                        f"to {new_status.value}."
                    ),
                )

        shipping_status.status = new_status

        if status_changed and new_status == ShippingStatusEnum.cancelled:
            # Cancelling fulfilment also cancels the order and returns reserved
            # stock. Guarding on `status_changed` prevents double-restocking.
            order = await session.get(Order, order_id)

            if order:
                order.status = OrderStatus.cancelled

                order_items_result = await session.execute(
                    select(OrderItem).where(OrderItem.order_id == order_id)
                )

                for order_item in order_items_result.scalars().all():
                    product = await session.get(Product, order_item.product_id)

                    if product:
                        product.stock_quantity += order_item.quantity

        await session.commit()
        await session.refresh(shipping_status)

        if status_changed:
            notify_shipping_status_changed(order_id, new_status)

        return shipping_status


shipping_service = ShippingService()
