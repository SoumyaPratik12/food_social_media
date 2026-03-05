from app.models.comment import Comment
from app.models.recipe import Recipe
from app.models.recipe_book import RecipeBook
from app.models.recipe_book_entry import RecipeBookEntry
from app.schemas.recipe import RecipeDetailOut, RecipeOut
from app.schemas.recipe_book import RecipeBookDetailOut, RecipeBookEntryOut, RecipeBookOut
from app.schemas.social import CommentOut
from app.schemas.user import PublicUser
from app.utils import crud


def serialize_comment(comment: Comment) -> CommentOut:
    return CommentOut(
        id=comment.id,
        user_id=comment.user_id,
        recipe_id=comment.recipe_id,
        content=comment.content,
        created_at=comment.created_at,
        user=PublicUser(id=comment.user.id, username=comment.user.username),
    )


def serialize_recipe(recipe: Recipe, like_count: int, comment_count: int) -> RecipeOut:
    return RecipeOut(
        id=recipe.id,
        user_id=recipe.user_id,
        author_username=recipe.user.username,
        title=recipe.title,
        description=recipe.description,
        ingredients=recipe.ingredients,
        steps=recipe.steps,
        image_url=recipe.image_path,
        video_url=recipe.video_path,
        location_origin=recipe.location_origin,
        created_at=recipe.created_at,
        like_count=like_count,
        comment_count=comment_count,
    )


def serialize_recipe_list(db, recipes: list[Recipe]) -> list[RecipeOut]:
    results: list[RecipeOut] = []
    for recipe in recipes:
        results.append(
            serialize_recipe(
                recipe=recipe,
                like_count=crud.count_recipe_likes(db, recipe.id),
                comment_count=crud.count_recipe_comments(db, recipe.id),
            )
        )
    return results


def serialize_recipe_detail(db, recipe: Recipe) -> RecipeDetailOut:
    comments = [serialize_comment(c) for c in crud.list_recipe_comments(db, recipe.id)]
    return RecipeDetailOut(
        **serialize_recipe(
            recipe=recipe,
            like_count=crud.count_recipe_likes(db, recipe.id),
            comment_count=crud.count_recipe_comments(db, recipe.id),
        ).model_dump(),
        comments=comments,
    )


# ── Recipe Book Serializers ───────────────────────────────────────────────────

def serialize_recipe_book(book: RecipeBook, entry_count: int) -> RecipeBookOut:
    return RecipeBookOut(
        id=book.id,
        title=book.title,
        description=book.description,
        region=book.region,
        cover_image_url=book.cover_image_path,
        creator=(
            PublicUser(id=book.creator.id, username=book.creator.username)
            if book.creator
            else None
        ),
        created_at=book.created_at,
        entry_count=entry_count,
    )


def serialize_recipe_book_entry(db, entry: RecipeBookEntry) -> RecipeBookEntryOut:
    recipe_out = serialize_recipe(
        recipe=entry.recipe,
        like_count=crud.count_recipe_likes(db, entry.recipe_id),
        comment_count=crud.count_recipe_comments(db, entry.recipe_id),
    )
    return RecipeBookEntryOut(
        id=entry.id,
        recipe_book_id=entry.recipe_book_id,
        location_origin=entry.location_origin,
        video_url=entry.video_path,
        publisher=PublicUser(id=entry.publisher.id, username=entry.publisher.username),
        published_at=entry.published_at,
        recipe=recipe_out,
    )


def serialize_recipe_book_detail(db, book: RecipeBook) -> RecipeBookDetailOut:
    entries = crud.list_recipe_book_entries(db, book.id)
    serialized_entries = [serialize_recipe_book_entry(db, e) for e in entries]
    return RecipeBookDetailOut(
        **serialize_recipe_book(book, entry_count=len(serialized_entries)).model_dump(),
        entries=serialized_entries,
    )
