from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from app.database import Base
from app.mvp_models import Recipe, RecipeBook, RecipeBookEntry, SavedRecipeBook, User

REGIONAL_CUISINES = {
    "North Indian",
    "South Indian",
    "East Indian",
    "West Indian",
    "Northeast Indian",
    "Central Indian",
}


def _seed_users(db: Session) -> list[User]:
    existing = db.query(User).all()
    if existing:
        return existing

    demo_users = [
        User(username="ChefAarav", bio="Indian home-style recipes and quick weekday meals."),
        User(username="SpiceMira", bio="Street food lover sharing regional flavors."),
        User(username="TandoorRiya", bio="Balanced meals with bold spices."),
    ]
    db.add_all(demo_users)
    db.commit()
    for user in demo_users:
        db.refresh(user)
    return demo_users


def ensure_structured_recipe_schema(db: Session) -> None:
    bind = db.get_bind()
    inspector = inspect(bind)

    if "mvp_recipes" not in inspector.get_table_names():
        return

    existing_columns = {column["name"] for column in inspector.get_columns("mvp_recipes")}
    required_columns = {
        "id",
        "user_id",
        "title",
        "description",
        "ingredients",
        "steps",
        "prep_time",
        "cook_time",
        "difficulty",
        "serving_size",
        "category",
        "occasion",
        "cuisine_type",
        "likes_count",
        "authenticity_tag",
        "created_at",
    }
    if required_columns.issubset(existing_columns):
        return

    db.execute(text("DROP TABLE IF EXISTS mvp_saved_recipe_books"))
    db.execute(text("DROP TABLE IF EXISTS mvp_recipe_book_entries"))
    db.execute(text("DROP TABLE IF EXISTS mvp_recipe_books"))
    db.execute(text("DROP TABLE IF EXISTS mvp_recipes"))
    db.execute(text("DROP TABLE IF EXISTS mvp_users"))
    db.commit()
    Base.metadata.create_all(bind=bind)


