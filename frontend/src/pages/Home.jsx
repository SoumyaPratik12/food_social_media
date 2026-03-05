import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FeaturedRecipe from "../components/FeaturedRecipe";
import Navbar from "../components/Navbar";
import RecipeCard from "../components/RecipeCard";
import api from "../services/api";
import { getRecipeImage } from "../utils/recipeDisplay";

const PAGE_SIZE = 10;
const REGIONAL_HIGHLIGHTS = [
  { region: "North India", dish: "Kashmiri Dum Aloo" },
  { region: "West India", dish: "Undhiyu" },
  { region: "South India", dish: "Masala Dosa" },
  { region: "East India", dish: "Mishti Doi" },
  { region: "Northeast India", dish: "Chak-Hao Kheer" },
];
const STATE_DISH_HIGHLIGHTS = [
  { state: "Jammu & Kashmir", dish: "Kashmiri Dum Aloo" },
  { state: "Delhi", dish: "Shahi Tukda" },
  { state: "Odisha", dish: "Dahi Bara Aloo Dum" },
  { state: "Odisha", dish: "Dalma" },
  { state: "Tamil Nadu", dish: "Masala Dosa" },
  { state: "Tamil Nadu", dish: "Chettinad Vegetable Kurma" },
  { state: "West Bengal", dish: "Mishti Doi" },
  { state: "Bihar", dish: "Litti Chokha" },
  { state: "Gujarat", dish: "Undhiyu" },
  { state: "West Bengal", dish: "Sandesh" },
  { state: "Karnataka", dish: "Ragi Idli" },
  { state: "Madhya Pradesh", dish: "Millet Dal Bafla Bowl" },
  { state: "Manipur", dish: "Chak-Hao Kheer" },
];
const STATE_DISH_TITLES = new Set(
  STATE_DISH_HIGHLIGHTS.map((item) => item.dish.trim().toLowerCase())
);

function getDaySeed() {
  const now = new Date();
  const key = `${now.getUTCFullYear()}-${now.getUTCMonth() + 1}-${now.getUTCDate()}`;
  let seed = 0;
  for (let index = 0; index < key.length; index += 1) {
    seed = (seed * 31 + key.charCodeAt(index)) % 1000003;
  }
  return seed;
}

