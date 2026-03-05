import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import SidebarNav from "../components/SidebarNav";
import api from "../services/api";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8010";

const sidebarLinks = [
  { id: "home", label: "Home", to: "/", active: false },
  { id: "explore", label: "Explore", to: "/explore", active: true },
  { id: "saved", label: "Saved Recipes", to: "/saved", active: false },
  { id: "profile", label: "Profile", to: "/profile", active: false },
];

const locationByTitle = [
  { match: "butter chicken", location: "Punjab, India" },
  { match: "masala dosa", location: "Karnataka, India" },
  { match: "paneer tikka", location: "Delhi, India" },
  { match: "veg pulao", location: "Lucknow, India" },
  { match: "gulab jamun", location: "Rajasthan, India" },
];

const mediaByTitle = [
  {
    match: "butter chicken",
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1400&q=80",
    video: "https://cdn.coverr.co/videos/coverr-frying-food-in-a-pan-1579/1080p.mp4",
  },
  {
    match: "masala dosa",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=1400&q=80",
  },
  {
    match: "paneer tikka",
    image: "https://images.unsplash.com/photo-1701579231305-d84d8af9a3fd?auto=format&fit=crop&w=1400&q=80",
    video: "https://cdn.coverr.co/videos/coverr-cooking-pasta-in-a-pan-1574/1080p.mp4",
  },
  {
    match: "veg pulao",
    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1400&q=80",
  },
  {
    match: "gulab jamun",
    image: "https://images.unsplash.com/photo-1701579231373-429d4c8df845?auto=format&fit=crop&w=1400&q=80",
  },
];

function resolveLocation(recipe, index) {
  const title = (recipe?.title || "").toLowerCase();
  const match = locationByTitle.find((entry) => title.includes(entry.match));
  if (match) return match.location;
  const fallbackLocations = ["India", "Italy", "Japan", "Mexico"];
  return fallbackLocations[index % fallbackLocations.length];
}

function resolveMedia(recipe) {
  const title = (recipe?.title || "").toLowerCase();
  const found = mediaByTitle.find((entry) => title.includes(entry.match));

  const image =
    recipe?.image_path
      ? `${API_URL}${recipe.image_path}`
      : found?.image ||
        "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1400&q=80";

  return {
    image,
    video: found?.video || null,
  };
}

function creatorInitials(name) {
  const parts = (name || "User").split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function Explore() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get("/recipes");
        setRecipes(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load explore posts.");
      } finally {
        setLoading(false);
      }
    };

    loadRecipes();
  }, []);

  const trendingAccounts = useMemo(() => {
    const byAuthor = new Map();
    recipes.forEach((recipe) => {
      const name = recipe.author_name || "Unknown Chef";
      const current = byAuthor.get(name) || {
        name,
        userId: recipe.user_id,
        posts: 0,
      };
      current.posts += 1;
      byAuthor.set(name, current);
    });
    return [...byAuthor.values()].sort((a, b) => b.posts - a.posts).slice(0, 5);
  }, [recipes]);

  return (
    <>
      <Navbar />
      <SidebarNav items={sidebarLinks} />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-6 lg:py-8 lg:pl-[104px]">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">

          <section className="space-y-5">
            <div className="surface-card border-slate-200/80 p-5">
              <h1 className="text-2xl font-bold text-slate-800">Explore Food Accounts</h1>
              <p className="mt-1 text-sm text-slate-500">
                Discover creator posts with food photos, short cooking clips, origin location, and dish ingredients.
              </p>
            </div>

            {loading && <p className="text-sm text-slate-500">Loading explore posts...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}

            {!loading &&
              !error &&
              recipes.map((recipe, index) => {
                const media = resolveMedia(recipe);
                const location = resolveLocation(recipe, index);
                const ingredients = Array.isArray(recipe.ingredients)
                  ? recipe.ingredients
                      .slice(0, 5)
                      .map((item) => item?.name || item)
                      .filter(Boolean)
                  : [];

                return (
                  <article
                    key={`explore-${recipe.id}`}
                    className="surface-card mx-auto w-full max-w-[760px] overflow-hidden border-slate-200/80"
                  >
                    <div className="flex items-center justify-between px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-xs font-semibold text-[#d66244]">
                          {creatorInitials(recipe.author_name)}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {recipe.author_name || "Unknown Chef"}
                          </p>
                          <p className="text-[11px] text-slate-400">{location}</p>
                        </div>
                      </div>
                      <Link
                        to={`/users/${recipe.user_id}`}
                        className="rounded-lg border border-[#f8c8bb] px-3 py-1 text-xs font-semibold text-[#d66244]"
                      >
                        View Account
                      </Link>
                    </div>

                    <img
                      src={media.image}
                      alt={recipe.title}
                      className="aspect-[16/10] w-full object-cover"
                    />

                    <div className="space-y-3 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/recipes/${recipe.id}`}
                          className="text-2xl font-bold leading-tight text-slate-800"
                        >
                          {recipe.title}
                        </Link>
                        <span className="muted-pill">{recipe.category}</span>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-600">{recipe.description}</p>

                      {media.video && (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Short video
                          </p>
                          <video
                            className="aspect-video w-full rounded-xl bg-slate-100 object-cover"
                            src={media.video}
                            controls
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            poster={media.image}
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Items used:
                        </span>
                        {ingredients.length > 0 ? (
                          ingredients.map((item) => (
                            <span key={`${recipe.id}-${item}`} className="muted-pill">
                              {item}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">Not available</span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}

            {!loading && !error && recipes.length === 0 && (
              <p className="text-sm text-slate-500">No explore posts available.</p>
            )}
          </section>

          <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block lg:h-fit">
            <section className="surface-card p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-700">Trending Accounts</h2>
              <ul className="space-y-2.5">
                {trendingAccounts.map((account) => (
                  <li key={`account-${account.name}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-500">
                        {creatorInitials(account.name)}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-700">{account.name}</p>
                        <p className="text-[11px] text-slate-400">{account.posts} posts</p>
                      </div>
                    </div>
                    <Link
                      to={`/users/${account.userId}`}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-[#d66244] hover:bg-[#fff1ed]"
                    >
                      Open
                    </Link>
                  </li>
                ))}
                {trendingAccounts.length === 0 && (
                  <p className="text-xs text-slate-400">No accounts found yet.</p>
                )}
              </ul>
            </section>

            <section className="surface-card border-[#f6d0c4] bg-[#fff4ef] p-4">
              <h2 className="text-sm font-semibold text-[#d66244]">Explore Tips</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                <li>Open accounts to see all recipes by creator.</li>
                <li>Watch short clips for quick cooking ideas.</li>
                <li>Check origin location before trying regional dishes.</li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
