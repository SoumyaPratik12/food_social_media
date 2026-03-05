from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, get_optional_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.recipe import RecipeOut
from app.schemas.social import FollowResponse
from app.schemas.user import UserOut
from app.utils import crud, serializers

router = APIRouter(tags=["Users"])


@router.get("/users/{user_id}", response_model=UserOut)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> UserOut:
    user = crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    is_following = False
    if current_user and current_user.id != user_id:
        is_following = crud.get_follow(db, follower_id=current_user.id, following_id=user_id) is not None

    user_out = UserOut.model_validate(user)
    return user_out.model_copy(update={"is_following": is_following})


@router.get("/users/{user_id}/recipes", response_model=list[RecipeOut])
def get_user_recipes(user_id: int, db: Session = Depends(get_db)) -> list[RecipeOut]:
    user = crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    recipes = crud.list_user_recipes(db, user_id)
    return serializers.serialize_recipe_list(db, recipes)


@router.post("/follow/{user_id}", response_model=FollowResponse)
def follow_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FollowResponse:
    if current_user.id == user_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot follow yourself")

    user_to_follow = crud.get_user_by_id(db, user_id)
    if not user_to_follow:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    follow = crud.create_follow(db, follower_id=current_user.id, following_id=user_id)
    if not follow:
        return FollowResponse(
            follower_id=current_user.id,
            following_id=user_id,
            message="Already following this user",
        )

    return FollowResponse(
        follower_id=current_user.id,
        following_id=user_id,
        message="User followed successfully",
    )


@router.delete("/follow/{user_id}", response_model=FollowResponse)
def unfollow_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FollowResponse:
    if current_user.id == user_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot unfollow yourself")

    user_to_unfollow = crud.get_user_by_id(db, user_id)
    if not user_to_unfollow:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    deleted = crud.delete_follow(db, follower_id=current_user.id, following_id=user_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You are not following this user")

    return FollowResponse(
        follower_id=current_user.id,
        following_id=user_id,
        message="User unfollowed successfully",
    )