function getDaysAgo(value) {
  if (!value) return 9999;
  const createdAt = new Date(value);
  const time = createdAt.getTime();
  if (Number.isNaN(time)) return 9999;
  const diffMs = Date.now() - time;
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function scoreDishOfDayCandidate(recipe) {
  const likes = Number(recipe.likes_count || 0);
  const daysAgo = getDaysAgo(recipe.created_at);
  const title = (recipe.title || "").trim().toLowerCase();
  const cuisine = (recipe.cuisine_type || "").trim().toLowerCase();

  let score = likes * 3;

  if (daysAgo <= 2) score += 42;
  else if (daysAgo <= 7) score += 28;
  else if (daysAgo <= 30) score += 14;

  if (STATE_DISH_TITLES.has(title)) score += 26;
  if (cuisine.includes("indian")) score += 12;
  if (recipe.authenticity_tag) score += 8;

  return score;
}

function pickDishOfTheDay(recipes) {
  if (!recipes?.length) return null;

  const sorted = [...recipes].sort((a, b) => {
    const scoreDiff = scoreDishOfDayCandidate(b) - scoreDishOfDayCandidate(a);
    if (scoreDiff !== 0) return scoreDiff;
    return (b.likes_count || 0) - (a.likes_count || 0);
  });

  const poolSize = Math.min(8, sorted.length);
  const candidatePool = sorted.slice(0, poolSize);
  const seed = getDaySeed();
  const index = seed % candidatePool.length;
  return candidatePool[index];
}

function buildParams() {
  const params = new URLSearchParams();
  params.set("limit", String(PAGE_SIZE));
  params.set("offset", "0");

  return params.toString();
}

export default function Home() {
  const [latestRecipes, setLatestRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [facetRecipes, setFacetRecipes] = useState([]);
  const [canScrollLatestLeft, setCanScrollLatestLeft] = useState(false);
  const [canScrollLatestRight, setCanScrollLatestRight] = useState(false);
  const [canScrollStateLeft, setCanScrollStateLeft] = useState(false);
  const [canScrollStateRight, setCanScrollStateRight] = useState(false);
  const latestScrollerRef = useRef(null);
  const stateScrollerRef = useRef(null);

  const regionalDishes = useMemo(() => {
    return REGIONAL_HIGHLIGHTS.map((entry) => {
      const matchedRecipe = facetRecipes.find(
        (recipe) => recipe.title.toLowerCase() === entry.dish.toLowerCase()
      );

      if (matchedRecipe) {
        return {
          ...entry,
          id: matchedRecipe.id,
          title: matchedRecipe.title,
          image: getRecipeImage(matchedRecipe),
        };
      }

      return {
        ...entry,
        id: null,
        title: entry.dish,
        image: getRecipeImage({ title: entry.dish }),
      };
    });
  }, [facetRecipes]);
  const stateWiseDishes = useMemo(() => {
    return STATE_DISH_HIGHLIGHTS.map((entry) => {
      const matchedRecipe = facetRecipes.find(
        (recipe) => recipe.title.toLowerCase() === entry.dish.toLowerCase()
      );

      if (matchedRecipe) {
        return {
          ...entry,
          id: matchedRecipe.id,
          title: matchedRecipe.title,
          image: getRecipeImage(matchedRecipe),
        };
      }

      return {
        ...entry,
        id: null,
        title: entry.dish,
        image: getRecipeImage({ title: entry.dish }),
      };
    });
  }, [facetRecipes]);
  const featured = useMemo(() => pickDishOfTheDay(facetRecipes), [facetRecipes]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const { data } = await api.get("/recipes?limit=50&offset=0");
        setFacetRecipes(data || []);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load recipe data.");
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    const loadLatestRecipes = async () => {
      try {
        setLoading(true);
        setError("");
        const query = buildParams();
        const { data } = await api.get(`/recipes?${query}`);
        setLatestRecipes(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load latest recipes.");
      } finally {
        setLoading(false);
      }
    };

    loadLatestRecipes();
  }, []);

  useEffect(() => {
    const updateLatestScrollState = () => {
      const scroller = latestScrollerRef.current;
      if (!scroller) return;

      const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
      setCanScrollLatestLeft(scroller.scrollLeft > 8);
      setCanScrollLatestRight(maxScrollLeft - scroller.scrollLeft > 8);
    };

    updateLatestScrollState();
    window.addEventListener("resize", updateLatestScrollState);

    return () => {
      window.removeEventListener("resize", updateLatestScrollState);
    };
  }, [latestRecipes]);

  useEffect(() => {
    const updateStateScrollState = () => {
      const scroller = stateScrollerRef.current;
      if (!scroller) return;

      const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
      setCanScrollStateLeft(scroller.scrollLeft > 8);
      setCanScrollStateRight(maxScrollLeft - scroller.scrollLeft > 8);
    };

    updateStateScrollState();
    window.addEventListener("resize", updateStateScrollState);

    return () => {
      window.removeEventListener("resize", updateStateScrollState);
    };
  }, [stateWiseDishes]);

  const scrollLatestByPage = (direction) => {
    const scroller = latestScrollerRef.current;
    if (!scroller) return;

    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.85,
      behavior: "smooth",
    });
  };

  const scrollStateByPage = (direction) => {
    const scroller = stateScrollerRef.current;
    if (!scroller) return;

    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.85,
      behavior: "smooth",
    });
  };

  return (
    <>
      <Navbar />
      <main className="app-container relative page-section">
        <div className="pointer-events-none absolute -left-52 top-24 hidden xl:block">
          <img
            src="/dish-images/masala-dosa-ai-hq.jpg"
            alt=""
            className="h-[420px] w-[280px] rounded-3xl object-cover opacity-10"
          />
        </div>
        <div className="pointer-events-none absolute -right-52 top-[460px] hidden xl:block">
          <img
            src="/dish-images/kashmiri-dum-aloo-ai-hq.jpg"
            alt=""
            className="h-[420px] w-[280px] rounded-3xl object-cover opacity-10"
          />
        </div>

        <div className="relative z-10 space-y-8">
          <header className="mx-auto max-w-4xl text-center">
            <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">"Discover Recipes and Discover Taste"</h1>
          </header>

          <section className="space-y-3">
            <div className="space-y-1">
              <h2 className="section-title">Dish of the Day</h2>
              <p className="text-sm text-slate-600">
                Changes daily based on trending picks, new additions, and state-wise relevance.
              </p>
            </div>
            <FeaturedRecipe recipe={featured} />
          </section>

          <section className="space-y-4">
            <h2 className="section-title">Famous Regional Dishes</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {regionalDishes.map((item) => {
                const cardContent = (
                  <>
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-40 w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src = "/dish-images/default.jpg";
                      }}
                    />
                    <div className="space-y-1 p-3">
                      <p className="text-xs font-medium text-slate-500">{item.region}</p>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    </div>
                  </>
                );

                if (item.id) {
                  return (
                    <Link key={item.region} to={`/recipes/${item.id}`} className="card overflow-hidden">
                      {cardContent}
                    </Link>
                  );
                }

                return (
                  <article key={item.region} className="card overflow-hidden">
                    {cardContent}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="section-title">State-wise Dishes of India</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Popular dishes mapped to Indian states across different regions.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollStateByPage(-1)}
                  disabled={!canScrollStateLeft}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-xl text-slate-700 shadow-sm disabled:opacity-40"
                  aria-label="Scroll state dishes left"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => scrollStateByPage(1)}
                  disabled={!canScrollStateRight}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-xl text-slate-700 shadow-sm disabled:opacity-40"
                  aria-label="Scroll state dishes right"
                >
                  ›
                </button>
              </div>
            </div>
            <div
              ref={stateScrollerRef}
              onScroll={() => {
                const scroller = stateScrollerRef.current;
                if (!scroller) return;
                const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
                setCanScrollStateLeft(scroller.scrollLeft > 8);
                setCanScrollStateRight(maxScrollLeft - scroller.scrollLeft > 8);
              }}
              className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth"
            >
              {stateWiseDishes.map((item) => {
                const cardContent = (
                  <>
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-40 w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src = "/dish-images/default.jpg";
                      }}
                    />
                    <div className="space-y-1 p-3">
                      <p className="text-xs font-medium text-slate-500">{item.state}</p>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    </div>
                  </>
                );

                if (item.id) {
                  return (
                    <Link
                      key={`${item.state}-${item.title}`}
                      to={`/recipes/${item.id}`}
                      className="card w-[88%] shrink-0 snap-start overflow-hidden sm:w-[48%] lg:w-[24%]"
                    >
                      {cardContent}
                    </Link>
                  );
                }

                return (
                  <article
                    key={`${item.state}-${item.title}`}
                    className="card w-[88%] shrink-0 snap-start overflow-hidden sm:w-[48%] lg:w-[24%]"
                  >
                    {cardContent}
                  </article>
                );
              })}
            </div>
          </section>

          <section id="latest-recipes" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="section-title">Latest Recipes</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollLatestByPage(-1)}
                  disabled={!canScrollLatestLeft}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-xl text-slate-700 shadow-sm disabled:opacity-40"
                  aria-label="Scroll left"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => scrollLatestByPage(1)}
                  disabled={!canScrollLatestRight}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-xl text-slate-700 shadow-sm disabled:opacity-40"
                  aria-label="Scroll right"
                >
                  ›
                </button>
              </div>
            </div>

            {loading && <p className="text-sm text-slate-600">Loading recipes...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}

            {!loading && !error && (
              <div
                ref={latestScrollerRef}
                onScroll={() => {
                  const scroller = latestScrollerRef.current;
                  if (!scroller) return;
                  const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
                  setCanScrollLatestLeft(scroller.scrollLeft > 8);
                  setCanScrollLatestRight(maxScrollLeft - scroller.scrollLeft > 8);
                }}
                className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth"
              >
                {latestRecipes.map((recipe) => (
                  <div key={recipe.id} className="w-[88%] shrink-0 snap-start sm:w-[48%] lg:w-[24%]">
                    <RecipeCard recipe={recipe} />
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && latestRecipes.length === 0 && (
              <p className="text-sm text-slate-600">No recipes found for selected filters.</p>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
