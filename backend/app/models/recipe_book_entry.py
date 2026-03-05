from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class RecipeBookEntry(Base):
    __tablename__ = "recipe_book_entries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    recipe_book_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("recipe_books.id", ondelete="CASCADE"), nullable=False, index=True
    )
    recipe_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("recipes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    location_origin: Mapped[str | None] = mapped_column(String(200), nullable=True)
    video_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    published_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    published_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )

    recipe_book = relationship("RecipeBook", back_populates="entries")
    recipe = relationship("Recipe")
    publisher = relationship("User", foreign_keys=[published_by])
