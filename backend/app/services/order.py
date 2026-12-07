from decimal import Decimal

from datetime import datetime

from sqlalchemy import String, cast, or_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import (
    Product,
    ShippingAddress,
    User,
    ShippingStatus,
    ShippingStatusEnum,
    Order,
    OrderItem,
    OrderStatus,
    CartItem,
)
from app.api.schemas.payment import PaymentCreate
from sqlmodel import select, func
from fastapi import HTTPException, status
from typing import List
from app.services.payment import payment_service
from app.services.notifications import notify_order_placed


class OrderService:
    async def checkout(
        self,
        session: AsyncSession,
        user_id: str,
        payment_data: PaymentCreate,
    ):
        statement = (
            select(CartItem)
            .where(CartItem.user_id == user_id)
            .options(selectinload(CartItem.product))
            .with_for_update()
        )

        result = await session.execute(statement)

        cart_items = result.scalars().all()

        if not cart_items:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Cart is empty!"
            )

        total_price = Decimal("0.0")
        order_items: list[OrderItem] = []

        # Validate every line first, then build a single order for the whole cart.
        for item in cart_items:
            if not item.product:
                continue

            if item.product.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock"
                )

            if item.product.price != item.price:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, detail="Price mismatch"
                )

            total_price += Decimal(str(item.price)) * item.quantity

            order_items.append(
                OrderItem(
                    product_id=item.product_id,
                    quantity=item.quantity,
                    price=item.price,
                )
            )

        if not order_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart has no purchasable items",
            )

        # The client may omit the amount; the cart total is authoritative. When it
        # is supplied it must match, so a tampered amount cannot underpay the order.
        if payment_data.amount is not None and (
            abs(total_price - Decimal(str(payment_data.amount))) > Decimal("0.01")
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment amount does not match cart total",
            )

        address = await session.get(
            ShippingAddress, payment_data.shipping_address_id
        )

        if not address or address.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid shipping address",
            )

        order = Order(
            user_id=user_id,
            total_price=float(total_price),
            shipping_address_id=payment_data.shipping_address_id,
        )

        session.add(order)
        await session.flush()

        payment = await payment_service.create_payment(
            session=session,
            data=payment_data,
            user_id=user_id,
            order_id=order.id,
            amount=float(total_price),
        )

        if not payment.is_paid:
            await session.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Payment Failed!"
            )

        order.status = OrderStatus.confirmed
        session.add(order)

        shipping_status = ShippingStatus(
            order_id=order.id,
            status=ShippingStatusEnum.pending,
        )

        session.add(shipping_status)

        for oi in order_items:
            oi.order_id = order.id
            session.add(oi)

            product = await session.get(Product, oi.product_id)

            if product:
                product.stock_quantity -= oi.quantity

        for item in cart_items:
            await session.delete(item)

        await session.commit()
        await session.refresh(order)

        notify_order_placed(order.id)

        statement = (
            select(Order)
            .where(Order.id == order.id)
            .options(
                selectinload(Order.orderitems),
                selectinload(Order.shipping_address),
                selectinload(Order.shipping_status),
            )
        )
        result = await session.execute(statement)

        return result.scalar_one()

    async def get_placed_order_for_user(self, session: AsyncSession, user_id: str):
        statement = (
            select(Order)
            .where(Order.user_id == user_id)
            .options(
                selectinload(Order.orderitems),
                selectinload(Order.orderitems).selectinload(OrderItem.product),
            )
        )

        result = await session.execute(statement)

        return result.scalars().all()

    async def get_order_by_id(self, session: AsyncSession, user_id: str, order_id: str):
        statement = (
            select(Order)
            .where(Order.id == order_id, Order.user_id == user_id)
            .options(selectinload(Order.orderitems))
        )

        result = await session.execute(statement)

        return result.scalar_one_or_none()

    async def list_all_orders_for_admin(
        self,
        session: AsyncSession,
        *,
        page: int = 1,
        limit: int = 20,
        order_status: OrderStatus | None = None,
        shipping_status: ShippingStatusEnum | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        search: str | None = None,
    ) -> dict:
        base = select(Order)

        if shipping_status is not None:
            base = base.join(ShippingStatus).where(
                ShippingStatus.status == shipping_status
            )

        if order_status is not None:
            base = base.where(Order.status == order_status)

        if date_from is not None:
            base = base.where(Order.created_at >= date_from)

        if date_to is not None:
            base = base.where(Order.created_at <= date_to)

        if search and search.strip():
            needle = f"%{search.strip()}%"
            base = base.join(User, User.id == Order.user_id).where(
                or_(
                    User.email.ilike(needle),
                    User.name.ilike(needle),
                    cast(Order.id, String).ilike(needle),
                )
            )

        total = await session.scalar(
            select(func.count()).select_from(base.subquery())
        )

        statement = (
            base.options(
                selectinload(Order.orderitems),
                selectinload(Order.orderitems).selectinload(OrderItem.product),
                selectinload(Order.shipping_address),
                selectinload(Order.shipping_status),
                selectinload(Order.payment),
            )
            .order_by(Order.created_at.desc())
            .limit(limit)
            .offset((page - 1) * limit)
        )

        result = await session.execute(statement)
        orders = result.scalars().all()

        users_map: dict = {}
        user_ids = {order.user_id for order in orders}

        if user_ids:
            user_statement = select(User).where(User.id.in_(user_ids))
            user_result = await session.execute(user_statement)
            users_map = {user.id: user for user in user_result.scalars().all()}

        items = []
        for order in orders:
            user = users_map.get(order.user_id)
            items.append(
                {
                    "id": order.id,
                    "user_id": order.user_id,
                    "total_price": order.total_price,
                    "status": order.status,
                    "created_at": order.created_at,
                    "shipping_address": order.shipping_address,
                    "shipping_status": order.shipping_status,
                    "orderitems": order.orderitems,
                    "user_name": user.name if user else "Unknown customer",
                    "user_email": user.email if user else "",
                    "payment": order.payment,
                }
            )

        return {
            "total": total or 0,
            "page": page,
            "limit": limit,
            "items": items,
        }

    async def cancel_order(self, session: AsyncSession, user_id: str, order_id: str):
        order = await self.get_order_by_id(session, user_id, order_id)

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found or not authorized",
            )

        if (
            not order.shipping_status
            or order.shipping_status.status != ShippingStatusEnum.pending
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only orders with pending shipping status can be cancelled!",
            )

        order.status = OrderStatus.cancelled
        order.shipping_status.status = ShippingStatusEnum.cancelled

        # Cancelling returns the reserved stock to the catalog so the units can
        # be sold again.
        for order_item in order.orderitems:
            product = await session.get(Product, order_item.product_id)

            if product:
                product.stock_quantity += order_item.quantity

        await session.commit()
        await session.refresh(order)

        return order

    async def reorder(
        self, session: AsyncSession, user_id: str, order_id: str
    ) -> dict:
        statement = (
            select(Order)
            .where(Order.id == order_id, Order.user_id == user_id)
            .options(selectinload(Order.orderitems))
        )

        result = await session.execute(statement)
        order = result.scalar_one_or_none()

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found or not authorized",
            )

        added_items = 0
        skipped_items = 0

        for order_item in order.orderitems:
            if not order_item.product_id:
                skipped_items += 1
                continue

            product = await session.get(Product, order_item.product_id)

            if not product or product.stock_quantity <= 0:
                skipped_items += 1
                continue

            cart_statement = await session.execute(
                select(CartItem).where(
                    CartItem.user_id == user_id,
                    CartItem.product_id == order_item.product_id,
                )
            )
            cart_item = cart_statement.scalar_one_or_none()
            current_quantity = cart_item.quantity if cart_item else 0
            available = product.stock_quantity - current_quantity

            if available <= 0:
                skipped_items += 1
                continue

            quantity = min(order_item.quantity, available)

            if cart_item:
                cart_item.quantity += quantity
                cart_item.price = product.price
            else:
                session.add(
                    CartItem(
                        user_id=user_id,
                        product_id=order_item.product_id,
                        quantity=quantity,
                        price=product.price,
                    )
                )

            added_items += quantity

        await session.commit()

        if added_items == 0:
            return {
                "msg": "None of the items from this order are available to reorder right now.",
                "added_items": 0,
                "skipped_items": skipped_items,
            }

        return {
            "msg": f"Added {added_items} item(s) from this order to your cart.",
            "added_items": added_items,
            "skipped_items": skipped_items,
        }


order_service = OrderService()
