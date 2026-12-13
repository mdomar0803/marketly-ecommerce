from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
    Form,
    Query,
)
from app.services.product import product_service
from app.database.session import SessionDep
from app.database.models import Category, User
from app.api.schemas.product import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    ProductCreate,
    ProductOut,
    PaginatedProductOut,
    ProductUpdate,
)
from app.api.dependencies import require_admin, get_current_user
from typing import Annotated, List
import uuid

product_router = APIRouter()


@product_router.post("/category", response_model=CategoryOut)
async def create_category(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    category: CategoryCreate,
):
    return await product_service.create_category(session, category)


@product_router.get("/category", response_model=List[CategoryOut])
async def get_categories(
    session: SessionDep,
):
    return await product_service.get_all_categories(session)


@product_router.delete(
    "/category/{category_id}", status_code=status.HTTP_204_NO_CONTENT
)
async def delete_category(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    category_id: str,
):
    return await product_service.delete_category(session, category_id)


@product_router.patch("/category/{category_id}", response_model=CategoryOut)
async def update_category(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    category_id: str,
    data: CategoryUpdate,
):
    return await product_service.update_category(session, category_id, data)


# Slashless canonical path — see the note in `cart.py`.
@product_router.post("", response_model=ProductOut)
async def product_create(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    title: str = Form(...),
    description: str | None = Form(None),
    brand: str | None = Form(None),
    price: float = Form(...),
    original_price: float | None = Form(None),
    stock_quantity: int = Form(...),
    rating: float = Form(0),
    review_count: int = Form(0),
    sold_count: int = Form(0),
    is_featured: bool = Form(False),
    is_trending: bool = Form(False),
    category_ids: Annotated[List[uuid.UUID], Form()] = [],
    image_url: UploadFile | None = File(None),
):
    data = ProductCreate(
        title=title,
        description=description,
        brand=brand,
        price=price,
        original_price=original_price,
        stock_quantity=stock_quantity,
        rating=rating,
        review_count=review_count,
        sold_count=sold_count,
        is_featured=is_featured,
        is_trending=is_trending,
        category_ids=category_ids,
    )

    return await product_service.create_product(session, data, image_url)


# Slashless canonical path — see the note in `cart.py`.
@product_router.get("", response_model=PaginatedProductOut)
async def list_products(
    session: SessionDep,
    categories: list[str] | None = Query(default=None),
    limit: int = Query(default=5, ge=1, le=100),
    page: int = Query(default=1, ge=1),
):
    return await product_service.get_all_products(session, categories, limit, page)


@product_router.get("/search", response_model=PaginatedProductOut)
async def products_search(
    session: SessionDep,
    categories: list[str] | None = Query(default=None),
    title: str | None = Query(default=None),
    description: str | None = Query(default=None),
    min_price: float | None = Query(default=None),
    max_price: float | None = Query(default=None),
    limit: int = Query(default=5, ge=1, le=100),
    page: int = Query(default=1, ge=1),
):
    return await product_service.search_products(
        session, categories, title, description, min_price, max_price, limit, page
    )


@product_router.get("/{slug}", response_model=ProductOut)
async def product_get_by_slug(session: SessionDep, slug: str):
    product = await product_service.get_product_by_slug(session, slug)

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found!"
        )

    return product


@product_router.patch("/{product_id}", response_model=ProductOut)
async def product_update_by_id(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    product_id: str,
    title: str | None = Form(default=None),
    description: str | None = Form(default=None),
    brand: str | None = Form(default=None),
    price: float | None = Form(default=None),
    original_price: float | None = Form(default=None),
    stock_quantity: int | None = Form(default=None),
    rating: float | None = Form(default=None),
    review_count: int | None = Form(default=None),
    sold_count: int | None = Form(default=None),
    is_featured: bool | None = Form(default=None),
    is_trending: bool | None = Form(default=None),
    category_ids: list[uuid.UUID] | None = Form(default=None),
    image_url: UploadFile | None = File(default=None),
):
    data = ProductUpdate(
        title=title,
        description=description,
        brand=brand,
        price=price,
        original_price=original_price,
        stock_quantity=stock_quantity,
        rating=rating,
        review_count=review_count,
        sold_count=sold_count,
        is_featured=is_featured,
        is_trending=is_trending,
        categories_ids=category_ids,
    )

    product = await product_service.update_product_by_id(
        session, product_id, data, image_url
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found!"
        )

    return product


@product_router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def product_delete_by_id(
    _admin_user: Annotated[User, Depends(require_admin)],
    session: SessionDep,
    product_id: str,
):
    result = await product_service.delete_product(session, product_id)

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product doesn't exists!"
        )

    return {"message": "Product deleted successfully!"}
