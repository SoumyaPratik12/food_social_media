from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.social import CommentCreate, CommentOut, LikeResponse
from app.utils import crud, serializers

router = APIRouter(tags=["Social"])


@router.post("/recipes/{recipe_id}/like", response_model=LikeResponse)
def like_recipe(
    recipe_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> LikeResponse:
    recipe = crud.get_recipe_by_id(db, recipe_id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    created = crud.like_recipe(db, user_id=current_user.id, recipe_id=recipe_id)
    like_count = crud.count_recipe_likes(db, recipe_id)
    message = "Recipe liked" if created else "Recipe already liked"

    return LikeResponse(recipe_id=recipe_id, like_count=like_count, message=message)


@router.post("/recipes/{recipe_id}/comment", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
def comment_recipe(
    recipe_id: int,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CommentOut:
    recipe = crud.get_recipe_by_id(db, recipe_id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    content = payload.content.strip()
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Comment cannot be empty")

    comment = crud.create_comment(
        db=db,
        user_id=current_user.id,
        recipe_id=recipe_id,
        content=content,
    )
    return serializers.serialize_comment(comment)
