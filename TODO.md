# Recipe Books & Blogging Feature — Implementation Plan

## Backend Models
- [ ] Step 1: Add `location_origin` + `video_path` to `backend/app/models/recipe.py`
- [ ] Step 2: Create `backend/app/models/recipe_book.py`
- [ ] Step 3: Create `backend/app/models/recipe_book_entry.py`
- [ ] Step 4: Register new models in `backend/app/models/__init__.py`

## Alembic Migration
- [ ] Step 5: Create `backend/alembic/versions/20260302_0002_recipe_books.py`

## Backend Schemas
- [ ] Step 6: Update `backend/app/schemas/recipe.py` (add location_origin, video_url)
- [ ] Step 7: Create `backend/app/schemas/recipe_book.py`

## Backend Utils
- [ ] Step 8: Add `save_video()` to `backend/app/utils/files.py`
- [ ] Step 9: Add recipe book CRUD to `backend/app/utils/crud.py`
- [ ] Step 10: Add recipe book serializers to `backend/app/utils/serializers.py`

## Backend Routes
- [ ] Step 11: Update `backend/app/routes/recipes.py` (accept location_origin + video)
- [ ] Step 12: Create `backend/app/routes/recipe_books.py`
- [ ] Step 13: Register router + seed Indian books in `backend/app/main.py`

## Frontend
- [ ] Step 14: Create `frontend/src/components/RecipeBookCard.jsx`
- [ ] Step 15: Create `frontend/src/pages/RecipeBooks.jsx`
- [ ] Step 16: Create `frontend/src/pages/RecipeBookDetail.jsx`
- [ ] Step 17: Update `frontend/src/pages/CreateRecipe.jsx` (location_origin + video)
- [ ] Step 18: Update `frontend/src/pages/RecipeDetail.jsx` (show location + video)
- [ ] Step 19: Update `frontend/src/components/Navbar.jsx` (add Recipe Books link)
- [ ] Step 20: Update `frontend/src/App.jsx` (add /recipe-books routes)

## Tests
- [ ] Step 21: Add `test_recipe_books` to `backend/tests/test_api_flows.py`
- [ ] Step 22: Run `pytest -v` — all tests pass
- [ ] Step 23: Run `npm run test` — all tests pass
- [ ] Step 24: Run `npm run build` — build succeeds
