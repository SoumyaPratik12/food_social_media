import { Link } from "react-router-dom";
import { getRecipeImage } from "../utils/recipeDisplay";

export default function RecipeCard({ recipe }) {
  return (
    <Link to={`/recipes/${recipe.id}`} className="card flex h-full flex-col overflow-hidden">
      <img
        src={getRecipeImage(recipe)}
        alt={recipe.title}
        className="block aspect-video w-full object-cover"
        onError={(event) => {
          event.currentTarget.src = "/dish-images/default.jpg";
        }}
      />
      <div className="flex grow flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-lg font-semibold text-slate-900">{recipe.title}</h3>

        <div className="flex flex-wrap gap-1.5">
          <span className="tag">{recipe.category}</span>
          <span className="tag">{recipe.cuisine_type}</span>
        </div>

        <p className="text-sm text-slate-600 line-clamp-2">{recipe.description}</p>

        <div className="mt-auto space-y-1 border-t border-slate-200 pt-3 text-xs text-slate-600">
          <p>Difficulty: {recipe.difficulty}</p>
          <p>Serves: {recipe.serving_size}</p>
          <p>Total Time: {recipe.prep_time + recipe.cook_time} min</p>
        </div>
      </div>
    </Link>
  );
}