def _regional_seed_data(user_ids: list[int]) -> list[Recipe]:
    return [
        Recipe(
            user_id=user_ids[0],
            title="Paneer Tikka Platter",
            description="Smoky paneer cubes marinated in yogurt and spices, grilled for a festive starter.",
            ingredients=[
                {"quantity": "300", "unit": "g", "name": "paneer"},
                {"quantity": "0.75", "unit": "cup", "name": "yogurt"},
                {"quantity": "1", "unit": "tbsp", "name": "ginger garlic paste"},
                {"quantity": "1", "unit": "cup", "name": "bell pepper"},
            ],
            steps=[
                {"order": 1, "instruction": "Mix yogurt and spices to prepare marinade."},
                {"order": 2, "instruction": "Coat paneer and vegetables and rest for 20 minutes."},
                {"order": 3, "instruction": "Skewer and grill until lightly charred."},
                {"order": 4, "instruction": "Serve hot with mint chutney."},
            ],
            prep_time=25,
            cook_time=18,
            difficulty="Medium",
            serving_size=5,
            category="Lunch",
            occasion="Birthday",
            cuisine_type="North Indian",
            likes_count=58,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[1],
            title="Kashmiri Dum Aloo",
            description="Baby potatoes simmered in rich curd gravy with aromatic Kashmiri spices.",
            ingredients=[
                {"quantity": "500", "unit": "g", "name": "baby potatoes"},
                {"quantity": "1", "unit": "cup", "name": "yogurt"},
                {"quantity": "2", "unit": "tbsp", "name": "mustard oil"},
                {"quantity": "1", "unit": "tbsp", "name": "kashmiri chili powder"},
            ],
            steps=[
                {"order": 1, "instruction": "Parboil and lightly fry the baby potatoes."},
                {"order": 2, "instruction": "Whisk yogurt with spice powders."},
                {"order": 3, "instruction": "Cook the gravy in mustard oil on low heat."},
                {"order": 4, "instruction": "Add potatoes and simmer until flavors combine."},
            ],
            prep_time=20,
            cook_time=35,
            difficulty="Medium",
            serving_size=6,
            category="Dinner",
            occasion="Birthday",
            cuisine_type="North Indian",
            likes_count=61,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[2],
            title="Shahi Tukda",
            description="Royal North Indian dessert with crisp fried bread soaked in saffron rabri.",
            ingredients=[
                {"quantity": "6", "unit": "slices", "name": "bread"},
                {"quantity": "750", "unit": "ml", "name": "milk"},
                {"quantity": "0.5", "unit": "cup", "name": "sugar"},
                {"quantity": "0.25", "unit": "tsp", "name": "saffron"},
            ],
            steps=[
                {"order": 1, "instruction": "Reduce milk with saffron and sugar to make rabri."},
                {"order": 2, "instruction": "Shallow fry bread until crisp and golden."},
                {"order": 3, "instruction": "Arrange bread and pour warm rabri over it."},
                {"order": 4, "instruction": "Garnish with nuts and serve chilled."},
            ],
            prep_time=15,
            cook_time=30,
            difficulty="Medium",
            serving_size=6,
            category="Dessert",
            occasion="Birthday",
            cuisine_type="North Indian",
            likes_count=64,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[0],
            title="Masala Dosa",
            description="Crisp fermented dosa filled with classic spiced potato masala.",
            ingredients=[
                {"quantity": "3", "unit": "cups", "name": "dosa batter"},
                {"quantity": "4", "unit": "pieces", "name": "potato"},
                {"quantity": "1", "unit": "piece", "name": "onion"},
                {"quantity": "1", "unit": "tsp", "name": "mustard seeds"},
            ],
            steps=[
                {"order": 1, "instruction": "Cook the potato masala with onion and spices."},
                {"order": 2, "instruction": "Spread batter on a hot tawa."},
                {"order": 3, "instruction": "Drizzle oil and cook until crisp."},
                {"order": 4, "instruction": "Fill with masala, fold, and serve."},
            ],
            prep_time=25,
            cook_time=20,
            difficulty="Medium",
            serving_size=4,
            category="Breakfast",
            occasion="Family Dinner",
            cuisine_type="South Indian",
            likes_count=72,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[1],
            title="Chettinad Vegetable Kurma",
            description="Vegetables cooked in a coconut-spice gravy inspired by Chettinad kitchens.",
            ingredients=[
                {"quantity": "3", "unit": "cups", "name": "mixed vegetables"},
                {"quantity": "0.75", "unit": "cup", "name": "coconut"},
                {"quantity": "1", "unit": "tbsp", "name": "fennel seeds"},
                {"quantity": "2", "unit": "tbsp", "name": "ginger garlic paste"},
            ],
            steps=[
                {"order": 1, "instruction": "Roast and grind coconut with whole spices."},
                {"order": 2, "instruction": "Saute aromatics and add vegetables."},
                {"order": 3, "instruction": "Add ground masala and simmer with water."},
                {"order": 4, "instruction": "Cook until vegetables are tender and serve."},
            ],
            prep_time=20,
            cook_time=30,
            difficulty="Hard",
            serving_size=5,
            category="Dinner",
            occasion="Family Dinner",
            cuisine_type="South Indian",
            likes_count=47,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[2],
            title="Mishti Doi",
            description="Traditional Bengali caramel yogurt set slowly for a silky dessert.",
            ingredients=[
                {"quantity": "1", "unit": "liter", "name": "full fat milk"},
                {"quantity": "0.5", "unit": "cup", "name": "jaggery"},
                {"quantity": "2", "unit": "tbsp", "name": "curd starter"},
            ],
            steps=[
                {"order": 1, "instruction": "Boil and reduce milk slightly."},
                {"order": 2, "instruction": "Melt jaggery and mix into warm milk."},
                {"order": 3, "instruction": "Stir in curd starter and pour into bowls."},
                {"order": 4, "instruction": "Set overnight and chill before serving."},
            ],
            prep_time=10,
            cook_time=25,
            difficulty="Easy",
            serving_size=6,
            category="Dessert",
            occasion="Family Dinner",
            cuisine_type="East Indian",
            likes_count=53,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[0],
            title="Litti Chokha",
            description="Roasted stuffed wheat balls served with smoky mashed vegetables from Bihar.",
            ingredients=[
                {"quantity": "2", "unit": "cups", "name": "wheat flour"},
                {"quantity": "1", "unit": "cup", "name": "sattu flour"},
                {"quantity": "1", "unit": "piece", "name": "eggplant"},
                {"quantity": "2", "unit": "pieces", "name": "tomato"},
            ],
            steps=[
                {"order": 1, "instruction": "Prepare sattu stuffing with spices and lemon."},
                {"order": 2, "instruction": "Stuff dough balls and roast until cooked through."},
                {"order": 3, "instruction": "Roast eggplant and tomato, then mash for chokha."},
                {"order": 4, "instruction": "Serve litti with chokha and ghee."},
            ],
            prep_time=35,
            cook_time=35,
            difficulty="Hard",
            serving_size=5,
            category="Lunch",
            occasion="Festival",
            cuisine_type="East Indian",
            likes_count=56,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[1],
            title="Undhiyu",
            description="Classic Gujarati mixed vegetable casserole cooked with herbs and spices.",
            ingredients=[
                {"quantity": "4", "unit": "cups", "name": "seasonal vegetables"},
                {"quantity": "0.5", "unit": "cup", "name": "methi leaves"},
                {"quantity": "0.25", "unit": "cup", "name": "peanuts"},
                {"quantity": "2", "unit": "tbsp", "name": "coconut"},
            ],
            steps=[
                {"order": 1, "instruction": "Prepare masala with coconut, peanuts, and spices."},
                {"order": 2, "instruction": "Stuff and layer vegetables in a heavy pot."},
                {"order": 3, "instruction": "Cook on low heat until vegetables soften."},
                {"order": 4, "instruction": "Finish with fresh coriander and serve."},
            ],
            prep_time=30,
            cook_time=40,
            difficulty="Hard",
            serving_size=6,
            category="Dinner",
            occasion="Festival",
            cuisine_type="West Indian",
            likes_count=50,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[2],
            title="Sandesh",
            description="Soft Bengali cottage cheese dessert flavored with cardamom and saffron.",
            ingredients=[
                {"quantity": "500", "unit": "g", "name": "fresh chenna"},
                {"quantity": "0.33", "unit": "cup", "name": "sugar"},
                {"quantity": "0.25", "unit": "tsp", "name": "cardamom powder"},
            ],
            steps=[
                {"order": 1, "instruction": "Knead fresh chenna until smooth."},
                {"order": 2, "instruction": "Cook chenna lightly with sugar on low flame."},
                {"order": 3, "instruction": "Add cardamom and shape while warm."},
                {"order": 4, "instruction": "Chill briefly before serving."},
            ],
            prep_time=20,
            cook_time=12,
            difficulty="Easy",
            serving_size=6,
            category="Dessert",
            occasion="Festival",
            cuisine_type="East Indian",
            likes_count=59,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[0],
            title="Ragi Idli",
            description="Steamed finger millet idlis served with coconut chutney.",
            ingredients=[
                {"quantity": "2", "unit": "cups", "name": "ragi batter"},
                {"quantity": "0.5", "unit": "cup", "name": "urad dal batter"},
                {"quantity": "1", "unit": "tsp", "name": "salt"},
            ],
            steps=[
                {"order": 1, "instruction": "Mix fermented ragi and urad batter with salt."},
                {"order": 2, "instruction": "Grease idli molds and pour the batter."},
                {"order": 3, "instruction": "Steam for 10 to 12 minutes."},
                {"order": 4, "instruction": "Serve warm with chutney."},
            ],
            prep_time=15,
            cook_time=12,
            difficulty="Easy",
            serving_size=4,
            category="Breakfast",
            occasion="Gym Diet",
            cuisine_type="South Indian",
            likes_count=44,
            authenticity_tag=True,
        ),
        Recipe(
            user_id=user_ids[1],
            title="Millet Dal Bafla Bowl",
            description="Central Indian inspired dal-bafla served as a millet-based bowl.",
            ingredients=[
                {"quantity": "1", "unit": "cup", "name": "foxtail millet"},
                {"quantity": "1", "unit": "cup", "name": "toor dal"},
                {"quantity": "1", "unit": "tbsp", "name": "ghee"},
                {"quantity": "1", "unit": "tsp", "name": "cumin seeds"},
            ],
            steps=[
                {"order": 1, "instruction": "Pressure cook dal with turmeric and salt."},
                {"order": 2, "instruction": "Cook millet separately until fluffy."},
                {"order": 3, "instruction": "Temper dal with cumin and ghee."},
                {"order": 4, "instruction": "Serve dal over millet as a bowl."},
            ],
            prep_time=20,
            cook_time=30,
            difficulty="Medium",
            serving_size=4,
            category="Dinner",
            occasion="Gym Diet",
            cuisine_type="Central Indian",
            likes_count=42,
            authenticity_tag=False,
        ),
        Recipe(
            user_id=user_ids[2],
            title="Chak-Hao Kheer",
            description="Manipuri black rice pudding slowly cooked in milk and jaggery.",
            ingredients=[
                {"quantity": "0.5", "unit": "cup", "name": "black rice"},
                {"quantity": "1", "unit": "liter", "name": "milk"},
                {"quantity": "0.4", "unit": "cup", "name": "jaggery"},
                {"quantity": "2", "unit": "tbsp", "name": "cashews"},
            ],
            steps=[
                {"order": 1, "instruction": "Soak black rice for 2 hours."},
                {"order": 2, "instruction": "Simmer rice in milk on low heat."},
                {"order": 3, "instruction": "Add jaggery once rice is fully cooked."},
                {"order": 4, "instruction": "Garnish with nuts and serve warm or chilled."},
            ],
            prep_time=15,
            cook_time=40,
            difficulty="Medium",
            serving_size=5,
            category="Dessert",
            occasion="Gym Diet",
            cuisine_type="Northeast Indian",
            likes_count=46,
            authenticity_tag=True,
        ),
    ]


