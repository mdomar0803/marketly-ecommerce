from fastapi import APIRouter
from app.api.routers.user import user_router
from app.api.routers.product import product_router
from app.api.routers.cart import cart_router
from app.api.routers.shipping import shipping_router
from app.api.routers.order import order_router
from app.api.routers.payment import payment_router
from app.api.routers.admin import admin_router
from app.api.routers.content import content_router
from app.api.routers.home import home_router

master_router = APIRouter(prefix="/api")

master_router.include_router(home_router, prefix="/home", tags=["Home"])
master_router.include_router(user_router, prefix="/account", tags=["Account"])
master_router.include_router(
    product_router, prefix="/products", tags=["Categories", "Products"]
)
master_router.include_router(cart_router, prefix="/carts", tags=["Cart"])
master_router.include_router(shipping_router, prefix="/shippings", tags=["Shippings"])
master_router.include_router(order_router, prefix="/orders", tags=["Orders"])
master_router.include_router(payment_router, prefix="/payments", tags=["Payments"])
master_router.include_router(admin_router, prefix="/admin", tags=["Admin"])
master_router.include_router(content_router, tags=["Content"])
