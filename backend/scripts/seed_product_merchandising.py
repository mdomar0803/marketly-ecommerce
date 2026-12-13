"""One-off: fill the demo catalog's storefront merchandising fields.

Sets a brand, a compare-at price, a rating, review/sold counts and the
home-page curation flags for every product. Run from `backend/`:

    ./venv/Scripts/python.exe scripts/seed_product_merchandising.py

The values are deterministic (based on the product UUID) so the same catalog
always renders the same home page. Adjust products from the admin console if
you want different copy or prices.
"""

import asyncio
import uuid

from sqlalchemy import text

from app.database.session import async_engine

BRAND_BY_CATEGORY = {
    "electronics": "VoltEdge",
    "clothing": "Urban Thread",
    "books": "Page & Co.",
    "home-kitchen": "HomeNest",
    "sports-fitness": "PeakGear",
    "laptop": "NovaTech",
}


async def main() -> None:
    async with async_engine.begin() as conn:
        rows = (
            await conn.execute(
                text(
                    """
                    SELECT
                        p.id,
                        p.price,
                        (
                            SELECT c.slug
                            FROM product_category pc
                            JOIN categories c ON c.id = pc.category_id
                            WHERE pc.product_id = p.id
                            LIMIT 1
                        ) AS category_slug
                    FROM products p
                    ORDER BY p.created_at, p.id
                    """
                )
            )
        ).fetchall()

        for index, (product_id, price, category_slug) in enumerate(rows):
            seed = uuid.UUID(str(product_id)).int
            brand = BRAND_BY_CATEGORY.get(category_slug or "", "Tanimshut Select")
            markup = 1.12 + (seed % 5) * 0.04
            original_price = (
                round(float(price) * markup, 2) if seed % 7 != 0 else None
            )

            await conn.execute(
                text(
                    """
                    UPDATE products
                    SET brand = :brand,
                        original_price = :original_price,
                        rating = :rating,
                        review_count = :review_count,
                        sold_count = :sold_count,
                        is_featured = :is_featured,
                        is_trending = :is_trending
                    WHERE id = :id
                    """
                ),
                {
                    "id": product_id,
                    "brand": brand,
                    "original_price": original_price,
                    "rating": round(4.0 + (seed % 10) / 10, 1),
                    "review_count": 6 + seed % 180,
                    "sold_count": 20 + seed % 280,
                    "is_featured": index % 5 == 0,
                    "is_trending": index % 12 == 0,
                },
            )

    print(f"seeded merchandising fields for {len(rows)} products")
    await async_engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
