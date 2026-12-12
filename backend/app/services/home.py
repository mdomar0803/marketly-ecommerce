from sqlalchemy import func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlmodel import select

from app.api.schemas.home import HomeCategoryOut, HomePageOut
from app.database.models import Category, Product, ProductCategoryLink


class HomeService:
    """Builds the single payload that powers the storefront home page."""

    async def get_home_page(self, session: AsyncSession) -> HomePageOut:
        featured_categories = await self._get_featured_categories(session)

        popular_products = await self._get_popular_products(session, limit=30)

        daily_best_sells = await self._get_products(
            session,
            order_by=(
                Product.sold_count.desc(),
                Product.rating.desc(),
                Product.created_at.desc(),
            ),
            limit=8,
        )

        deals_of_the_day = await self._get_deal_products(session, limit=4)
        if not deals_of_the_day:
            deals_of_the_day = await self._get_products(
                session,
                order_by=(Product.created_at.desc(),),
                limit=4,
            )

        top_selling = await self._get_products(
            session,
            order_by=(
                Product.sold_count.desc(),
                Product.rating.desc(),
                Product.created_at.desc(),
            ),
            limit=4,
        )

        trending_products = await self._get_products(
            session,
            order_by=(
                Product.sold_count.desc(),
                Product.rating.desc(),
                Product.created_at.desc(),
            ),
            where=Product.is_trending.is_(True),
            limit=4,
        )
        if not trending_products:
            trending_products = await self._get_products(
                session,
                order_by=(Product.rating.desc(), Product.created_at.desc()),
                limit=4,
            )

        recently_added = await self._get_products(
            session,
            order_by=(Product.created_at.desc(),),
            limit=4,
        )

        top_rated = await self._get_products(
            session,
            order_by=(
                Product.rating.desc(),
                Product.review_count.desc(),
                Product.created_at.desc(),
            ),
            where=Product.rating > 0,
            limit=4,
        )
        if not top_rated:
            top_rated = await self._get_products(
                session,
                order_by=(Product.created_at.desc(),),
                limit=4,
            )

        return HomePageOut(
            featured_categories=featured_categories,
            popular_products=popular_products,
            daily_best_sells=daily_best_sells,
            deals_of_the_day=deals_of_the_day,
            top_selling=top_selling,
            trending_products=trending_products,
            recently_added=recently_added,
            top_rated=top_rated,
        )

    async def _get_featured_categories(
        self, session: AsyncSession
    ) -> list[HomeCategoryOut]:
        categories_result = await session.execute(select(Category))
        categories = list(categories_result.scalars().all())

        counts_result = await session.execute(
            select(
                ProductCategoryLink.category_id,
                func.count(ProductCategoryLink.product_id),
            ).group_by(ProductCategoryLink.category_id)
        )
        counts = {
            category_id: int(count)
            for category_id, count in counts_result.all()
        }

        images_result = await session.execute(
            select(ProductCategoryLink.category_id, Product.image_url)
            .join(Product, Product.id == ProductCategoryLink.product_id)
            .order_by(Product.created_at.desc())
        )
        images: dict = {}
        for category_id, image_url in images_result.all():
            if image_url and category_id not in images:
                images[category_id] = image_url

        featured_categories = [
            HomeCategoryOut(
                id=category.id,
                name=category.name,
                slug=category.slug,
                product_count=counts.get(category.id, 0),
                image_url=images.get(category.id),
            )
            for category in categories
        ]
        featured_categories.sort(
            key=lambda category: (-category.product_count, category.name.lower())
        )

        return featured_categories

    async def _get_popular_products(
        self, session: AsyncSession, limit: int = 30
    ) -> list[Product]:
        statement = (
            select(Product)
            .options(selectinload(Product.categories))
            .where(Product.is_featured.is_(True))
            .order_by(
                Product.sold_count.desc(),
                Product.rating.desc(),
                Product.created_at.desc(),
            )
            .limit(limit)
        )
        result = await session.execute(statement)
        products = list(result.scalars().all())

        # Keep the section full even when only a handful of products are marked
        # as featured.
        if len(products) < limit:
            exclude_ids = [product.id for product in products]
            fill_statement = select(Product).options(
                selectinload(Product.categories)
            )
            if exclude_ids:
                fill_statement = fill_statement.where(
                    ~Product.id.in_(exclude_ids)
                )
            fill_statement = fill_statement.order_by(
                Product.sold_count.desc(),
                Product.rating.desc(),
                Product.created_at.desc(),
            ).limit(limit - len(products))
            fill_result = await session.execute(fill_statement)
            products.extend(fill_result.scalars().all())

        return products

    async def _get_deal_products(
        self, session: AsyncSession, limit: int = 4
    ) -> list[Product]:
        discount = Product.original_price - Product.price
        statement = (
            select(Product)
            .options(selectinload(Product.categories))
            .where(Product.original_price.is_not(None))
            .where(Product.original_price > Product.price)
            .order_by(discount.desc(), Product.created_at.desc())
            .limit(limit)
        )
        result = await session.execute(statement)
        return list(result.scalars().all())

    async def _get_products(
        self,
        session: AsyncSession,
        *,
        order_by: tuple,
        limit: int,
        where=None,
    ) -> list[Product]:
        statement = select(Product).options(selectinload(Product.categories))

        if where is not None:
            statement = statement.where(where)

        statement = statement.order_by(*order_by).limit(limit)
        result = await session.execute(statement)

        return list(result.scalars().all())


home_service = HomeService()
