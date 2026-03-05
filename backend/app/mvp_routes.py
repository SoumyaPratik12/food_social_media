import json
import os
import random
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from app.database import get_db
from app.mvp_models import Recipe, RecipeBook, RecipeBookEntry, SavedRecipeBook, User
from app.mvp_schemas import (
    CookingModeOut,
    LikeOut,
    MenuBuilderIn,
    MenuBuilderOut,
    RecipeBookCreateIn,
    RecipeBookDetailOut,
    RecipeBookLikeOut,
    RecipeBookOut,
    RecipeBookRecipeAddIn,
    RecipeBookRecipeOut,
    RecipeBookReorderIn,
    RecipeBookSaveIn,
    RecipeBookSaveOut,
    RecipeBookUpdateIn,
    RecipeCreateIn,
    RecipeDetailOut,
    RecipeIngredientSearchOut,
    RecipeListOut,
    UserProfileOut,
)

router = APIRouter(tags=["MVP"])

UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def to_recipe_out(recipe: Recipe) -> RecipeListOut:
    return RecipeListOut(
        id=recipe.id,
        user_id=recipe.user_id,
        title=recipe.title,
        description=recipe.description,
        ingredients=recipe.ingredients or [],
        steps=recipe.steps or [],
        image_path=recipe.image_path,
        prep_time=recipe.prep_time,
        cook_time=recipe.cook_time,
        difficulty=recipe.difficulty,
        serving_size=recipe.serving_size,
        category=recipe.category,
        occasion=recipe.occasion,
        cuisine_type=recipe.cuisine_type,
        likes_count=recipe.likes_count,
        authenticity_tag=recipe.authenticity_tag,
        created_at=recipe.created_at,
        author_name=recipe.author.username if recipe.author else "Unknown",
    )


def _to_recipe_book_out(book: RecipeBook, total_recipes: int | None = None) -> RecipeBookOut:
    entry_count = total_recipes if total_recipes is not None else len(book.entries or [])
    return RecipeBookOut(
        id=book.id,
        creator_id=book.creator_id,
        creator_name=book.creator.username if book.creator else "Unknown",
        title=book.title,
        description=book.description,
        cuisine_or_theme=book.cuisine_or_theme,
        cover_image_path=book.cover_image_path,
        likes_count=book.likes_count,
        saves_count=book.saves_count,
        total_recipes=entry_count,
        created_at=book.created_at,
    )


def _get_recipe_book_or_404(db: Session, book_id: int) -> RecipeBook:
    book = db.query(RecipeBook).filter(RecipeBook.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe book not found")
    return book


def _ensure_book_owner(book: RecipeBook, creator_id: int) -> None:
    if book.creator_id != creator_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can modify this recipe book",
        )


def _to_recipe_book_detail_out(book: RecipeBook) -> RecipeBookDetailOut:
    recipes: list[RecipeBookRecipeOut] = []
    for entry in sorted(book.entries or [], key=lambda item: item.position):
        if not entry.recipe:
            continue
        recipes.append(
            RecipeBookRecipeOut(
                position=entry.position,
                recipe=to_recipe_out(entry.recipe),
            )
        )
    return RecipeBookDetailOut(**_to_recipe_book_out(book, total_recipes=len(recipes)).model_dump(), recipes=recipes)


def _apply_recipe_filters(
    query,
    category: str | None = None,
    occasion: str | None = None,
    cuisine_type: str | None = None,
):
    if category:
        query = query.filter(func.lower(Recipe.category) == category.strip().lower())
    if occasion:
        query = query.filter(func.lower(Recipe.occasion) == occasion.strip().lower())
    if cuisine_type:
        query = query.filter(func.lower(Recipe.cuisine_type) == cuisine_type.strip().lower())
    return query


def _parse_ingredient_items(items: str) -> list[str]:
    parsed_items = [item.strip().lower() for item in items.split(",") if item.strip()]
    if not parsed_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="items must contain at least one ingredient name",
        )
    unique_items: list[str] = []
    seen = set()
    for item in parsed_items:
        if item not in seen:
            unique_items.append(item)
            seen.add(item)
    if len(unique_items) > 20:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="items cannot contain more than 20 ingredients",
        )
    return unique_items


