"""add cart item created_at

Revision ID: b7c41f0d2e8a
Revises: 8c4d2e1f9a76
Create Date: 2026-12-13 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7c41f0d2e8a'
down_revision: Union[str, Sequence[str], None] = '8c4d2e1f9a76'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Track when a cart line was added so it keeps its position."""
    op.add_column(
        'cart_items',
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True),
    )

    # Existing lines have no recorded insertion time; backfill them in one go
    # so the id tie-breaker in the listing query keeps their order stable.
    op.execute("UPDATE cart_items SET created_at = now() WHERE created_at IS NULL")

    op.alter_column(
        'cart_items',
        'created_at',
        existing_type=sa.DateTime(timezone=True),
        nullable=False,
    )


def downgrade() -> None:
    """Drop the cart line timestamp."""
    op.drop_column('cart_items', 'created_at')
