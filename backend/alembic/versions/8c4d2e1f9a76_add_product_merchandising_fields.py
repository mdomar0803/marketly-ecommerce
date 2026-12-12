"""add product merchandising fields

Revision ID: 8c4d2e1f9a76
Revises: c7d1a2b3f4e5
Create Date: 2026-12-12 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '8c4d2e1f9a76'
down_revision: Union[str, Sequence[str], None] = 'c7d1a2b3f4e5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add fields used by the storefront home page."""
    op.add_column(
        'products',
        sa.Column('brand', sa.String(length=100), nullable=True),
    )
    op.add_column(
        'products',
        sa.Column('original_price', sa.Float(), nullable=True),
    )

    op.add_column(
        'products',
        sa.Column(
            'rating', sa.Float(), nullable=False, server_default=sa.text('0')
        ),
    )
    op.add_column(
        'products',
        sa.Column(
            'review_count', sa.Integer(), nullable=False, server_default=sa.text('0')
        ),
    )
    op.add_column(
        'products',
        sa.Column(
            'sold_count', sa.Integer(), nullable=False, server_default=sa.text('0')
        ),
    )
    op.add_column(
        'products',
        sa.Column(
            'is_featured', sa.Boolean(), nullable=False, server_default=sa.false()
        ),
    )
    op.add_column(
        'products',
        sa.Column(
            'is_trending', sa.Boolean(), nullable=False, server_default=sa.false()
        ),
    )

    # Let the application defaults own these values from now on.
    op.alter_column('products', 'rating', server_default=None)
    op.alter_column('products', 'review_count', server_default=None)
    op.alter_column('products', 'sold_count', server_default=None)
    op.alter_column('products', 'is_featured', server_default=None)
    op.alter_column('products', 'is_trending', server_default=None)


def downgrade() -> None:
    """Remove the storefront home page fields."""
    op.drop_column('products', 'is_trending')
    op.drop_column('products', 'is_featured')
    op.drop_column('products', 'sold_count')
    op.drop_column('products', 'review_count')
    op.drop_column('products', 'rating')
    op.drop_column('products', 'original_price')
    op.drop_column('products', 'brand')
