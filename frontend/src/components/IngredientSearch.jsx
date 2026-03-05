import { useMemo, useState } from "react";
import api from "../services/api";
import RecipeCard from "./RecipeCard";

export default function IngredientSearch() {
  const [input, setInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSearch = useMemo(() => ingredients.length > 0, [ingredients.length]);

  const addIngredient = () => {
    const normalized = input.trim().toLowerCase();
    if (!normalized) return;
    if (ingredients.includes(normalized)) {
      setInput("");
      return;
    }
    setIngredients((prev) => [...prev, normalized]);
    setInput("");
  };

  const removeIngredient = (item) => {
    setIngredients((prev) => prev.filter((entry) => entry !== item));
  };

  const onInputKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addIngredient();
    }
  };

  const runSearch = async () => {
    if (!canSearch) {
      setError("Add at least one ingredient.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      const query = ingredients.join(",");
      const { data } = await api.get(`/search-by-ingredients?items=${encodeURIComponent(query)}`);
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to search recipes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="card p-5">
        <h1 className="text-2xl font-semibold text-slate-900">Cook What You Have</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add ingredients available in your kitchen and find recipes you can cook now.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Add ingredient (example: tomato)"
            className="field"
          />
          <button type="button" onClick={addIngredient} className="btn-secondary sm:w-32">
            Add
          </button>
          <button type="button" onClick={runSearch} className="btn-primary sm:w-40">
            Find Recipes
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {ingredients.map((ingredient) => (
            <button
              key={ingredient}
              type="button"
              onClick={() => removeIngredient(ingredient)}
              className="tag"
            >
              {ingredient} x
            </button>
          ))}
          {ingredients.length === 0 && (
            <p className="text-sm text-slate-500">No ingredients selected yet.</p>
          )}
        </div>
      </div>

      {loading && <p className="text-sm text-slate-600">Searching recipes...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </section>
      )}

      {!loading && !error && results.length === 0 && canSearch && (
        <p className="text-sm text-slate-600">No recipes matched all selected ingredients.</p>
      )}
    </section>
  );
}
