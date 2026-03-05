"""Add recipe books, recipe book entries, and video/location to recipes

Revision ID: 20260302_0002
Revises: 20260302_0001
Create Date: 2026-03-02 12:00:00
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "20260302_0002"
down_revision: Union[str, None] = "20260302_0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add new columns to recipes
    op.add_column("recipes", sa.Column("video_path", sa.String(length=500), nullable=True))
    op.add_column("recipes", sa.Column("location_origin", sa.String(length=200), nullable=True))

    # Create recipe_books table
    op.create_table(
        "recipe_books",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("region", sa.String(length=100), nullable=False),
        sa.Column("cover_image_path", sa.String(length=500), nullable=True),
        sa.Column("created_by", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["created_by"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_recipe_books_id", "recipe_books", ["id"], unique=False)
    op.create_index("ix_recipe_books_region", "recipe_books", ["region"], unique=False)
    op.create_index("ix_recipe_books_created_at", "recipe_books", ["created_at"], unique=False)
    op.create_index("ix_recipe_books_created_by", "recipe_books", ["created_by"], unique=False)

    # Create recipe_book_entries table
    op.create_table(
        "recipe_book_entries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("recipe_book_id", sa.Integer(), nullable=False),
        sa.Column("recipe_id", sa.Integer(), nullable=False),
        sa.Column("location_origin", sa.String(length=200), nullable=True),
        sa.Column("video_path", sa.String(length=500), nullable=True),
        sa.Column("published_by", sa.Integer(), nullable=False),
        sa.Column("published_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["recipe_book_id"], ["recipe_books.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["recipe_id"], ["recipes.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["published_by"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_recipe_book_entries_id", "recipe_book_entries", ["id"], unique=False)
    op.create_index(
        "ix_recipe_book_entries_recipe_book_id",
        "recipe_book_entries",
        ["recipe_book_id"],
        unique=False,
    )
    op.create_index(
        "ix_recipe_book_entries_recipe_id", "recipe_book_entries", ["recipe_id"], unique=False
    )
    op.create_index(
        "ix_recipe_book_entries_published_by",
        "recipe_book_entries",
        ["published_by"],
        unique=False,
    )
    op.create_index(
        "ix_recipe_book_entries_published_at",
        "recipe_book_entries",
        ["published_at"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_recipe_book_entries_published_at", table_name="recipe_book_entries")
    op.drop_index("ix_recipe_book_entries_published_by", table_name="recipe_book_entries")
    op.drop_index("ix_recipe_book_entries_recipe_id", table_name="recipe_book_entries")
    op.drop_index("ix_recipe_book_entries_recipe_book_id", table_name="recipe_book_entries")
    op.drop_index("ix_recipe_book_entries_id", table_name="recipe_book_entries")
    op.drop_table("recipe_book_entries")

    op.drop_index("ix_recipe_books_created_by", table_name="recipe_books")
    op.drop_index("ix_recipe_books_created_at", table_name="recipe_books")
    op.drop_index("ix_recipe_books_region", table_name="recipe_books")
    op.drop_index("ix_recipe_books_id", table_name="recipe_books")
    op.drop_table("recipe_books")

    op.drop_column("recipes", "location_origin")
    op.drop_column("recipes", "video_path")
