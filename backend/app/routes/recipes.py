import json
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.recipe import RecipeDetailOut, RecipeOut
from app.utils import crud, serializers
from app.utils.files import save_image, save_video

router = APIRouter(tags=["Recipes"])


def _parse_string_list(raw_value: str, field_name: str) -> list[str]:
    try:
        parsed = json.loads(raw_value)
    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid JSON for {field_name}",
        ) from exc

    if not isinstance(parsed, list) or not all(isinstance(item, str) for item in parsed):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{field_name} must be a JSON array of strings",
        )

    cleaned = [item.strip() for item in parsed if item.strip()]
    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{field_name} cannot be empty",
        )
    if len(cleaned) > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{field_name} cannot have more than 100 items",
        )
    if any(len(item) > 300 for item in cleaned):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Each {field_name} item must be 300 characters or less",
        )

    return cleaned


@router.post("/recipes", response_model=RecipeOut, status_code=status.HTTP_201_CREATED)
def create_recipe(
    title: str = Form(...),
    description: str = Form(...),
    ingredients: str = Form(...),
    steps: str = Form(...),
    image: UploadFile = File(...),
    video: Optional[UploadFile] = File(default=None),
    location_origin: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> RecipeOut:
    clean_title = title.strip()
    clean_description = description.strip()
    if not clean_title:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Title cannot be empty")
    if not clean_description:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Description cannot be empty")
    if len(clean_title) > 200:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Title is too long")
    if len(clean_description) > 5000:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Description is too long")

    clean_location = location_origin.strip() if location_origin and location_origin.strip() else None
    if clean_location and len(clean_location) > 200:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Location origin is too long")

    ingredients_list = _parse_string_list(ingredients, "ingredients")
    steps_list = _parse_string_list(steps, "steps")

    image_path = save_image(image)
    video_path = save_video(video) if video and video.filename else None

    recipe = crud.create_recipe(
        db=db,
        user_id=current_user.id,
        title=clean_title,
        description=clean_description,
        ingredients=ingredients_list,
        steps=steps_list,
        image_path=image_path,
        video_path=video_path,
        location_origin=clean_location,
    )
    return serializers.serialize_recipe(
        recipe=recipe,
        like_count=0,
        comment_count=0,
    )


@router.get("/recipes", response_model=list[RecipeOut])
def get_recipes(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
) -> list[RecipeOut]:
    offset = (page - 1) * page_size
    recipes = crud.list_recipes(db, limit=page_size, offset=offset)
    return serializers.serialize_recipe_list(db, recipes)


@router.get("/recipes/{recipe_id}", response_model=RecipeDetailOut)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)) -> RecipeDetailOut:
    recipe = crud.get_recipe_by_id(db, recipe_id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    return serializers.serialize_recipe_detail(db, recipe)