def _search_recipe_ids_by_ingredients(
    db: Session,
    ingredients: list[str],
    limit: int,
    offset: int,
) -> list[tuple[int, int]]:
    if not ingredients:
        return []

    bind = db.get_bind()
    dialect = bind.dialect.name if bind else "sqlite"
    placeholders = ", ".join([f":item_{index}" for index in range(len(ingredients))])
    params = {f"item_{index}": value for index, value in enumerate(ingredients)}
    params["item_count"] = len(ingredients)
    params["limit"] = limit
    params["offset"] = offset

    if dialect == "sqlite":
        query = text(
            f"""
            SELECT
                r.id AS recipe_id,
                SUM(
                    CASE
                        WHEN lower(json_extract(j.value, '$.name')) IN ({placeholders}) THEN 1
                        ELSE 0
                    END
                ) AS match_count
            FROM mvp_recipes AS r
            JOIN json_each(r.ingredients) AS j
            GROUP BY r.id
            HAVING COUNT(
                DISTINCT CASE
                    WHEN lower(json_extract(j.value, '$.name')) IN ({placeholders})
                    THEN lower(json_extract(j.value, '$.name'))
                END
            ) = :item_count
            ORDER BY match_count DESC, r.created_at DESC
            LIMIT :limit OFFSET :offset
            """
        )
    else:
        query = text(
            f"""
            SELECT
                r.id AS recipe_id,
                SUM(
                    CASE
                        WHEN lower(jsonb_extract_path_text(j.value, 'name')) IN ({placeholders}) THEN 1
                        ELSE 0
                    END
                ) AS match_count
            FROM mvp_recipes AS r
            JOIN LATERAL jsonb_array_elements(r.ingredients::jsonb) AS j(value) ON TRUE
            GROUP BY r.id
            HAVING COUNT(
                DISTINCT CASE
                    WHEN lower(jsonb_extract_path_text(j.value, 'name')) IN ({placeholders})
                    THEN lower(jsonb_extract_path_text(j.value, 'name'))
                END
            ) = :item_count
            ORDER BY match_count DESC, r.created_at DESC
            LIMIT :limit OFFSET :offset
            """
        )

    rows = db.execute(query, params).mappings().all()
    return [(int(row["recipe_id"]), int(row["match_count"])) for row in rows]


def _recipe_matches_diet(recipe: Recipe, diet: str) -> bool:
    diet_key = diet.strip().lower()
    ingredient_names = [
        str(item.get("name", "")).strip().lower()
        for item in (recipe.ingredients or [])
        if isinstance(item, dict)
    ]
    text_blob = " ".join(ingredient_names)

    non_veg_keywords = {
        "chicken",
        "mutton",
        "beef",
        "fish",
        "prawn",
        "shrimp",
        "egg",
        "meat",
        "lamb",
    }
    dairy_keywords = {"milk", "cream", "paneer", "cheese", "yogurt", "curd", "butter", "ghee"}

    has_non_veg = any(keyword in text_blob for keyword in non_veg_keywords)
    has_dairy = any(keyword in text_blob for keyword in dairy_keywords)

    if diet_key in {"vegetarian", "veg"}:
        return not has_non_veg
    if diet_key == "vegan":
        return not has_non_veg and not has_dairy
    if diet_key in {"non-vegetarian", "non vegetarian", "nonveg", "non-veg"}:
        return has_non_veg
    return True


def _pick_menu_recipe(
    pool: list[Recipe],
    selected_ids: set[int],
    guests: int,
) -> Recipe | None:
    candidates = [recipe for recipe in pool if recipe.id not in selected_ids]
    if not candidates:
        return None
    guest_ready = [recipe for recipe in candidates if recipe.serving_size >= guests]
    choices = guest_ready or candidates
    picked = random.choice(choices)
    selected_ids.add(picked.id)
    return picked


