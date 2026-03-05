import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { getRecipeImage } from "../utils/recipeDisplay";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8010";

function getBookCoverSrc(path) {
  if (!path) return "/dish-images/default.jpg";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
  return path;
}

export default function RecipeBookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [allRecipes, setAllRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionState, setActionState] = useState({
    creator_id: 1,
    recipe_id: "",
    position: "",
    title: "",
    description: "",
    cuisine_or_theme: "",
    cover_image_path: "",
  });
  const [isBusy, setIsBusy] = useState(false);

  const loadDetail = async () => {
    try {
      setLoading(true);
      setError("");
      const [bookRes, recipesRes] = await Promise.all([
        api.get(`/recipe-books/${id}`),
        api.get("/recipes?limit=50&offset=0"),
      ]);
      const payload = bookRes.data;
      setBook(payload);
      setAllRecipes(recipesRes.data || []);
      setActionState((prev) => ({
        ...prev,
        creator_id: payload.creator_id,
        title: payload.title,
        description: payload.description,
        cuisine_or_theme: payload.cuisine_or_theme,
        cover_image_path: payload.cover_image_path || "",
      }));
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load recipe book.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const addRecipe = async (event) => {
    event.preventDefault();
    if (!actionState.recipe_id) return;
    try {
      setIsBusy(true);
      setError("");
      await api.post(`/recipe-books/${id}/recipes`, {
        creator_id: Number(actionState.creator_id),
        recipe_id: Number(actionState.recipe_id),
        position: actionState.position ? Number(actionState.position) : null,
      });
      setActionState((prev) => ({ ...prev, recipe_id: "", position: "" }));
      await loadDetail();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to add recipe to book.");
    } finally {
      setIsBusy(false);
    }
  };

  const removeRecipe = async (recipeId) => {
    try {
      setIsBusy(true);
      setError("");
      await api.delete(`/recipe-books/${id}/recipes/${recipeId}`, {
        params: { creator_id: Number(actionState.creator_id) },
      });
      await loadDetail();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to remove recipe.");
    } finally {
      setIsBusy(false);
    }
  };

  const likeBook = async () => {
    try {
      setIsBusy(true);
      setError("");
      await api.post(`/recipe-books/${id}/like`);
      await loadDetail();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to like recipe book.");
    } finally {
      setIsBusy(false);
    }
  };

  const saveBook = async () => {
    try {
      setIsBusy(true);
      setError("");
      await api.post(`/recipe-books/${id}/save`, { user_id: Number(actionState.creator_id) });
      await loadDetail();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save recipe book.");
    } finally {
      setIsBusy(false);
    }
  };

  const updateBook = async (event) => {
    event.preventDefault();
    try {
      setIsBusy(true);
      setError("");
      await api.patch(`/recipe-books/${id}`, {
        creator_id: Number(actionState.creator_id),
        title: actionState.title,
        description: actionState.description,
        cuisine_or_theme: actionState.cuisine_or_theme,
        cover_image_path: actionState.cover_image_path || null,
      });
      await loadDetail();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update recipe book.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="app-container page-section space-y-6">
        <div className="flex items-center justify-between">
          <button type="button" className="btn-secondary" onClick={() => navigate("/recipe-books")}>
            Back to Recipe Books
          </button>
        </div>

        {loading && <p className="text-sm text-slate-600">Loading recipe book...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && book && (
          <>
            <section className="card overflow-hidden">
              <img
                src={getBookCoverSrc(book.cover_image_path)}
                alt={book.title}
                className="h-56 w-full object-cover sm:h-72"
              />
              <div className="space-y-3 p-6">
                <h1 className="text-2xl font-semibold text-slate-900">{book.title}</h1>
                <p className="text-sm text-slate-600">{book.description}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="tag">{book.cuisine_or_theme}</span>
                  <span className="tag">{book.total_recipes} recipes</span>
                  <span className="tag">{book.likes_count} likes</span>
                  <span className="tag">{book.saves_count} saves</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-secondary" onClick={likeBook} disabled={isBusy}>
                    Like Book
                  </button>
                  <button type="button" className="btn-secondary" onClick={saveBook} disabled={isBusy}>
                    Save Book
                  </button>
                </div>
              </div>
            </section>

            <section className="card p-5 sm:p-6">
              <h2 className="section-title">Creator Controls</h2>
              <p className="section-subtitle">Update book details and add recipes in order.</p>

              <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={updateBook}>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600">Creator ID</span>
                  <input
                    type="number"
                    className="field"
                    min={1}
                    value={actionState.creator_id}
                    onChange={(event) =>
                      setActionState((prev) => ({ ...prev, creator_id: Number(event.target.value) }))
                    }
                    required
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600">Theme</span>
                  <input
                    className="field"
                    value={actionState.cuisine_or_theme}
                    onChange={(event) =>
                      setActionState((prev) => ({ ...prev, cuisine_or_theme: event.target.value }))
                    }
                    required
                  />
                </label>
                <label className="space-y-1 md:col-span-2">
                  <span className="text-xs font-medium text-slate-600">Title</span>
                  <input
                    className="field"
                    value={actionState.title}
                    onChange={(event) => setActionState((prev) => ({ ...prev, title: event.target.value }))}
                    required
                  />
                </label>
                <label className="space-y-1 md:col-span-2">
                  <span className="text-xs font-medium text-slate-600">Description</span>
                  <textarea
                    className="field min-h-24"
                    value={actionState.description}
                    onChange={(event) => setActionState((prev) => ({ ...prev, description: event.target.value }))}
                    required
                  />
                </label>
                <label className="space-y-1 md:col-span-2">
                  <span className="text-xs font-medium text-slate-600">Cover Image Path</span>
                  <input
                    className="field"
                    value={actionState.cover_image_path}
                    onChange={(event) =>
                      setActionState((prev) => ({ ...prev, cover_image_path: event.target.value }))
                    }
                    placeholder="/dish-images/masala-dosa-ai-hq.jpg"
                  />
                </label>
                <button type="submit" className="btn-primary md:col-span-2" disabled={isBusy}>
                  Update Recipe Book
                </button>
              </form>

              <form className="mt-6 grid gap-3 md:grid-cols-3" onSubmit={addRecipe}>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600">Recipe</span>
                  <select
                    className="field"
                    value={actionState.recipe_id}
                    onChange={(event) => setActionState((prev) => ({ ...prev, recipe_id: event.target.value }))}
                    required
                  >
                    <option value="">Select a recipe</option>
                    {allRecipes.map((recipe) => (
                      <option key={`add-recipe-${recipe.id}`} value={recipe.id}>
                        {recipe.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600">Position (optional)</span>
                  <input
                    type="number"
                    min={1}
                    className="field"
                    value={actionState.position}
                    onChange={(event) => setActionState((prev) => ({ ...prev, position: event.target.value }))}
                  />
                </label>
                <div className="flex items-end">
                  <button type="submit" className="btn-primary w-full" disabled={isBusy}>
                    Add Recipe to Book
                  </button>
                </div>
              </form>
            </section>

            <section className="space-y-4">
              <h2 className="section-title">Recipes in This Book</h2>
              {book.recipes.length === 0 ? (
                <p className="text-sm text-slate-600">No recipes in this book yet.</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {book.recipes.map((entry) => (
                    <article key={`book-recipe-${entry.recipe.id}`} className="card overflow-hidden">
                      <img
                        src={getRecipeImage(entry.recipe)}
                        alt={entry.recipe.title}
                        className="h-40 w-full object-cover"
                      />
                      <div className="space-y-2 p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-semibold text-slate-900">{entry.recipe.title}</h3>
                          <span className="tag">Step {entry.position}</span>
                        </div>
                        <p className="line-clamp-2 text-sm text-slate-600">{entry.recipe.description}</p>
                        <div className="flex gap-2">
                          <Link to={`/recipes/${entry.recipe.id}`} className="btn-secondary text-center">
                            View Recipe
                          </Link>
                          <Link to={`/recipes/${entry.recipe.id}/cooking-mode`} className="btn-secondary text-center">
                            Cooking Mode
                          </Link>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => removeRecipe(entry.recipe.id)}
                            disabled={isBusy}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
