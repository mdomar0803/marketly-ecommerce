from pydantic import BaseModel
import uuid

from app.api.schemas.product import ProductOut


class HomeCategoryOut(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    product_count: int = 0
    image_url: str | None = None

    model_config = {"from_attributes": True}


class HomePageOut(BaseModel):
    featured_categories: list[HomeCategoryOut]
    popular_products: list[ProductOut]
    daily_best_sells: list[ProductOut]
    deals_of_the_day: list[ProductOut]
    top_selling: list[ProductOut]
    trending_products: list[ProductOut]
    recently_added: list[ProductOut]
    top_rated: list[ProductOut]
