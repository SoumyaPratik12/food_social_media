import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { formatIngredient, getRecipeImage, normalizeStep } from "../utils/recipeDisplay";

export default function RecipeDetail() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRecipe = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get(`/recipes/${id}`);
        setRecipe(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load recipe.");
      } finally {
        setLoading(false);
      }
    };
    loadRecipe();
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="app-container page-section">
        {loading && <p className="text-sm text-slate-600">Loading recipe...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && recipe && (
          <article className="space-y-6">
            <section className="card overflow-hidden">
              <img
                src={getRecipeImage(recipe)}
                alt={recipe.title}
                className="h-72 w-full object-cover sm:h-96"
                onError={(event) => {
                  event.currentTarget.src = "/dish-images/default.jpg";
                }}
              />
              <div className="space-y-4 p-6">
                <h1 className="text-3xl font-semibold text-slate-900">{recipe.title}</h1>
                <div className="flex flex-wrap gap-2">
                  <span className="tag">Cuisine: {recipe.cuisine_type}</span>
                  <span className="tag">Difficulty: {recipe.difficulty}</span>
                  <span className="tag">Serving Size: {recipe.serving_size}</span>
                  <span className="tag">Prep: {recipe.prep_time} min</span>
                  <span className="tag">Cook: {recipe.cook_time} min</span>
                </div>
                <p className="text-sm text-slate-600">{recipe.description}</p>
                <Link to={`/recipes/${recipe.id}/cooking-mode`} className="btn-primary inline-flex">
                  Start Cooking Mode
                </Link>
              </div>
            </section>

            <section className="card p-6">
              <h2 className="section-title">Ingredients</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                {recipe.ingredients.map((item, index) => (
                  <li key={`ingredient-${index}`}>{formatIngredient(item)}</li>
                ))}
              </ul>
            </section>

            <section className="card p-6">
              <h2 className="section-title">Steps</h2>
              <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm text-slate-700">
                {recipe.steps.map((step, index) => (
                  <li key={`step-${index}`}>{normalizeStep(step)}</li>
                ))}
              </ol>
            </section>
          </article>
        )}
      </main>
    </>
  );
}
