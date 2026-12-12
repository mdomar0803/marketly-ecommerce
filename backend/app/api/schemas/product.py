from pydantic import BaseModel, Field
import uuid


class CategoryBase(BaseModel):
    name: str


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class CategoryOut(CategoryBase):
    id: uuid.UUID
    name: str
    slug: str

    model_config = {"from_attributes": True}


## Product


class ProductBase(BaseModel):
    title: str
    description: str | None = None
    price: float = Field(gt=0)
    stock_quantity: int = Field(ge=0)


class ProductCreate(ProductBase):
    category_ids: list[uuid.UUID] | None = None
    brand: str | None = Field(default=None, max_length=100)
    original_price: float | None = Field(default=None, gt=0)
    rating: float = Field(default=0, ge=0, le=5)
    review_count: int = Field(default=0, ge=0)
    sold_count: int = Field(default=0, ge=0)
    is_featured: bool = False
    is_trending: bool = False


class ProductOut(ProductBase):
    id: uuid.UUID
    title: str
    description: str
    slug: str
    brand: str | None = None
    price: float
    original_price: float | None = None
    rating: float = 0
    review_count: int = 0
    sold_count: int = 0
    is_featured: bool = False
    is_trending: bool = False
    categories: list[CategoryOut] = Field(default_factory=list)
    image_url: str | None = None

    model_config = {
        "from_attributes": True,
    }


class PaginatedProductOut(BaseModel):
    total: int
    page: int
    limit: int
    items: list[ProductOut]


class ProductUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    brand: str | None = Field(default=None, max_length=100)
    price: float | None = Field(default=None, gt=0)
    original_price: float | None = Field(default=None, gt=0)
    stock_quantity: int | None = Field(default=None, ge=0)
    rating: float | None = Field(default=None, ge=0, le=5)
    review_count: int | None = Field(default=None, ge=0)
    sold_count: int | None = Field(default=None, ge=0)
    is_featured: bool | None = None
    is_trending: bool | None = None
    image_url: str | None = None
    categories_ids: list[uuid.UUID] | None = None

    model_config = {"from_attributes": True}
