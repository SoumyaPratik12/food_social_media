const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8010";

const recipeImageByTitle = {
  "paneer tikka platter": "/dish-images/paneer-tikka-platter-ai-hq.jpg",
  "kashmiri dum aloo": "/dish-images/kashmiri-dum-aloo-ai-hq.jpg",
  "shahi tukda": "/dish-images/shahi-tukda-ai-hq.jpg",
  "masala dosa": "/dish-images/masala-dosa-ai-hq.jpg",
  "chettinad vegetable kurma": "/dish-images/chettinad-kurma-ai-hq.jpg",
  "mishti doi": "/dish-images/mishti-doi-ai-hq.jpg",
  "litti chokha": "/dish-images/litti-chokha-ai-hq.jpg",
  undhiyu: "/dish-images/undhiyu-ai-hq.jpg",
  sandesh: "/dish-images/sandesh-ai-hq.jpg",
  "ragi idli": "/dish-images/ragi-idli-ai-hq.jpg",
  "millet dal bafla bowl": "/dish-images/millet-dal-bafla-ai-hq.jpg",
  "chak-hao kheer": "/dish-images/chak-hao-kheer-ai-hq.jpg",
  "dahi bara aloo dum": "/dish-images/dahi-bara-aloo-dum.jpg",
  "dahi bara alu dum": "/dish-images/dahi-bara-aloo-dum.jpg",
  dalma: "/dish-images/dalma.jpg",
};

export function getRecipeImage(recipe) {
  if (recipe?.image_path) {
    return `${API_URL}${recipe.image_path}`;
  }
  const title = (recipe?.title || "").trim().toLowerCase();
  if (title && recipeImageByTitle[title]) {
    return recipeImageByTitle[title];
  }
  return "/dish-images/default.jpg";
}

export function formatIngredient(item) {
  if (!item) return "";
  if (typeof item === "string") return item;
  return [item.quantity, item.unit, item.name].filter(Boolean).join(" ");
}

export function normalizeStep(step) {
  if (!step) return "";
  if (typeof step === "string") return step;
  return step.instruction || "";
}
