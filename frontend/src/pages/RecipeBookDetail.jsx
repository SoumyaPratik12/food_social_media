import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { deriveRecipeMeta, getRecipeImageUrl } from "../utils/recipeMeta";

export default function RecipeBookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBook = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get(`/recipe-books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load collection.");
      } finally {
        setLoading(false);
      }
    };
    loadBook();
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-4">
        <div className="mx-auto max-w-[1120px]">
          {loading && <p className="text-xs text-slate-500">Loading collection...</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        {!loading && book && (
          <>
            <header className="panel mx-auto mb-5 max-w-[1120px]">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#d35a3e]">
                Collection Detail
              </p>
              <h1 className="text-2xl font-bold text-slate-800">{book.title}</h1>
              <p className="mt-2 max-w-3xl text-xs text-slate-600">{book.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="muted-pill px-2 py-0.5 text-[10px]">{book.region}</span>
                <span>{book.entry_count} recipes</span>
              </div>
            </header>

            <section className="mx-auto grid max-w-[1120px] gap-5 md:grid-cols-2 xl:grid-cols-3">
              {book.entries.map((entry) => {
                const meta = deriveRecipeMeta(entry.recipe);
                return (
                  <Link key={entry.id} to={`/recipes/${entry.recipe.id}`} className="surface-card overflow-hidden border-[#e8eaef]">
                    <img
                      src={getRecipeImageUrl(entry.recipe)}
                      alt={entry.recipe.title}
                      className="aspect-video w-full object-cover"
                    />
                    <div className="space-y-2 p-3">
                      <h2 className="text-base font-bold text-slate-800">{entry.recipe.title}</h2>
                      <p className="text-xs text-slate-500">{entry.recipe.description}</p>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{meta.country}</span>
                        <span>{meta.cookTime} min</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </section>

            {book.entries.length === 0 && (
              <p className="mx-auto mt-3 max-w-[1120px] text-xs text-slate-500">
                No recipes in this collection yet.
              </p>
            )}
          </>
        )}
      </main>
    </>
  );
}
