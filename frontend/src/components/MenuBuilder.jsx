import { useState } from "react";
import api from "../services/api";
import RecipeCard from "./RecipeCard";

const dietOptions = ["Vegetarian", "Vegan", "Non-Vegetarian"];

export default function MenuBuilder() {
  const [guests, setGuests] = useState(4);
  const [diet, setDiet] = useState("Vegetarian");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menu, setMenu] = useState(null);

  const generateMenu = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");
      const { data } = await api.post("/menu-builder", {
        guests: Number(guests),
        diet,
      });
      setMenu(data);
    } catch (err) {
      setMenu(null);
      setError(err.response?.data?.detail || "Could not generate menu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <section className="card p-5 sm:p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Menu Builder</h1>
        <p className="mt-1 text-sm text-slate-600">
          Build a simple starter, main, and dessert menu based on your context.
        </p>

        <form onSubmit={generateMenu} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-600">Number of guests</span>
            <input
              type="number"
              min={1}
              max={500}
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              className="field"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-600">Diet preference</span>
            <select value={diet} onChange={(event) => setDiet(event.target.value)} className="field">
              {dietOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Generating..." : "Generate Menu"}
            </button>
          </div>
        </form>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {menu && (
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-2">
            <h2 className="section-title">Starter</h2>
            <RecipeCard recipe={menu.starter} />
          </div>
          <div className="space-y-2">
            <h2 className="section-title">Main</h2>
            <RecipeCard recipe={menu.main} />
          </div>
          <div className="space-y-2">
            <h2 className="section-title">Dessert</h2>
            <RecipeCard recipe={menu.dessert} />
          </div>
        </section>
      )}
    </section>
  );
}
