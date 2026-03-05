from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.recipe import RecipeOut
from app.schemas.user import PublicUser


class RecipeBookOut(BaseModel):
    id: int
    title: str
    description: str
    region: str
    cover_image_url: str | None = None
    creator: PublicUser | None = None
    created_at: datetime
    entry_count: int = 0


class RecipeBookEntryOut(BaseModel):
    id: int
    recipe_book_id: int
    location_origin: str | None = None
    video_url: str | None = None
    publisher: PublicUser
    published_at: datetime
    recipe: RecipeOut


class RecipeBookDetailOut(RecipeBookOut):
    entries: list[RecipeBookEntryOut] = Field(default_factory=list)


class RecipeBookCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=2000)
    region: str = Field(min_length=1, max_length=100)