@router.get("/recipes", response_model=list[RecipeListOut])
def list_recipes(
    category: str | None = Query(default=None),
    occasion: str | None = Query(default=None),
    cuisine_type: str | None = Query(default=None),
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[RecipeListOut]:
    query = db.query(Recipe).order_by(Recipe.created_at.desc())
    query = _apply_recipe_filters(
        query=query,
        category=category,
        occasion=occasion,
        cuisine_type=cuisine_type,
    )
    recipes = query.offset(offset).limit(limit).all()
    return [to_recipe_out(recipe) for recipe in recipes]


@router.get("/feed", response_model=list[RecipeListOut])
def get_feed(
    category: str | None = Query(default=None),
    occasion: str | None = Query(default=None),
    cuisine_type: str | None = Query(default=None),
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[RecipeListOut]:
    query = db.query(Recipe).order_by(Recipe.created_at.desc())
    query = _apply_recipe_filters(
        query=query,
        category=category,
        occasion=occasion,
        cuisine_type=cuisine_type,
    )
    recipes = query.offset(offset).limit(limit).all()
    return [to_recipe_out(recipe) for recipe in recipes]


@router.get("/recipes/{recipe_id}", response_model=RecipeDetailOut)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)) -> RecipeDetailOut:
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")
    return RecipeDetailOut(**to_recipe_out(recipe).model_dump())


@router.get("/recipes/{recipe_id}/cooking-mode", response_model=CookingModeOut)
def get_cooking_mode(recipe_id: int, db: Session = Depends(get_db)) -> CookingModeOut:
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")
    return CookingModeOut(
        steps=recipe.steps or [],
        prep_time=recipe.prep_time,
        cook_time=recipe.cook_time,
        serving_size=recipe.serving_size,
    )


