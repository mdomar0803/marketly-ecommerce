import enum

from sqlalchemy import DateTime
from sqlmodel import SQLModel, Field, Relationship
from pydantic import EmailStr
from datetime import datetime, timezone
import uuid
from typing import List, Optional


def get_now():
    return datetime.now(timezone.utc)


### =========> Associated Tables <========= ###


class ProductCategoryLink(SQLModel, table=True):
    __tablename__ = "product_category"

    product_id: uuid.UUID = Field(
        foreign_key="products.id",
        primary_key=True,
        ondelete="CASCADE",
    )

    category_id: uuid.UUID = Field(
        foreign_key="categories.id",
        primary_key=True,
        ondelete="CASCADE",
    )


### =========> Users <========= ###


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    email: EmailStr = Field(unique=True, max_length=50, nullable=False)
    name: str = Field(max_length=50, nullable=False)
    hash_password: str = Field(max_length=255, nullable=False)
    is_active: bool = Field(default=True)
    is_admin: bool = Field(default=False)
    is_verified: bool = Field(default=False)
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )
    updated_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    # Relationship
    refresh_tokens: List["RefreshToken"] = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    cart_items: List["CartItem"] = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    shipping_address: "ShippingAddress" = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    payments: list["Payment"] = Relationship(
        back_populates="user", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )


class RefreshToken(SQLModel, table=True):
    __tablename__ = "refresh_tokens"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    user_id: uuid.UUID = Field(
        foreign_key="users.id", ondelete="CASCADE", nullable=False
    )
    token: str = Field(max_length=255, nullable=False)
    expires_at: datetime = Field(nullable=False, sa_type=DateTime(timezone=True))
    revoked: bool = Field(default=False)
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    # Relationship
    user: "User" = Relationship(back_populates="refresh_tokens")


### =========> Products <========= ###


class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    title: str = Field(max_length=255, nullable=False)
    description: str = Field(nullable=True)
    slug: str = Field(unique=True, nullable=False)
    brand: str | None = Field(default=None, max_length=100)
    price: float = Field(nullable=False)
    original_price: float | None = Field(default=None)
    stock_quantity: int = Field(default=0)
    rating: float = Field(default=0)
    review_count: int = Field(default=0)
    sold_count: int = Field(default=0)
    is_featured: bool = Field(default=False)
    is_trending: bool = Field(default=False)
    image_url: str = Field(max_length=255, nullable=False)
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )
    updated_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    # Relationship
    categories: List["Category"] = Relationship(
        back_populates="products", link_model=ProductCategoryLink
    )

    cart_items: List["CartItem"] = Relationship(back_populates="product")


class Category(SQLModel, table=True):
    __tablename__ = "categories"

    id: uuid.UUID = Field(primary_key=True, default_factory=uuid.uuid4)
    name: str = Field(max_length=50, unique=True, nullable=False)
    slug: str = Field(unique=True, nullable=False)

    # Relationship
    products: List["Product"] = Relationship(
        back_populates="categories", link_model=ProductCategoryLink
    )


### =========> Cart <========= ###


class CartItem(SQLModel, table=True):
    __tablename__ = "cart_items"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    user_id: uuid.UUID = Field(
        foreign_key="users.id", ondelete="CASCADE", nullable=False
    )
    product_id: uuid.UUID = Field(
        foreign_key="products.id", ondelete="SET NULL", nullable=True
    )
    quantity: int = Field(default=1)
    price: float = Field(nullable=False)
    # Cart lines are listed in the order they were added, so this timestamp is
    # the sort key for `GET /api/carts` — never mutate it on quantity changes.
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    # Relationship
    user: "User" = Relationship(back_populates="cart_items")
    product: "Product" = Relationship(back_populates="cart_items")


### =========> Shipping <========= ###
class ShippingStatusEnum(enum.Enum):
    pending = "pending"
    processing = "processing"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"


class ShippingAddress(SQLModel, table=True):
    __tablename__ = "shipping_address"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    user_id: uuid.UUID = Field(
        foreign_key="users.id", ondelete="CASCADE", nullable=False
    )
    name: str = Field(max_length=255, nullable=False)
    address_line1: str = Field(max_length=255, nullable=False)
    address_line2: str = Field(max_length=255, nullable=True)
    city: str = Field(max_length=100, nullable=False)
    state: str = Field(max_length=100, nullable=False)
    pin_code: str = Field(max_length=20, nullable=False)
    country: str = Field(max_length=100, nullable=False)

    # Relationship
    user: "User" = Relationship(back_populates="shipping_address")
    orders: list["Order"] = Relationship(back_populates="shipping_address")


