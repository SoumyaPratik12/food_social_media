from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.social import CommentOut


class RecipeOut(BaseModel):
    id: int
    user_id: int
    author_username: str
    title: str
    description: str
    ingredients: list[str]
    steps: list[str]
    image_url: str | None = None
    video_url: str | None = None
    location_origin: str | None = None
    created_at: datetime
    like_count: int
    comment_count: int


class RecipeDetailOut(RecipeOut):
    comments: list[CommentOut] = Field(default_factory=list)
