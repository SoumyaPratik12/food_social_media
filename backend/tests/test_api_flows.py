import json


def _build_recipe_form(user_id: int = 1) -> dict[str, str]:
    return {
        "title": "Test Structured Salad",
        "description": "High-protein salad bowl.",
        "ingredients": json.dumps(
            [
                {"quantity": "2", "unit": "cups", "name": "lettuce"},
                {"quantity": "1", "unit": "cup", "name": "tofu"},
            ]
        ),
        "steps": json.dumps(
            [
                {"order": 1, "instruction": "Wash lettuce."},
                {"order": 2, "instruction": "Mix tofu and lettuce."},
            ]
        ),
        "prep_time": "10",
        "cook_time": "5",
        "difficulty": "Easy",
        "serving_size": "2",
        "category": "Lunch",
        "occasion": "Gym Diet",
        "cuisine_type": "North Indian",
        "authenticity_tag": "false",
        "user_id": str(user_id),
    }


def test_recipes_default_pagination_limit_offset(client):
    response = client("GET", "/recipes")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 10

    paged = client("GET", "/recipes?limit=3&offset=2")
    assert paged.status_code == 200
    assert len(paged.json()) == 3


def test_combined_filtering_by_occasion_category_and_cuisine(client):
    response = client("GET", "/recipes?occasion=Birthday&category=Dinner&cuisine_type=North%20Indian")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    for recipe in data:
        assert recipe["occasion"] == "Birthday"
        assert recipe["category"] == "Dinner"
        assert recipe["cuisine_type"] == "North Indian"


def test_search_by_ingredients_matches_all_items_and_ranks(client):
    response = client("GET", "/search-by-ingredients?items=paneer,yogurt")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert all("match_count" in recipe for recipe in data)
    assert data[0]["match_count"] >= 2

    for recipe in data:
        ingredient_names = {item["name"].lower() for item in recipe["ingredients"]}
        assert {"paneer", "yogurt"}.issubset(ingredient_names)


def test_cooking_mode_returns_minimal_payload(client):
    recipes = client("GET", "/recipes?limit=1").json()
    recipe_id = recipes[0]["id"]

    response = client("GET", f"/recipes/{recipe_id}/cooking-mode")
    assert response.status_code == 200
    data = response.json()
    assert set(data.keys()) == {"steps", "prep_time", "cook_time", "serving_size"}
    assert isinstance(data["steps"], list)


def test_menu_builder_returns_starter_main_dessert(client):
    response = client(
        "POST",
        "/menu-builder",
        json={"guests": 5, "diet": "Vegetarian"},
    )
    assert response.status_code == 200
    data = response.json()
    assert set(data.keys()) == {"starter", "main", "dessert"}
    assert data["starter"]["category"] in {"Breakfast", "Lunch"}
    assert data["main"]["category"] in {"Lunch", "Dinner"}
    assert data["dessert"]["category"] == "Dessert"


def test_create_recipe_with_structured_schema_and_like(client):
    form_data = _build_recipe_form(user_id=1)
    files = {"image": ("recipe.jpg", b"fake-image", "image/jpeg")}

    create_response = client("POST", "/recipes", data=form_data, files=files)
    assert create_response.status_code == 201
    recipe = create_response.json()
    recipe_id = recipe["id"]

    assert recipe["prep_time"] == 10
    assert recipe["cook_time"] == 5
    assert recipe["difficulty"] == "Easy"
    assert recipe["serving_size"] == 2
    assert recipe["occasion"] == "Gym Diet"

    like_response = client("POST", f"/recipes/{recipe_id}/like")
    assert like_response.status_code == 200
    assert like_response.json()["likes_count"] >= 1


def test_recipe_book_discovery_and_detail(client):
    list_response = client("GET", "/recipe-books?section=featured&limit=5&offset=0")
    assert list_response.status_code == 200
    books = list_response.json()
    assert len(books) >= 1

    first_book_id = books[0]["id"]
    detail_response = client("GET", f"/recipe-books/{first_book_id}")
    assert detail_response.status_code == 200
    detail = detail_response.json()
    assert "recipes" in detail
    assert detail["total_recipes"] >= 1


def test_creator_recipe_book_flow_add_save_and_cooking_mode(client):
    create_response = client(
        "POST",
        "/recipe-books",
        json={
            "creator_id": 1,
            "title": "Creator Test Book",
            "description": "Test creator flow for recipe books.",
            "cuisine_or_theme": "Creator Collection",
            "cover_image_path": "/dish-images/default.jpg",
        },
    )
    assert create_response.status_code == 201
    book_id = create_response.json()["id"]

    recipe_id = client("GET", "/recipes?limit=1&offset=0").json()[0]["id"]
    add_response = client(
        "POST",
        f"/recipe-books/{book_id}/recipes",
        json={"creator_id": 1, "recipe_id": recipe_id},
    )
    assert add_response.status_code == 201
    assert len(add_response.json()["recipes"]) >= 1

    save_response = client(
        "POST",
        f"/recipe-books/{book_id}/save",
        json={"user_id": 2},
    )
    assert save_response.status_code == 200
    assert save_response.json()["saves_count"] >= 1

    cooking_response = client("GET", f"/recipe-books/{book_id}/recipes/{recipe_id}/cooking-mode")
    assert cooking_response.status_code == 200
    assert set(cooking_response.json().keys()) == {"steps", "prep_time", "cook_time", "serving_size"}
