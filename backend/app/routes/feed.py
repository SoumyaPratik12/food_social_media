from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.recipe import RecipeOut
from app.utils import crud, serializers

router = APIRouter(tags=["Feed"])


@router.get("/feed", response_model=list[RecipeOut])
def get_feed(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
) -> list[RecipeOut]:
    offset = (page - 1) * page_size
    recipes = crud.list_recipes(db, limit=page_size, offset=offset)
    return serializers.serialize_recipe_list(db, recipes)