class ShippingStatus(SQLModel, table=True):
    __tablename__ = "shipping_status"

    id: uuid.UUID | None = Field(
        primary_key=True, default_factory=uuid.uuid4, index=True
    )
    order_id: uuid.UUID = Field(
        foreign_key="orders.id", ondelete="CASCADE", nullable=True
    )
    status: ShippingStatusEnum = Field(default=ShippingStatusEnum.pending)
    updated_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    # Relationship
    order: "Order" = Relationship(back_populates="shipping_status")


### =========> Orders <========= ###
class OrderStatus(str, enum.Enum):
    pending = "pending"
    confirmed = "confirmed"
    cancelled = "cancelled"


class Order(SQLModel, table=True):
    __tablename__ = "orders"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    user_id: uuid.UUID = Field(
        foreign_key="users.id", ondelete="CASCADE", nullable=False
    )
    total_price: float = Field(nullable=False)
    status: OrderStatus = Field(default=OrderStatus.pending, nullable=False)
    shipping_address_id: uuid.UUID = Field(
        foreign_key="shipping_address.id", nullable=False
    )
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    # Relationship
    orderitems: list["OrderItem"] = Relationship(
        back_populates="order", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    shipping_address: "ShippingAddress" = Relationship(
        back_populates="orders", sa_relationship_kwargs={"lazy": "selectin"}
    )
    shipping_status: "ShippingStatus" = Relationship(
        back_populates="order",
        sa_relationship_kwargs={
            "uselist": False,
            "cascade": "all, delete-orphan",
            "lazy": "selectin",
        },
    )
    payment: Optional["Payment"] = Relationship(
        back_populates="order",
        sa_relationship_kwargs={"uselist": False, "cascade": "all, delete-orphan"},
    )


class OrderItem(SQLModel, table=True):
    __tablename__ = "order_items"

    id: uuid.UUID | None = Field(
        primary_key=True, default_factory=uuid.uuid4, index=True
    )
    order_id: uuid.UUID = Field(
        foreign_key="orders.id", ondelete="CASCADE", nullable=False
    )
    product_id: uuid.UUID | None = Field(
        foreign_key="products.id", ondelete="SET NULL", nullable=True
    )
    quantity: int = Field(nullable=False)
    price: float = Field(nullable=False)

    # Relationship
    order: "Order" = Relationship(back_populates="orderitems")
    product: Optional["Product"] = Relationship(
        sa_relationship_kwargs={"lazy": "selectin"}
    )


### =========> Payments <========= ###


class PaymentStatus(str, enum.Enum):
    pending = "pending"
    success = "success"
    failed = "failed"
    cancelled = "cancelled"


class PaymentGateway(str, enum.Enum):
    mock = "mock"
    razorpay = "razorpay"


class Payment(SQLModel, table=True):
    __tablename__ = "payments"

    id: uuid.UUID | None = Field(
        primary_key=True, default_factory=uuid.uuid4, index=True
    )
    order_id: uuid.UUID = Field(
        foreign_key="orders.id", ondelete="CASCADE", nullable=False, unique=True
    )
    user_id: uuid.UUID = Field(
        foreign_key="users.id", ondelete="CASCADE", nullable=False
    )
    amount: float = Field(nullable=False)
    status: PaymentStatus = Field(default=PaymentStatus.pending, nullable=False)
    payment_gateway: PaymentGateway = Field(default=PaymentGateway.mock, nullable=False)
    is_paid: bool = Field(default=False)

    pg_order_id: str | None = Field(max_length=100, nullable=True)
    pg_payment_id: str | None = Field(max_length=100, nullable=True)
    pg_signature: str | None = Field(max_length=100, nullable=True)

    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )
    updated_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )

    order: "Order" = Relationship(back_populates="payment")
    user: "User" = Relationship(back_populates="payments")


### =========> Content (contact + newsletter) <========= ###


class ContactMessage(SQLModel, table=True):
    __tablename__ = "contact_messages"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    name: str = Field(max_length=120, nullable=False)
    email: EmailStr = Field(max_length=254, nullable=False)
    subject: str = Field(max_length=150, nullable=False)
    message: str = Field(nullable=False)
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )


class NewsletterSubscriber(SQLModel, table=True):
    __tablename__ = "newsletter_subscribers"

    id: uuid.UUID | None = Field(primary_key=True, default_factory=uuid.uuid4)
    email: EmailStr = Field(unique=True, max_length=254, nullable=False)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(
        default_factory=get_now, sa_type=DateTime(timezone=True)
    )
