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


class ProductOut(ProductBase):
    id: uuid.UUID
    title: str
    description: str
    slug: str
    price: float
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
    price: float | None = None
    stock_quantity: int | None = None
    image_url: str | None = None
    categories_ids: list[uuid.UUID] | None = None

    model_config = {"from_attributes": True}
