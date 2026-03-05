from datetime import datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.security import get_password_hash
from app.models.comment import Comment
from app.models.follow import Follow
from app.models.like import Like
from app.models.recipe import Recipe
from app.models.recipe_book import RecipeBook
from app.models.recipe_book_entry import RecipeBookEntry
from app.models.user import User


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def get_user_by_username(db: Session, username: str) -> User | None:
    return db.query(User).filter(User.username == username).first()


def create_user(db: Session, username: str, email: str, password: str, bio: str | None = None) -> User:
    user = User(
        username=username,
        email=email,
        password_hash=get_password_hash(password),
        bio=bio,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def list_user_recipes(db: Session, user_id: int) -> list[Recipe]:
    return (
        db.query(Recipe)
        .filter(Recipe.user_id == user_id)
        .order_by(Recipe.created_at.desc())
        .all()
    )


def get_follow(db: Session, follower_id: int, following_id: int) -> Follow | None:
    return (
        db.query(Follow)
        .filter(Follow.follower_id == follower_id, Follow.following_id == following_id)
        .first()
    )


def create_follow(db: Session, follower_id: int, following_id: int) -> Follow | None:
    existing = get_follow(db, follower_id=follower_id, following_id=following_id)
    if existing:
        return None

    follow = Follow(follower_id=follower_id, following_id=following_id)
    db.add(follow)
    db.commit()
    return follow


def delete_follow(db: Session, follower_id: int, following_id: int) -> bool:
    follow = get_follow(db, follower_id=follower_id, following_id=following_id)
    if not follow:
        return False
    db.delete(follow)
    db.commit()
    return True


def create_recipe(
    db: Session,
    user_id: int,
    title: str,
    description: str,
    ingredients: list[str],
    steps: list[str],
    image_path: str,
    video_path: str | None = None,
    location_origin: str | None = None,
) -> Recipe:
    recipe = Recipe(
        user_id=user_id,
        title=title,
        description=description,
        ingredients=ingredients,
        steps=steps,
        image_path=image_path,
        video_path=video_path,
        location_origin=location_origin,
    )
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return recipe


def get_recipe_by_id(db: Session, recipe_id: int) -> Recipe | None:
    return db.query(Recipe).filter(Recipe.id == recipe_id).first()


def list_recipes(db: Session, limit: int = 10, offset: int = 0) -> list[Recipe]:
    return (
        db.query(Recipe)
        .order_by(Recipe.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def count_recipe_likes(db: Session, recipe_id: int) -> int:
    return (
        db.query(func.count(Like.id))
        .filter(Like.recipe_id == recipe_id)
        .scalar()
        or 0
    )


def count_recipe_comments(db: Session, recipe_id: int) -> int:
    return (
        db.query(func.count(Comment.id))
        .filter(Comment.recipe_id == recipe_id)
        .scalar()
        or 0
    )


def like_recipe(db: Session, user_id: int, recipe_id: int) -> bool:
    existing = db.query(Like).filter(Like.user_id == user_id, Like.recipe_id == recipe_id).first()
    if existing:
        return False

    like = Like(user_id=user_id, recipe_id=recipe_id)
    db.add(like)
    db.commit()
    return True


def create_comment(db: Session, user_id: int, recipe_id: int, content: str) -> Comment:
    comment = Comment(user_id=user_id, recipe_id=recipe_id, content=content)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


def list_recipe_comments(db: Session, recipe_id: int) -> list[Comment]:
    return (
        db.query(Comment)
        .filter(Comment.recipe_id == recipe_id)
        .order_by(Comment.created_at.desc())
        .all()
    )


# ── Recipe Book CRUD ──────────────────────────────────────────────────────────

def list_recipe_books(db: Session) -> list[RecipeBook]:
    return db.query(RecipeBook).order_by(RecipeBook.region, RecipeBook.title).all()


def get_recipe_book_by_id(db: Session, book_id: int) -> RecipeBook | None:
    return db.query(RecipeBook).filter(RecipeBook.id == book_id).first()


def create_recipe_book(
    db: Session,
    title: str,
    description: str,
    region: str,
    created_by: int | None = None,
    cover_image_path: str | None = None,
) -> RecipeBook:
    book = RecipeBook(
        title=title,
        description=description,
        region=region,
        created_by=created_by,
        cover_image_path=cover_image_path,
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


def count_recipe_book_entries(db: Session, book_id: int) -> int:
    return (
        db.query(func.count(RecipeBookEntry.id))
        .filter(RecipeBookEntry.recipe_book_id == book_id)
        .scalar()
        or 0
    )


def list_recipe_book_entries(db: Session, book_id: int) -> list[RecipeBookEntry]:
    return (
        db.query(RecipeBookEntry)
        .filter(RecipeBookEntry.recipe_book_id == book_id)
        .order_by(RecipeBookEntry.published_at.desc())
        .all()
    )


def create_recipe_book_entry(
    db: Session,
    recipe_book_id: int,
    recipe_id: int,
    published_by: int,
    location_origin: str | None = None,
    video_path: str | None = None,
) -> RecipeBookEntry:
    entry = RecipeBookEntry(
        recipe_book_id=recipe_book_id,
        recipe_id=recipe_id,
        published_by=published_by,
        location_origin=location_origin,
        video_path=video_path,
        published_at=datetime.now(timezone.utc),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def seed_indian_recipe_books(db: Session) -> None:
    """Idempotently seed the 6 Indian regional recipe books."""
    books = [
        {
            "title": "North Indian Cuisine",
            "description": (
                "A celebration of the bold, rich flavours of North India — "
                "from the creamy curries of Punjab and the tandoor breads of Delhi "
                "to the royal Mughlai dishes of Lucknow and the spicy street food of Varanasi."
            ),
            "region": "North India",
        },
        {
            "title": "South Indian Cuisine",
            "description": (
                "Explore the diverse culinary traditions of South India — "
                "crispy dosas and sambhar from Tamil Nadu, coconut-laden curries from Kerala, "
                "Chettinad spices, Hyderabadi biryani, and the coastal seafood of Karnataka."
            ),
            "region": "South India",
        },
        {
            "title": "East Indian Cuisine",
            "description": (
                "Discover the subtle, mustard-infused flavours of East India — "
                "Bengali fish curries and mishti doi, Odia dalma and pakhala, "
                "Bihari litti chokha, and the tribal cuisines of Jharkhand."
            ),
            "region": "East India",
        },
        {
            "title": "West Indian Cuisine",
            "description": (
                "A vibrant mix of coastal and inland cooking from West India — "
                "Maharashtrian vada pav and puran poli, Gujarati thali and dhokla, "
                "and the Portuguese-influenced vindaloo and sorpotel of Goa."
            ),
            "region": "West India",
        },
        {
            "title": "Northeast Indian Cuisine",
            "description": (
                "The lesser-known but extraordinary flavours of Northeast India — "
                "Assamese masor tenga, Manipuri eromba, Meghalayan jadoh, "
                "Naga smoked pork, and the fermented delicacies of Sikkim and Arunachal Pradesh."
            ),
            "region": "Northeast India",
        },
        {
            "title": "Central Indian Cuisine",
            "description": (
                "The hearty, rustic cooking of Central India's heartland — "
                "Madhya Pradesh's bhutte ka kees and poha, dal bafla, "
                "and the tribal forest-inspired dishes of Chhattisgarh."
            ),
            "region": "Central India",
        },
    ]

    for book_data in books:
        existing = (
            db.query(RecipeBook).filter(RecipeBook.title == book_data["title"]).first()
        )
        if not existing:
            db.add(RecipeBook(**book_data))

    db.commit()