@router.get("/search", response_model=list[RecipeListOut])
def search_recipes(
    q: str = Query(default=""),
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[RecipeListOut]:
    clean_q = q.strip()
    query = db.query(Recipe).order_by(Recipe.created_at.desc())
    if clean_q:
        query = query.filter(Recipe.title.ilike(f"%{clean_q}%"))
    recipes = query.offset(offset).limit(limit).all()
    return [to_recipe_out(recipe) for recipe in recipes]


@router.get("/search-by-ingredients", response_model=list[RecipeIngredientSearchOut])
def search_by_ingredients(
    items: str = Query(..., description="Comma-separated ingredient names"),
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[RecipeIngredientSearchOut]:
    ingredient_items = _parse_ingredient_items(items)
    ranked_ids = _search_recipe_ids_by_ingredients(
        db=db,
        ingredients=ingredient_items,
        limit=limit,
        offset=offset,
    )
    if not ranked_ids:
        return []

    recipe_ids = [recipe_id for recipe_id, _ in ranked_ids]
    recipe_map = {
        recipe.id: recipe
        for recipe in db.query(Recipe).filter(Recipe.id.in_(recipe_ids)).all()
    }

    results: list[RecipeIngredientSearchOut] = []
    for recipe_id, match_count in ranked_ids:
        recipe = recipe_map.get(recipe_id)
        if not recipe:
            continue
        recipe_payload = to_recipe_out(recipe).model_dump()
        results.append(RecipeIngredientSearchOut(**recipe_payload, match_count=match_count))
    return results


@router.get("/users/{user_id}", response_model=UserProfileOut)
def get_user_profile(user_id: int, db: Session = Depends(get_db)) -> UserProfileOut:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    recipes = (
        db.query(Recipe)
        .filter(Recipe.user_id == user_id)
        .order_by(Recipe.created_at.desc())
        .all()
    )
    return UserProfileOut(
        id=user.id,
        username=user.username,
        bio=user.bio,
        created_at=user.created_at,
        recipes=[to_recipe_out(recipe) for recipe in recipes],
    )


@router.post("/recipes/{recipe_id}/like", response_model=LikeOut)
def like_recipe(recipe_id: int, db: Session = Depends(get_db)) -> LikeOut:
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")
    recipe.likes_count += 1
    db.commit()
    db.refresh(recipe)
    return LikeOut(recipe_id=recipe.id, likes_count=recipe.likes_count, message="Recipe liked")


@router.post("/recipes", response_model=RecipeListOut, status_code=status.HTTP_201_CREATED)
async def create_recipe(
    title: str = Form(...),
    description: str = Form(...),
    ingredients: str = Form(...),
    steps: str = Form(...),
    prep_time: int = Form(...),
    cook_time: int = Form(...),
    difficulty: str = Form(...),
    serving_size: int = Form(...),
    category: str = Form(...),
    occasion: str = Form(...),
    cuisine_type: str = Form(...),
    authenticity_tag: bool | None = Form(default=None),
    user_id: int = Form(...),
    image: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
) -> RecipeListOut:
    try:
        payload = RecipeCreateIn(
            user_id=user_id,
            title=title,
            description=description,
            ingredients=json.loads(ingredients),
            steps=json.loads(steps),
            prep_time=prep_time,
            cook_time=cook_time,
            difficulty=difficulty,
            serving_size=serving_size,
            category=category,
            occasion=occasion,
            cuisine_type=cuisine_type,
            authenticity_tag=authenticity_tag,
        )
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid recipe payload") from exc

    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    image_path = None
    if image and image.filename:
        extension = os.path.splitext(image.filename)[1].lower()
        if extension not in {".jpg", ".jpeg", ".png", ".webp"}:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported image type")
        file_name = f"{uuid.uuid4().hex}{extension}"
        target = UPLOAD_DIR / file_name
        target.write_bytes(await image.read())
        image_path = f"/uploads/{file_name}"

    recipe = Recipe(
        user_id=payload.user_id,
        title=payload.title,
        description=payload.description,
        ingredients=[item.model_dump() for item in payload.ingredients],
        steps=[item.model_dump() for item in payload.steps],
        prep_time=payload.prep_time,
        cook_time=payload.cook_time,
        difficulty=payload.difficulty,
        serving_size=payload.serving_size,
        category=payload.category,
        occasion=payload.occasion,
        cuisine_type=payload.cuisine_type,
        authenticity_tag=payload.authenticity_tag,
        image_path=image_path,
        likes_count=0,
    )
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return to_recipe_out(recipe)


@router.get("/recipe-books", response_model=list[RecipeBookOut])
def list_recipe_books(
    cuisine_or_theme: str | None = Query(default=None),
    creator_id: int | None = Query(default=None, ge=1),
    section: str | None = Query(default=None, pattern="^(featured|trending|regional|creator)$"),
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[RecipeBookOut]:
    query = db.query(RecipeBook)

    if cuisine_or_theme:
        query = query.filter(RecipeBook.cuisine_or_theme.ilike(f"%{cuisine_or_theme.strip()}%"))
    if creator_id:
        query = query.filter(RecipeBook.creator_id == creator_id)

    if section == "featured":
        query = query.order_by((RecipeBook.likes_count + RecipeBook.saves_count).desc(), RecipeBook.created_at.desc())
    elif section == "trending":
        query = query.order_by(RecipeBook.saves_count.desc(), RecipeBook.likes_count.desc(), RecipeBook.created_at.desc())
    elif section == "regional":
        query = query.filter(RecipeBook.cuisine_or_theme.ilike("%indian%")).order_by(RecipeBook.created_at.desc())
    else:
        query = query.order_by(RecipeBook.created_at.desc())

    books = query.offset(offset).limit(limit).all()
    return [_to_recipe_book_out(book) for book in books]


@router.get("/recipe-books/{book_id}", response_model=RecipeBookDetailOut)
def get_recipe_book(book_id: int, db: Session = Depends(get_db)) -> RecipeBookDetailOut:
    book = _get_recipe_book_or_404(db, book_id)
    return _to_recipe_book_detail_out(book)


@router.post("/recipe-books", response_model=RecipeBookOut, status_code=status.HTTP_201_CREATED)
def create_recipe_book(payload: RecipeBookCreateIn, db: Session = Depends(get_db)) -> RecipeBookOut:
    user = db.query(User).filter(User.id == payload.creator_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Creator not found")

    book = RecipeBook(
        creator_id=payload.creator_id,
        title=payload.title,
        description=payload.description,
        cuisine_or_theme=payload.cuisine_or_theme,
        cover_image_path=payload.cover_image_path,
        likes_count=0,
        saves_count=0,
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return _to_recipe_book_out(book, total_recipes=0)


@router.patch("/recipe-books/{book_id}", response_model=RecipeBookOut)
def update_recipe_book(
    book_id: int,
    payload: RecipeBookUpdateIn,
    db: Session = Depends(get_db),
) -> RecipeBookOut:
    book = _get_recipe_book_or_404(db, book_id)
    _ensure_book_owner(book, payload.creator_id)

    if payload.title is not None:
        book.title = payload.title
    if payload.description is not None:
        book.description = payload.description
    if payload.cuisine_or_theme is not None:
        book.cuisine_or_theme = payload.cuisine_or_theme
    if payload.cover_image_path is not None:
        book.cover_image_path = payload.cover_image_path

    db.commit()
    db.refresh(book)
    return _to_recipe_book_out(book)


@router.post("/recipe-books/{book_id}/recipes", response_model=RecipeBookDetailOut, status_code=status.HTTP_201_CREATED)
def add_recipe_to_recipe_book(
    book_id: int,
    payload: RecipeBookRecipeAddIn,
    db: Session = Depends(get_db),
) -> RecipeBookDetailOut:
    book = _get_recipe_book_or_404(db, book_id)
    _ensure_book_owner(book, payload.creator_id)

    recipe = db.query(Recipe).filter(Recipe.id == payload.recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    duplicate = (
        db.query(RecipeBookEntry)
        .filter(
            RecipeBookEntry.recipe_book_id == book_id,
            RecipeBookEntry.recipe_id == payload.recipe_id,
        )
        .first()
    )
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Recipe already exists in this book")

    existing_entries = (
        db.query(RecipeBookEntry)
        .filter(RecipeBookEntry.recipe_book_id == book_id)
        .order_by(RecipeBookEntry.position.asc())
        .all()
    )
    next_position = len(existing_entries) + 1
    target_position = payload.position if payload.position else next_position
    target_position = max(1, min(target_position, next_position))

    for entry in reversed(existing_entries):
        if entry.position >= target_position:
            entry.position += 1

    db.add(
        RecipeBookEntry(
            recipe_book_id=book_id,
            recipe_id=payload.recipe_id,
            position=target_position,
        )
    )
    db.commit()
    db.refresh(book)
    return _to_recipe_book_detail_out(book)


@router.delete("/recipe-books/{book_id}/recipes/{recipe_id}", response_model=RecipeBookDetailOut)
def remove_recipe_from_recipe_book(
    book_id: int,
    recipe_id: int,
    creator_id: int = Query(..., ge=1),
    db: Session = Depends(get_db),
) -> RecipeBookDetailOut:
    book = _get_recipe_book_or_404(db, book_id)
    _ensure_book_owner(book, creator_id)

    entry = (
        db.query(RecipeBookEntry)
        .filter(
            RecipeBookEntry.recipe_book_id == book_id,
            RecipeBookEntry.recipe_id == recipe_id,
        )
        .first()
    )
    if not entry:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe entry not found in this book")

    removed_position = entry.position
    db.delete(entry)
    db.flush()

    trailing_entries = (
        db.query(RecipeBookEntry)
        .filter(
            RecipeBookEntry.recipe_book_id == book_id,
            RecipeBookEntry.position > removed_position,
        )
        .all()
    )
    for item in trailing_entries:
        item.position -= 1

    db.commit()
    db.refresh(book)
    return _to_recipe_book_detail_out(book)


@router.patch("/recipe-books/{book_id}/reorder", response_model=RecipeBookDetailOut)
def reorder_recipe_book_recipes(
    book_id: int,
    payload: RecipeBookReorderIn,
    db: Session = Depends(get_db),
) -> RecipeBookDetailOut:
    book = _get_recipe_book_or_404(db, book_id)
    _ensure_book_owner(book, payload.creator_id)

    if len(set(payload.recipe_ids)) != len(payload.recipe_ids):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="recipe_ids cannot contain duplicates")

    entries = db.query(RecipeBookEntry).filter(RecipeBookEntry.recipe_book_id == book_id).all()
    current_ids = {entry.recipe_id for entry in entries}
    provided_ids = set(payload.recipe_ids)
    if current_ids != provided_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="recipe_ids must contain all recipes currently in the book",
        )

    entry_map = {entry.recipe_id: entry for entry in entries}
    for position, recipe_id in enumerate(payload.recipe_ids, start=1):
        entry_map[recipe_id].position = position

    db.commit()
    db.refresh(book)
    return _to_recipe_book_detail_out(book)


@router.post("/recipe-books/{book_id}/save", response_model=RecipeBookSaveOut)
def save_recipe_book(
    book_id: int,
    payload: RecipeBookSaveIn,
    db: Session = Depends(get_db),
) -> RecipeBookSaveOut:
    book = _get_recipe_book_or_404(db, book_id)

    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    existing = (
        db.query(SavedRecipeBook)
        .filter(
            SavedRecipeBook.recipe_book_id == book_id,
            SavedRecipeBook.user_id == payload.user_id,
        )
        .first()
    )

    if existing:
        db.delete(existing)
        book.saves_count = max(0, book.saves_count - 1)
        message = "Recipe book unsaved"
    else:
        db.add(SavedRecipeBook(recipe_book_id=book_id, user_id=payload.user_id))
        book.saves_count += 1
        message = "Recipe book saved"

    db.commit()
    db.refresh(book)
    return RecipeBookSaveOut(
        recipe_book_id=book.id,
        saves_count=book.saves_count,
        message=message,
    )


@router.post("/recipe-books/{book_id}/like", response_model=RecipeBookLikeOut)
def like_recipe_book(book_id: int, db: Session = Depends(get_db)) -> RecipeBookLikeOut:
    book = _get_recipe_book_or_404(db, book_id)
    book.likes_count += 1
    db.commit()
    db.refresh(book)
    return RecipeBookLikeOut(
        recipe_book_id=book.id,
        likes_count=book.likes_count,
        message="Recipe book liked",
    )


@router.get("/recipe-books/{book_id}/recipes/{recipe_id}/cooking-mode", response_model=CookingModeOut)
def get_recipe_book_cooking_mode(book_id: int, recipe_id: int, db: Session = Depends(get_db)) -> CookingModeOut:
    entry = (
        db.query(RecipeBookEntry)
        .filter(
            RecipeBookEntry.recipe_book_id == book_id,
            RecipeBookEntry.recipe_id == recipe_id,
        )
        .first()
    )
    if not entry or not entry.recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found in this book")

    recipe = entry.recipe
    return CookingModeOut(
        steps=recipe.steps or [],
        prep_time=recipe.prep_time,
        cook_time=recipe.cook_time,
        serving_size=recipe.serving_size,
    )


@router.post("/menu-builder", response_model=MenuBuilderOut)
def build_menu(payload: MenuBuilderIn, db: Session = Depends(get_db)) -> MenuBuilderOut:
    query = db.query(Recipe)
    if payload.occasion:
        query = query.filter(func.lower(Recipe.occasion) == payload.occasion.strip().lower())
    recipes = query.all()
    filtered = [recipe for recipe in recipes if _recipe_matches_diet(recipe, payload.diet)]
    if not filtered:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No recipes found for the selected filters",
        )

    starter_pool = [recipe for recipe in filtered if recipe.category in {"Breakfast", "Lunch"}]
    main_pool = [recipe for recipe in filtered if recipe.category in {"Dinner", "Lunch"}]
    dessert_pool = [recipe for recipe in filtered if recipe.category == "Dessert"]

    selected_ids: set[int] = set()
    starter = _pick_menu_recipe(starter_pool, selected_ids, payload.guests)
    main = _pick_menu_recipe(main_pool, selected_ids, payload.guests)
    dessert = _pick_menu_recipe(dessert_pool, selected_ids, payload.guests)

    if not starter or not main or not dessert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insufficient recipes to build a complete menu for the selected filters",
        )

    return MenuBuilderOut(
        starter=to_recipe_out(starter),
        main=to_recipe_out(main),
        dessert=to_recipe_out(dessert),
    )
