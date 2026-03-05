import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8010";
const SAMPLE_CREATORS = [
  { id: 1, label: "ChefAarav (1)" },
  { id: 2, label: "SpiceMira (2)" },
  { id: 3, label: "TandoorRiya (3)" },
];

function getBookCoverSrc(path) {
  if (!path) return "/dish-images/default.jpg";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/uploads/")) return `${API_URL}${path}`;
  return path;
}

function BookCard({ book, onSave, savingBookId }) {
  return (
    <article className="card overflow-hidden">
      <img src={getBookCoverSrc(book.cover_image_path)} alt={book.title} className="h-40 w-full object-cover" />
      <div className="space-y-3 p-4">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-slate-900">{book.title}</h3>
          <p className="line-clamp-2 text-sm text-slate-600">{book.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="tag">{book.cuisine_or_theme}</span>
          <span className="tag">{book.total_recipes} recipes</span>
          <span className="tag">{book.saves_count} saves</span>
          <span className="tag">{book.likes_count} likes</span>
        </div>

        <p className="text-xs text-slate-500">By {book.creator_name}</p>

        <div className="flex gap-2">
          <Link to={`/recipe-books/${book.id}`} className="btn-primary text-center">
            View Book
          </Link>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onSave(book.id)}
            disabled={savingBookId === book.id}
          >
            {savingBookId === book.id ? "Saving..." : "Save Book"}
          </button>
        </div>
      </div>
    </article>
  );
}

function BookSection({ title, subtitle, books, onSave, savingBookId }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="section-subtitle">{subtitle}</p>
      </div>
      {books.length === 0 ? (
        <p className="text-sm text-slate-500">No recipe books available in this section.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => (
            <BookCard key={`${title}-${book.id}`} book={book} onSave={onSave} savingBookId={savingBookId} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function RecipeBooks() {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [regionalBooks, setRegionalBooks] = useState([]);
  const [creatorBooks, setCreatorBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    creator_id: 1,
    title: "",
    description: "",
    cuisine_or_theme: "",
    cover_image_path: "",
  });
  const [saveUserId, setSaveUserId] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savingBookId, setSavingBookId] = useState(null);

  const loadDiscovery = async () => {
    try {
      setLoading(true);
      setError("");
      const [featuredRes, trendingRes, regionalRes, creatorRes] = await Promise.all([
        api.get("/recipe-books?section=featured&limit=6&offset=0"),
        api.get("/recipe-books?section=trending&limit=6&offset=0"),
        api.get("/recipe-books?section=regional&limit=6&offset=0"),
        api.get("/recipe-books?section=creator&limit=6&offset=0"),
      ]);
      setFeaturedBooks(featuredRes.data || []);
      setTrendingBooks(trendingRes.data || []);
      setRegionalBooks(regionalRes.data || []);
      setCreatorBooks(creatorRes.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load recipe books.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscovery();
  }, []);

  const createBook = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      setError("");
      await api.post("/recipe-books", {
        creator_id: Number(form.creator_id),
        title: form.title,
        description: form.description,
        cuisine_or_theme: form.cuisine_or_theme,
        cover_image_path: form.cover_image_path || null,
      });
      setForm({
        creator_id: form.creator_id,
        title: "",
        description: "",
        cuisine_or_theme: "",
        cover_image_path: "",
      });
      await loadDiscovery();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create recipe book.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveBook = async (bookId) => {
    try {
      setSavingBookId(bookId);
      setError("");
      await api.post(`/recipe-books/${bookId}/save`, { user_id: Number(saveUserId) });
      await loadDiscovery();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save recipe book.");
    } finally {
      setSavingBookId(null);
    }
  };

  return (
    <>
      <Navbar />
      <main className="app-container page-section space-y-8">
        <section className="card p-5 sm:p-6">
          <h1 className="text-2xl font-semibold text-slate-900">Recipe Book Discovery</h1>
          <p className="mt-1 text-sm text-slate-600">
            Discover creator collections and build structured cooking knowledge.
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="section-title">Create Recipe Book</h2>
          <p className="section-subtitle">Creator-side book creation with theme and cover image path.</p>
          <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={createBook}>
            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600">Creator</span>
              <select
                className="field"
                value={form.creator_id}
                onChange={(event) => setForm((prev) => ({ ...prev, creator_id: Number(event.target.value) }))}
              >
                {SAMPLE_CREATORS.map((creator) => (
                  <option key={creator.id} value={creator.id}>
                    {creator.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600">Cuisine or Theme</span>
              <input
                className="field"
                value={form.cuisine_or_theme}
                onChange={(event) => setForm((prev) => ({ ...prev, cuisine_or_theme: event.target.value }))}
                placeholder="Regional Indian, Festival Desserts..."
                required
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-slate-600">Book Title</span>
              <input
                className="field"
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="10 Quick Indian Breakfasts"
                required
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-slate-600">Description</span>
              <textarea
                className="field min-h-24"
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Short utility-focused description..."
                required
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-slate-600">Cover Image Path (optional)</span>
              <input
                className="field"
                value={form.cover_image_path}
                onChange={(event) => setForm((prev) => ({ ...prev, cover_image_path: event.target.value }))}
                placeholder="/dish-images/masala-dosa-ai-hq.jpg"
              />
            </label>

            <button type="submit" className="btn-primary md:col-span-2" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Recipe Book"}
            </button>
          </form>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="section-title">Save Book As User</h2>
          <p className="section-subtitle">Choose a demo user id for Save Book action.</p>
          <div className="mt-3 max-w-xs">
            <select
              className="field"
              value={saveUserId}
              onChange={(event) => setSaveUserId(Number(event.target.value))}
            >
              {SAMPLE_CREATORS.map((creator) => (
                <option key={`save-${creator.id}`} value={creator.id}>
                  {creator.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading && <p className="text-sm text-slate-600">Loading recipe books...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && (
          <>
            <BookSection
              title="Featured Recipe Books"
              subtitle="Popular creator collections with strong likes + saves."
              books={featuredBooks}
              onSave={saveBook}
              savingBookId={savingBookId}
            />
            <BookSection
              title="Trending Recipe Books"
              subtitle="Collections currently being saved by the community."
              books={trendingBooks}
              onSave={saveBook}
              savingBookId={savingBookId}
            />
            <BookSection
              title="Regional Cuisine Books"
              subtitle="Indian and regional-focused recipe book collections."
              books={regionalBooks}
              onSave={saveBook}
              savingBookId={savingBookId}
            />
            <BookSection
              title="Creator Collections"
              subtitle="Books authored by creators on this platform."
              books={creatorBooks}
              onSave={saveBook}
              savingBookId={savingBookId}
            />
          </>
        )}
      </main>
    </>
  );
}
