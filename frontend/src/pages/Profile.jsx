import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import RecipeCard from "../components/RecipeCard";
import api from "../services/api";

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get(`/users/${id}`);
        setProfile(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load author profile.");
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="page-shell">
        {loading && <p className="text-sm text-slate-500">Loading profile...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && profile && (
          <>
            <section className="surface-card mb-7 p-6">
              <h1 className="text-3xl font-bold text-slate-800">{profile.username}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
                {profile.bio || "No bio added."}
              </p>
            </section>

            <h2 className="mb-4 text-xl font-semibold text-slate-800">Recipes</h2>
            <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {profile.recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
              {profile.recipes.length === 0 && (
                <p className="text-sm text-slate-500">No recipes from this author yet.</p>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
