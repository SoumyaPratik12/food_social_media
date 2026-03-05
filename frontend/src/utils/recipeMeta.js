const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8010";

const countryCodeMap = {
  India: "IN",
  Italy: "IT",
  Mexico: "MX",
  Japan: "JP",
  Thailand: "TH",
  Spain: "ES",
  France: "FR",
  Greece: "GR",
  Turkey: "TR",
  Korea: "KR",
  China: "CN",
  USA: "US",
};

const fallbackCountries = ["India", "Italy", "Mexico", "Japan", "Thailand", "Spain"];

const difficultyBands = ["Easy", "Medium", "Hard"];

function normalizeSeed(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 1;
}

function titleToken(title = "") {
  return title
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join("");
}

export function getRecipeImageUrl(recipe) {
  if (recipe?.image_url) return `${API_URL}${recipe.image_url}`;
  return "https://placehold.co/960x540/F3F4F6/111827?text=Dish+Image";
}

export function getCreatorInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function deriveRecipeMeta(recipe) {
  const seed = normalizeSeed(recipe?.id);
  const ingredientCount = Array.isArray(recipe?.ingredients) ? recipe.ingredients.length : 4;
  const stepCount = Array.isArray(recipe?.steps) ? recipe.steps.length : 4;
  const detectedCountry = recipe?.location_origin?.trim();
  const country = detectedCountry || fallbackCountries[seed % fallbackCountries.length];
  const difficultyIndex = Math.min(
    2,
    Math.floor((ingredientCount + stepCount + (seed % 3)) / 5)
  );

  return {
    country,
    flagCode: countryCodeMap[country] || "GL",
    cookTime: 12 + ((seed * 9 + ingredientCount * 4 + stepCount * 3) % 76),
    calories: 230 + ((seed * 61 + ingredientCount * 17) % 390),
    servings: 2 + ((seed + stepCount) % 5),
    difficulty: difficultyBands[difficultyIndex],
    rating: Number((3.6 + ((seed * 19) % 14) / 10).toFixed(1)),
  };
}

export function buildRecipeTags(recipe) {
  const meta = deriveRecipeMeta(recipe);
  const tags = [];

  if (meta.country) {
    tags.push(`#${meta.country.replace(/\s+/g, "")}`);
  }

  if (Array.isArray(recipe?.ingredients) && recipe.ingredients.length > 0) {
    const ingredientTag = titleToken(recipe.ingredients[0]);
    if (ingredientTag) tags.push(`#${ingredientTag}`);
  }

  tags.push(meta.calories < 360 ? "#LightMeal" : "#ComfortFood");
  tags.push(meta.difficulty === "Easy" ? "#QuickMeals" : "#ChefMode");

  return tags.slice(0, 4);
}
