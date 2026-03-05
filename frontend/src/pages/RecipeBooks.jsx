import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

function BookCover({ title, cover }) {
  if (cover) {
    return (
      <img
        src={`${import.meta.env.VITE_API_URL || "http://localhost:8010"}${cover}`}
        alt={title}
        className="h-36 w-full rounded-lg object-cover"
      />
    );
  }

  return (
    <div className="grid h-36 grid-cols-2 grid-rows-2 gap-2 rounded-lg bg-slate-100 p-2">
      <div className="rounded bg-[#fee7df]" />
      <div className="rounded bg-[#ffeede]" />
      <div className="rounded bg-[#fef3e8]" />
      <div className="rounded bg-[#fff7f2]" />
    </div>
  );
}

export default function RecipeBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visibility, setVisibility] = useState("Public");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", region: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadBooks = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/recipe-books");
      setBooks(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load collections.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const createCollection = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      setError("");
      await api.post("/recipe-books", form);
      setForm({ title: "", description: "", region: "" });
      setShowCreateForm(false);
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create collection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-4">
        <section className="mx-auto mb-5 flex max-w-[1120px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="rounded-lg bg-[#ef6a4a] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#f5866d]"
              onClick={() => setShowCreateForm((value) => !value)}
            >
              Create Collection
            </button>

            <div className="flex items-center rounded-full border border-slate-200 bg-white p-1 text-xs">
              {["Public", "Private"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setVisibility(option)}
                  className={`rounded-full px-3 py-1 ${
                    visibility === option ? "bg-[#fce4de] font-semibold text-[#d35a3e]" : "text-slate-500"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">Visibility: {visibility}</p>
        </section>

        {showCreateForm && (
          <form onSubmit={createCollection} className="panel mx-auto mb-5 grid max-w-[1120px] gap-3 md:grid-cols-3">
            <input
              value={form.title}
              onChange={(event) => setForm((value) => ({ ...value, title: event.target.value }))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              placeholder="Collection name"
              required
            />
            <input
              value={form.region}
              onChange={(event) => setForm((value) => ({ ...value, region: event.target.value }))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              placeholder="Region"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#ef6a4a] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#f5866d] disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Save Collection"}
            </button>
            <textarea
              value={form.description}
              onChange={(event) => setForm((value) => ({ ...value, description: event.target.value }))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs md:col-span-3"
              rows={3}
              placeholder="Short description"
              required
            />
          </form>
        )}

        <div className="mx-auto max-w-[1120px]">
          {loading && <p className="text-xs text-slate-500">Loading collections...</p>}
          {error && <p className="mb-4 text-xs text-red-600">{error}</p>}
        </div>

        <section className="mx-auto grid max-w-[1120px] gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {!loading &&
            books.map((book) => (
              <Link key={book.id} to={`/recipe-books/${book.id}`} className="surface-card space-y-2.5 border-[#e8eaef] p-3">
                <BookCover title={book.title} cover={book.cover_image_url} />
                <div className="space-y-2">
                  <h2 className="text-base font-bold text-slate-800">{book.title}</h2>
                  <p className="text-xs text-slate-500">{book.entry_count} recipes</p>
                  <div className="flex items-center justify-between">
                    <span className="muted-pill px-2 py-0.5 text-[10px]">{book.region}</span>
                    <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      {visibility}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          {!loading && books.length === 0 && (
            <p className="text-xs text-slate-500">No collections found.</p>
          )}
        </section>
      </main>
    </>
  );
}
