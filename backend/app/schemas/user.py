from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    bio: str | None = None
    created_at: datetime
    is_following: bool = False


class PublicUser(BaseModel):
    id: int
    username: str


class UserProfileUpdate(BaseModel):
    bio: str | None = Field(default=None, max_length=500)
