import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import RecipeCard from "../components/RecipeCard";
import SidebarNav from "../components/SidebarNav";
import api from "../services/api";
import { getSavedRecipeIds } from "../utils/localState";

const sidebarLinks = [
  { id: "home", label: "Home", to: "/", active: false },
  { id: "explore", label: "Explore", to: "/explore", active: false },
  { id: "saved", label: "Saved Recipes", to: "/saved", active: true },
  { id: "profile", label: "Profile", to: "/profile", active: false },
];

export default function SavedRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const syncSaved = () => setSavedIds(getSavedRecipeIds());

    const loadRecipes = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get("/recipes");
        setRecipes(data);
        syncSaved();
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load saved recipes.");
      } finally {
        setLoading(false);
      }
    };

    loadRecipes();
    window.addEventListener("focus", syncSaved);
    window.addEventListener("storage", syncSaved);
    return () => {
      window.removeEventListener("focus", syncSaved);
      window.removeEventListener("storage", syncSaved);
    };
  }, []);

  const savedRecipes = useMemo(
    () => recipes.filter((recipe) => savedIds.includes(recipe.id)),
    [recipes, savedIds]
  );

  return (
    <>
      <Navbar />
      <SidebarNav items={sidebarLinks} />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-6 lg:py-8 lg:pl-[104px]">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">

          <section className="space-y-5">
            <div className="surface-card border-slate-200/80 p-5">
              <h1 className="text-2xl font-bold text-slate-800">Saved Recipes</h1>
              <p className="mt-1 text-sm text-slate-500">
                Recipes you saved for later are listed here.
              </p>
            </div>

            {loading && <p className="text-sm text-slate-500">Loading saved recipes...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}

            {!loading && !error && savedRecipes.length > 0 && (
              <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {savedRecipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </section>
            )}

            {!loading && !error && savedRecipes.length === 0 && (
              <div className="surface-card border-slate-200/80 p-5 text-sm text-slate-600">
                <p>No saved recipes yet.</p>
                <Link to="/" className="mt-2 inline-block font-semibold text-[#d66244]">
                  Browse recipes
                </Link>
              </div>
            )}
          </section>

          <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block lg:h-fit">
            <section className="surface-card p-4">
              <h2 className="text-sm font-semibold text-slate-700">Tips</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-500">
                <li>Open a recipe detail page to save or unsave it.</li>
                <li>Use search to find a dish quickly.</li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
