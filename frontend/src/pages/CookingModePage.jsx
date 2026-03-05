import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import CookingMode from "../components/CookingMode";
import api from "../services/api";

export default function CookingModePage() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [cookingData, setCookingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        const [recipeResponse, cookingResponse] = await Promise.all([
          api.get(`/recipes/${id}`),
          api.get(`/recipes/${id}/cooking-mode`),
        ]);
        setRecipe(recipeResponse.data);
        setCookingData(cookingResponse.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load cooking mode.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return (
      <main className="app-container page-section">
        <p className="text-sm text-slate-600">Loading cooking mode...</p>
      </main>
    );
  }

  if (error || !cookingData || !recipe) {
    return (
      <main className="app-container page-section space-y-4">
        <p className="text-sm text-red-600">{error || "Could not load cooking mode."}</p>
        <Link to={`/recipes/${id}`} className="btn-secondary inline-flex">
          Back to Recipe
        </Link>
      </main>
    );
  }

  return (
    <CookingMode
      recipeTitle={recipe.title}
      steps={cookingData.steps || []}
      prepTime={cookingData.prep_time}
      cookTime={cookingData.cook_time}
      servingSize={cookingData.serving_size}
    />
  );
}
