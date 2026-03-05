from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "mvp_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    bio: Mapped[str] = mapped_column(Text, default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    recipes = relationship("Recipe", back_populates="author", cascade="all, delete-orphan")
    recipe_books = relationship("RecipeBook", back_populates="creator")
    saved_recipe_books = relationship(
        "SavedRecipeBook", back_populates="user", cascade="all, delete-orphan"
    )


class Recipe(Base):
    __tablename__ = "mvp_recipes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("mvp_users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    ingredients: Mapped[list[dict[str, str]]] = mapped_column(JSON, nullable=False, default=list)
    steps: Mapped[list[dict[str, str | int]]] = mapped_column(JSON, nullable=False, default=list)
    image_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    prep_time: Mapped[int] = mapped_column(Integer, nullable=False)
    cook_time: Mapped[int] = mapped_column(Integer, nullable=False)
    difficulty: Mapped[str] = mapped_column(String(20), nullable=False)
    serving_size: Mapped[int] = mapped_column(Integer, nullable=False)
    category: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    occasion: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    cuisine_type: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    likes_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    authenticity_tag: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    author = relationship("User", back_populates="recipes")
    recipe_book_entries = relationship(
        "RecipeBookEntry", back_populates="recipe", cascade="all, delete-orphan"
    )


class RecipeBook(Base):
    __tablename__ = "mvp_recipe_books"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    creator_id: Mapped[int] = mapped_column(ForeignKey("mvp_users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    cuisine_or_theme: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    cover_image_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    likes_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    saves_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    creator = relationship("User", back_populates="recipe_books")
    entries = relationship(
        "RecipeBookEntry",
        back_populates="recipe_book",
        cascade="all, delete-orphan",
        order_by="RecipeBookEntry.position",
    )
    saves = relationship("SavedRecipeBook", back_populates="recipe_book", cascade="all, delete-orphan")


class RecipeBookEntry(Base):
    __tablename__ = "mvp_recipe_book_entries"
    __table_args__ = (
        UniqueConstraint("recipe_book_id", "recipe_id", name="uq_mvp_recipe_book_recipe"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    recipe_book_id: Mapped[int] = mapped_column(
        ForeignKey("mvp_recipe_books.id", ondelete="CASCADE"), index=True
    )
    recipe_id: Mapped[int] = mapped_column(ForeignKey("mvp_recipes.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    recipe_book = relationship("RecipeBook", back_populates="entries")
    recipe = relationship("Recipe", back_populates="recipe_book_entries")


class SavedRecipeBook(Base):
    __tablename__ = "mvp_saved_recipe_books"
    __table_args__ = (
        UniqueConstraint("recipe_book_id", "user_id", name="uq_mvp_recipe_book_save"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    recipe_book_id: Mapped[int] = mapped_column(
        ForeignKey("mvp_recipe_books.id", ondelete="CASCADE"), index=True
    )
    user_id: Mapped[int] = mapped_column(ForeignKey("mvp_users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    recipe_book = relationship("RecipeBook", back_populates="saves")
    user = relationship("User", back_populates="saved_recipe_books")
