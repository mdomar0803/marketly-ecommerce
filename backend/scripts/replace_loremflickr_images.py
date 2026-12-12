"""One-off: replace dead loremflickr.com image URLs with placehold.co
labels derived from the product title. Run from backend/."""

import asyncio
import urllib.parse

from sqlalchemy import text

from app.database.session import async_engine

BASE = "https://placehold.co/800x600/e5e7eb/374151.png?text="
MAX_LABEL = 48


def placeholder_url(title: str | None) -> str:
    label = (title or "Product").strip() or "Product"
    if len(label) > MAX_LABEL:
        label = label[: MAX_LABEL - 1].rstrip() + "…"
    return BASE + urllib.parse.quote(label, safe="")


async def main() -> None:
    async with async_engine.begin() as conn:
        rows = (
            await conn.execute(
                text(
                    "SELECT id, title, image_url FROM products "
                    "WHERE image_url ILIKE '%loremflickr%'"
                )
            )
        ).fetchall()

        for product_id, title, old_url in rows:
            new_url = placeholder_url(title)
            assert len(new_url) <= 255, new_url
            await conn.execute(
                text("UPDATE products SET image_url = :url WHERE id = :id"),
                {"url": new_url, "id": product_id},
            )

        remaining = (
            await conn.execute(
                text(
                    "SELECT count(*) FROM products "
                    "WHERE image_url ILIKE '%loremflickr%'"
                )
            )
        ).scalar()

    print(f"updated {len(rows)} products; loremflickr rows left: {remaining}")
    if rows:
        print("sample:", rows[0][1], "->", placeholder_url(rows[0][1]))
    await async_engine.dispose()


asyncio.run(main())
