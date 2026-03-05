from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.recipe_book import RecipeBookCreate, RecipeBookDetailOut, RecipeBookOut
from app.utils import crud, serializers
from app.utils.files import save_video

router = APIRouter(tags=["Recipe Books"])


@router.get("/recipe-books", response_model=list[RecipeBookOut])
def list_recipe_books(db: Session = Depends(get_db)) -> list[RecipeBookOut]:
    books = crud.list_recipe_books(db)
    return [
        serializers.serialize_recipe_book(book, entry_count=crud.count_recipe_book_entries(db, book.id))
        for book in books
    ]


@router.post("/recipe-books", response_model=RecipeBookOut, status_code=status.HTTP_201_CREATED)
def create_recipe_book(
    payload: RecipeBookCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> RecipeBookOut:
    book = crud.create_recipe_book(
        db=db,
        title=payload.title.strip(),
        description=payload.description.strip(),
        region=payload.region.strip(),
        created_by=current_user.id,
    )
    return serializers.serialize_recipe_book(book, entry_count=0)


@router.get("/recipe-books/{book_id}", response_model=RecipeBookDetailOut)
def get_recipe_book(book_id: int, db: Session = Depends(get_db)) -> RecipeBookDetailOut:
    book = crud.get_recipe_book_by_id(db, book_id)
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe book not found")
    return serializers.serialize_recipe_book_detail(db, book)


@router.post(
    "/recipe-books/{book_id}/publish",
    response_model=RecipeBookDetailOut,
    status_code=status.HTTP_201_CREATED,
)
def publish_to_recipe_book(
    book_id: int,
    recipe_id: int = Form(...),
    location_origin: Optional[str] = Form(default=None),
    video: Optional[UploadFile] = File(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> RecipeBookDetailOut:
    book = crud.get_recipe_book_by_id(db, book_id)
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe book not found")

    recipe = crud.get_recipe_by_id(db, recipe_id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    if recipe.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only publish your own recipes",
        )

    clean_location = location_origin.strip() if location_origin and location_origin.strip() else None
    if clean_location and len(clean_location) > 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Location origin is too long"
        )

    video_path = save_video(video) if video and video.filename else None

    crud.create_recipe_book_entry(
        db=db,
        recipe_book_id=book_id,
        recipe_id=recipe_id,
        published_by=current_user.id,
        location_origin=clean_location,
        video_path=video_path,
    )

    return serializers.serialize_recipe_book_detail(db, book)
