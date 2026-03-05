import { Link } from "react-router-dom";
import { buildRecipeTags, deriveRecipeMeta, getCreatorInitials, getRecipeImageUrl } from "../utils/recipeMeta";

export default function FeedRecipeCard({ recipe }) {
  const tags = buildRecipeTags(recipe);
  const meta = deriveRecipeMeta(recipe);
  const imageSrc = recipe.mock_image || getRecipeImageUrl(recipe);

  return (
    <article className="surface-card overflow-hidden border-[#e8eaef]">
      <div className="flex items-center justify-between px-3 py-2.5">
        <Link to={`/users/${recipe.user_id}`} className="flex items-center gap-3">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-[#ef6a4a]">
            {getCreatorInitials(recipe.author_username)}
          </span>
          <span>
            <span className="block text-xs font-semibold text-slate-700">{recipe.author_username}</span>
            <span className="block text-[10px] text-slate-400">in {meta.country}</span>
          </span>
        </Link>
        <button
          type="button"
          className="rounded-full border border-[#f9c3b5] px-2.5 py-1 text-[10px] font-semibold text-[#ef6a4a] transition hover:bg-[#fce4de]"
        >
          Follow
        </button>
      </div>

      <Link to={`/recipes/${recipe.id}`} className="block">
        <img
          src={imageSrc}
          alt={recipe.title}
          className="aspect-video w-full object-cover"
        />
      </Link>

      <div className="space-y-2.5 p-3">
        <h2 className="text-lg font-bold text-slate-800">{recipe.title}</h2>
        <p
          className="text-xs text-slate-500"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {recipe.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span key={tag} className="muted-pill px-2 py-0.5 text-[10px]">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t pt-2 text-xs text-slate-500">
          <span>♡ {recipe.like_count}</span>
          <span>◦ {recipe.comment_count}</span>
          <button type="button" className="transition hover:text-[#ef6a4a]">
            ⌂
          </button>
          <button type="button" className="transition hover:text-[#ef6a4a]">
            ↗
          </button>
        </div>
      </div>
    </article>
  );
}
