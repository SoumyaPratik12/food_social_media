import { Link } from "react-router-dom";
import { getRecipeImage } from "../utils/recipeDisplay";

export default function FeaturedRecipe({ recipe }) {
  if (!recipe) {
    return (
      <section className="card p-6">
        <h2 className="section-title">Featured Dish of the Day</h2>
        <p className="section-subtitle">No featured recipe available right now.</p>
      </section>
    );
  }

  return (
    <section className="card overflow-hidden">
      <img
        src={getRecipeImage(recipe)}
        alt={recipe.title}
        className="h-64 w-full object-cover sm:h-72"
        onError={(event) => {
          event.currentTarget.src = "/dish-images/default.jpg";
        }}
      />
      <div className="space-y-4 p-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Featured Dish of the Day
          </p>
          <h2 className="text-2xl font-semibold text-slate-900">{recipe.title}</h2>
          <p className="text-sm text-slate-600">{recipe.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="tag">{recipe.cuisine_type}</span>
          <span className="tag">{recipe.difficulty}</span>
          <span className="tag">Serves {recipe.serving_size}</span>
          <span className="tag">{recipe.prep_time + recipe.cook_time} min total</span>
        </div>
        <Link to={`/recipes/${recipe.id}`} className="btn-primary inline-flex">
          View Recipe
        </Link>
      </div>
    </section>
  );
}
