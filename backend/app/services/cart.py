from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import Product, CartItem
from app.api.schemas.cart import CartItemCreate, CartItemOut, CartSummary
from sqlmodel import select
from fastapi import HTTPException, status
from typing import List
from sqlalchemy.orm import selectinload


class CartService:
    async def list_user_cart(self, session: AsyncSession, user_id: str) -> CartSummary:
        # Order by insertion time (with the id as a deterministic tie-breaker)
        # so a quantity update never reshuffles the cart. Postgres has no
        # implicit row order, and an UPDATE can move a row physically.
        statement = await session.execute(
            select(CartItem)
            .where(CartItem.user_id == user_id)
            .order_by(CartItem.created_at, CartItem.id)
            .options(selectinload(CartItem.product))
        )

        cart_items = statement.scalars().all()

        cart_data: list[CartItemOut] = []

        total_quantity = 0
        total_price = 0.0

        for item in cart_items:
            if not item.product:
                continue
            price = item.price
            quantity = item.quantity
            total = price * quantity
            total_price += total
            total_quantity += quantity
            cart_data.append(
                CartItemOut(
                    id=item.id,
                    product_id=item.product_id,
                    user_id=user_id,
                    product_title=item.product.title,
                    quantity=quantity,
                    price=price,
                    total=total,
                )
            )

        return CartSummary(
            items=cart_data,
            total_quantity=total_quantity,
            total_price=total_price,
        )

    async def add_to_cart(
        self, session: AsyncSession, data: CartItemCreate, user_id: str
    ):
        product = await session.get(Product, data.product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Product not found!"
            )

        statement = await session.execute(
            select(CartItem).where(
                CartItem.user_id == user_id, CartItem.product_id == data.product_id
            )
        )
        item = statement.scalar_one_or_none()

        if item:
            # The line already exists, so the final quantity is what has to fit
            # in stock — not just the incoming delta.
            if product.stock_quantity < item.quantity + data.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock"
                )

            item.quantity += data.quantity
            item.price = product.price
        else:
            if product.stock_quantity < data.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock"
                )

            item = CartItem(
                user_id=user_id,
                product_id=data.product_id,
                quantity=data.quantity,
                price=product.price,
            )
            session.add(item)

        await session.commit()
        await session.refresh(item)

        return CartItemOut(
            id=item.id,
            user_id=item.user_id,
            product_id=item.product_id,
            product_title=product.title,
            quantity=item.quantity,
            price=product.price,
            total=round(product.price * item.quantity, 2),
        )

    async def change_cart_item_quantity_by_product(
        self, session: AsyncSession, user_id: str, product_id: str, delta: int
    ):
        product = await session.get(Product, product_id)

        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Product not found!"
            )

        statement = await session.execute(
            select(CartItem).where(
                CartItem.user_id == user_id, CartItem.product_id == product_id
            )
        )
        item = statement.scalar_one_or_none()

        if not item:
            if delta < 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, detail="Item not in cart"
                )

            if product.stock_quantity < 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock"
                )

            new_item = CartItem(
                user_id=user_id,
                product_id=product_id,
                quantity=1,
                price=product.price,
            )

            session.add(new_item)
            await session.commit()
            await session.refresh(new_item)

            return CartItemOut(
                id=new_item.id,
                product_id=new_item.product_id,
                user_id=user_id,
                product_title=product.title,
                quantity=new_item.quantity,
                price=new_item.price,
                total=round(product.price * new_item.quantity, 2),
            )

        new_quantity = item.quantity + delta

        if new_quantity <= 0:
            await session.delete(item)
            await session.commit()

            return {"message": "Items removed from the cart"}

        if product.stock_quantity < new_quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock"
            )

        item.quantity = new_quantity
        item.price = product.price

        await session.commit()
        await session.refresh(item)

        return CartItemOut(
            id=item.id,
            product_id=item.product_id,
            user_id=user_id,
            product_title=product.title,
            quantity=item.quantity,
            price=item.price,
            total=round(product.price * item.quantity, 2),
        )

    async def delete_cart_item(
        self, session: AsyncSession, user_id: str, cart_item_id: str
    ):
        statement = await session.execute(
            select(CartItem).where(
                CartItem.id == cart_item_id, CartItem.user_id == user_id
            )
        )
        item = statement.scalar_one_or_none()

        if not item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Item not found!"
            )

        await session.delete(item)
        await session.commit()

        return item


cart_service = CartService()
