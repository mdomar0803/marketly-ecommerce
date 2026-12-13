from fastapi import APIRouter, Depends, HTTPException, status
from app.database.session import SessionDep
from app.api.dependencies import get_current_user
from app.database.models import User
from app.api.schemas.cart import CartItemOut, CartItemCreate, CartSummary
from typing import Annotated, Union
from app.services.cart import cart_service

cart_router = APIRouter()


# Collection routes use the slashless path as canonical. Next.js strips trailing
# slashes before proxying `/api/*` to this service, and FastAPI's automatic
# `/x` -> `/x/` redirect answers with an absolute URL on the API host. The
# browser would follow that off the storefront origin and drop the HTTP-only
# auth cookie, so the proxied request must match the route exactly.
@cart_router.get("", response_model=CartSummary)
async def list_user_cart_item(
    user: Annotated[User, Depends(get_current_user)], session: SessionDep
):
    return await cart_service.list_user_cart(session, user.id)


@cart_router.post("/add", response_model=CartItemOut)
async def add_item_to_cart(
    user: Annotated[User, Depends(get_current_user)],
    session: SessionDep,
    item: CartItemCreate,
):
    return await cart_service.add_to_cart(session, item, user.id)


@cart_router.patch("/increase/{product_id}", response_model=Union[CartItemOut, dict])
async def increase_quantity_by_product(
    user: Annotated[User, Depends(get_current_user)],
    session: SessionDep,
    product_id: str,
):
    return await cart_service.change_cart_item_quantity_by_product(
        session, user.id, product_id, delta=1
    )


@cart_router.patch("/decrease/{product_id}", response_model=Union[CartItemOut, dict])
async def decrease_quantity_by_product(
    user: Annotated[User, Depends(get_current_user)],
    session: SessionDep,
    product_id: str,
):
    return await cart_service.change_cart_item_quantity_by_product(
        session, user.id, product_id, delta=-1
    )


@cart_router.delete("/delete/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_cart_item(
    user: Annotated[User, Depends(get_current_user)], session: SessionDep, item_id: str
):
    await cart_service.delete_cart_item(session, user.id, item_id)
