from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.user import PublicUser


class LikeResponse(BaseModel):
    recipe_id: int
    like_count: int
    message: str


class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=1000)


class CommentOut(BaseModel):
    id: int
    user_id: int
    recipe_id: int
    content: str
    created_at: datetime
    user: PublicUser


class FollowResponse(BaseModel):
    follower_id: int
    following_id: int
    message: str
