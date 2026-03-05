import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function CreateRecipe() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState([""]);
  const [steps, setSteps] = useState([""]);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateListItem = (setter, list, index, value) => {
    const updated = [...list];
    updated[index] = value;
    setter(updated);
  };

  const addField = (setter, list) => setter([...list, ""]);

  const removeField = (setter, list, index) => {
    if (list.length === 1) return;
    setter(list.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanIngredients = ingredients.map((i) => i.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (!image) {
      setError("Recipe image is required.");
      return;
    }
    if (cleanIngredients.length === 0 || cleanSteps.length === 0) {
      setError("At least one ingredient and one step are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("ingredients", JSON.stringify(cleanIngredients));
      formData.append("steps", JSON.stringify(cleanSteps));
      formData.append("image", image);

      const { data } = await api.post("/recipes", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/recipes/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create recipe.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold">Create Recipe</h1>
        <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border bg-white p-6">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 focus:border-emerald-500 focus:outline-none"
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Ingredients</label>
            {ingredients.map((item, idx) => (
              <div key={`ingredient-${idx}`} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateListItem(setIngredients, ingredients, idx, e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 focus:border-emerald-500 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => removeField(setIngredients, ingredients, idx)}
                  className="rounded border px-3 py-2 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addField(setIngredients, ingredients)}
              className="rounded bg-slate-100 px-3 py-2 text-sm"
            >
              Add Ingredient
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Steps</label>
            {steps.map((item, idx) => (
              <div key={`step-${idx}`} className="flex gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateListItem(setSteps, steps, idx, e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 focus:border-emerald-500 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => removeField(setSteps, steps, idx)}
                  className="rounded border px-3 py-2 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addField(setSteps, steps)}
              className="rounded bg-slate-100 px-3 py-2 text-sm"
            >
              Add Step
            </button>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full rounded-lg border px-3 py-2"
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {isSubmitting ? "Posting..." : "Post Recipe"}
          </button>
        </form>
      </main>
    </>
  );
}
