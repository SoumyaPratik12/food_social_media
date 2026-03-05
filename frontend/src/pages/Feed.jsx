import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import FeedRecipeCard from "../components/FeedRecipeCard";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { getRecentlyViewed } from "../utils/localState";

const PAGE_SIZE = 9;

const fallbackRecipes = [
  {
    id: 1001,
    user_id: 1,
    author_username: "Sofia Romano",
    title: "Classic Tomato Basil Pasta",
    description: "A simple yet elegant Italian pasta with fresh cherry tomatoes, fragrant basil, and aged parmesan.",
    ingredients: ["pasta", "tomato", "basil"],
    steps: ["Boil", "Saute", "Serve"],
    image_url: "",
    location_origin: "Italy",
    like_count: 1243,
    comment_count: 89,
    mock_image: "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 1002,
    user_id: 2,
    author_username: "Emma Wilson",
    title: "Avocado Toast with Poached Egg",
    description: "Crispy artisan bread topped with creamy avocado, a perfectly poached egg, and microgreens.",
    ingredients: ["avocado", "egg", "bread"],
    steps: ["Toast", "Poach", "Assemble"],
    image_url: "",
    location_origin: "Australia",
    like_count: 892,
    comment_count: 45,
    mock_image: "https://images.unsplash.com/photo-1603046891744-120fdbf6a1b1?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 1003,
    user_id: 3,
    author_username: "Kenji Tanaka",
    title: "Tonkotsu Ramen Bowl",
    description: "Rich umami broth, springy noodles, and marinated egg finished with scallions and chashu.",
    ingredients: ["ramen", "broth", "egg"],
    steps: ["Prepare broth", "Cook noodles", "Assemble bowl"],
    image_url: "",
    location_origin: "Japan",
    like_count: 1567,
    comment_count: 98,
    mock_image: "https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=1200&q=80",
  },
];

const trendingCreatorsPool = [
  {
    id: "cr-1",
    name: "Sanjeev Kapoor",
    role: "Celebrity Chef",
    followers: "4.3M followers",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: "cr-2",
    name: "Pooja Dhingra",
    role: "Pastry Chef",
    followers: "1.2M followers",
    avatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: "cr-3",
    name: "Ranveer Brar",
    role: "Food Influencer",
    followers: "2.9M followers",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: "cr-4",
    name: "Kunal Kapur",
    role: "Chef Creator",
    followers: "1.8M followers",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: "cr-5",
    name: "Kabita Singh",
    role: "Home Cooking Influencer",
    followers: "3.1M followers",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: "cr-6",
    name: "Saransh Goila",
    role: "Modern Indian Chef",
    followers: "980K followers",
    avatar: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=120&q=80",
  },
];

function pickRandomItems(items, count) {
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export default function Feed() {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  const loadFeed = async (nextPage, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      const { data } = await api.get(`/feed?page=${nextPage}&page_size=${PAGE_SIZE}`);
      const nextData = data.length > 0 ? data : fallbackRecipes;
      setRecipes((prev) => (append ? [...prev, ...nextData] : nextData));
      setHasMore(data.length === PAGE_SIZE && data.length > 0);
      setPage(nextPage);
      setError("");
    } catch (err) {
      if (!append) {
        setRecipes(fallbackRecipes);
        setHasMore(false);
        setError("");
      } else {
        setError(err.response?.data?.detail || "Failed to load feed.");
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadFeed(1);
    setRecentlyViewed(getRecentlyViewed());
  }, []);

  const handleLoadMore = () => {
    if (!hasMore || loadingMore) return;
    loadFeed(page + 1, true);
  };

  const visibleRecipes = useMemo(() => recipes, [recipes]);
  const trendingCreators = useMemo(() => pickRandomItems(trendingCreatorsPool, 3), []);

  const topCreators = useMemo(() => {
    const byCreator = recipes.reduce((acc, recipe) => {
      const key = `${recipe.user_id}-${recipe.author_username}`;
      const current = acc.get(key) || { name: recipe.author_username, count: 0, userId: recipe.user_id };
      current.count += 1;
      acc.set(key, current);
      return acc;
    }, new Map());
    return [...byCreator.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  }, [recipes]);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-4">
        <h1 className="sr-only">Latest Recipes</h1>

        <div className="mx-auto grid max-w-[1120px] gap-5 xl:grid-cols-[minmax(0,1fr)_240px]">
          <section className="space-y-4">
            {loading && <p>Loading feed...</p>}
            {error && (
              <div className="flex items-center gap-4">
                <p className="text-red-600">{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    loadFeed(1);
                  }}
                  className="brand-btn"
                >
                  Retry
                </button>
              </div>
            )}
            {!loading && !error && visibleRecipes.length === 0 && <p className="text-sm text-slate-500">No recipes yet.</p>}

            {!loading &&
              !error &&
              visibleRecipes.map((recipe) => <FeedRecipeCard key={recipe.id} recipe={recipe} />)}

            {!loading && !error && recipes.length > 0 && hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="brand-btn disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </section>

          <aside className="hidden space-y-3 xl:block xl:sticky xl:top-20 xl:h-fit">
            <section className="panel">
              <h2 className="mb-2 text-xs font-semibold text-slate-700">Trending Creators</h2>
              <ul className="space-y-3">
                {trendingCreators.map((creator) => (
                  <li key={`trend-creator-${creator.id}`}>
                    <div className="flex items-center gap-2">
                      <img
                        src={creator.avatar}
                        alt={creator.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-700">{creator.name}</p>
                        <p className="text-[10px] text-slate-400">{creator.role}</p>
                        <p className="text-[10px] text-slate-400">{creator.followers}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <h2 className="mb-2 text-xs font-semibold text-slate-700">Top Creators</h2>
              <ul className="space-y-1.5 text-xs">
                {topCreators.map((creator) => (
                  <li key={`creator-${creator.userId}`}>
                    <Link to={`/users/${creator.userId}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 transition hover:bg-white">
                      <div>
                        <span className="block font-semibold text-slate-700">{creator.name}</span>
                        <span className="text-[10px] text-slate-400">{creator.count} recipes</span>
                      </div>
                      <span className="rounded-full border border-[#f9c3b5] px-2 py-0.5 text-[10px] text-[#ef6a4a]">Follow</span>
                    </Link>
                  </li>
                ))}
                {topCreators.length === 0 && <p className="text-xs text-slate-400">No creators yet.</p>}
              </ul>
            </section>

            <section className="panel">
              <h2 className="mb-2 text-xs font-semibold text-slate-700">Recently Viewed</h2>
              <ul className="space-y-2 text-xs">
                {recentlyViewed.map((recipe) => (
                  <li key={`recent-${recipe.id}`}>
                    <Link to={`/recipes/${recipe.id}`} className="block rounded-lg px-2 py-1 transition hover:bg-white">
                      <p className="font-semibold text-slate-700">{recipe.title}</p>
                      <p className="text-[10px] text-slate-400">{recipe.author_username}</p>
                    </Link>
                  </li>
                ))}
                {recentlyViewed.length === 0 && <p className="text-[10px] text-slate-400">Your recently viewed recipes will appear here.</p>}
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