def seed_demo_data(db: Session) -> None:
    users = _seed_users(db)
    existing_recipes = db.query(Recipe).all()

    if len(existing_recipes) >= 10:
        if all(recipe.cuisine_type in REGIONAL_CUISINES for recipe in existing_recipes):
            _seed_recipe_books(db, users)
            return

    if existing_recipes:
        db.query(Recipe).delete()
        db.commit()

    demo_recipes = _regional_seed_data([users[0].id, users[1].id, users[2].id])
    db.add_all(demo_recipes)
    db.commit()

    _seed_recipe_books(db, users)


def _seed_recipe_books(db: Session, users: list[User]) -> None:
    existing_books = db.query(RecipeBook).all()
    if existing_books:
        return

    recipes = db.query(Recipe).all()
    recipes_by_title = {recipe.title.strip().lower(): recipe for recipe in recipes}

    book_specs = [
        {
            "creator_id": users[0].id,
            "title": "10 Quick Indian Breakfasts",
            "description": "Curated quick recipes to start mornings with regional Indian flavors.",
            "cuisine_or_theme": "Indian Breakfast",
            "cover_image_path": "/dish-images/masala-dosa-ai-hq.jpg",
            "recipe_titles": ["Masala Dosa", "Ragi Idli", "Paneer Tikka Platter"],
        },
        {
            "creator_id": users[1].id,
            "title": "Traditional Festival Sweets",
            "description": "Classic festive desserts from different regions of India.",
            "cuisine_or_theme": "Festival Desserts",
            "cover_image_path": "/dish-images/mishti-doi-ai-hq.jpg",
            "recipe_titles": ["Shahi Tukda", "Mishti Doi", "Sandesh", "Chak-Hao Kheer"],
        },
        {
            "creator_id": users[2].id,
            "title": "Regional Dinner Classics",
            "description": "Famous Indian dinner dishes featuring authentic techniques and ingredients.",
            "cuisine_or_theme": "Regional Indian",
            "cover_image_path": "/dish-images/undhiyu-ai-hq.jpg",
            "recipe_titles": ["Kashmiri Dum Aloo", "Undhiyu", "Chettinad Vegetable Kurma"],
        },
        {
            "creator_id": users[0].id,
            "title": "High Protein Gym Meals",
            "description": "Balanced meal ideas with practical prep and portion-friendly recipes.",
            "cuisine_or_theme": "Gym Diet",
            "cover_image_path": "/dish-images/millet-dal-bafla-ai-hq.jpg",
            "recipe_titles": ["Millet Dal Bafla Bowl", "Ragi Idli", "Paneer Tikka Platter"],
        },
    ]

    for spec in book_specs:
        book = RecipeBook(
            creator_id=spec["creator_id"],
            title=spec["title"],
            description=spec["description"],
            cuisine_or_theme=spec["cuisine_or_theme"],
            cover_image_path=spec["cover_image_path"],
            likes_count=0,
            saves_count=0,
        )
        db.add(book)
        db.flush()

        position = 1
        for title in spec["recipe_titles"]:
            recipe = recipes_by_title.get(title.strip().lower())
            if not recipe:
                continue
            db.add(
                RecipeBookEntry(
                    recipe_book_id=book.id,
                    recipe_id=recipe.id,
                    position=position,
                )
            )
            position += 1

    db.flush()
    books = db.query(RecipeBook).all()
    for index, book in enumerate(books):
        if index >= len(users):
            break
        db.add(SavedRecipeBook(recipe_book_id=book.id, user_id=users[index].id))
        book.saves_count += 1

    db.commit()
