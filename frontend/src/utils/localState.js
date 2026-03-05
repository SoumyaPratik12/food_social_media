function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSavedRecipeIds() {
  return readJson("saved_recipe_ids", []);
}

export function toggleSavedRecipe(recipeId) {
  const ids = getSavedRecipeIds();
  const exists = ids.includes(recipeId);
  const next = exists ? ids.filter((id) => id !== recipeId) : [recipeId, ...ids];
  writeJson("saved_recipe_ids", next);
  return !exists;
}

export function isRecipeSaved(recipeId) {
  return getSavedRecipeIds().includes(recipeId);
}

export function markRecipeLiked(recipeId) {
  const ids = readJson("liked_recipe_ids", []);
  if (!ids.includes(recipeId)) {
    writeJson("liked_recipe_ids", [recipeId, ...ids]);
  }
}

export function getLikedRecipeIds() {
  return readJson("liked_recipe_ids", []);
}

export function addRecentlyViewed(recipe) {
  const list = readJson("recently_viewed_recipes", []);
  const compact = {
    id: recipe.id,
    title: recipe.title,
    image_url: recipe.image_url || null,
    author_username: recipe.author_username || "Unknown",
  };
  const deduped = [compact, ...list.filter((item) => item.id !== recipe.id)];
  writeJson("recently_viewed_recipes", deduped.slice(0, 8));
}

export function getRecentlyViewed() {
  return readJson("recently_viewed_recipes", []);
}

export function incrementCooked(recipeId) {
  const cooked = readJson("cooked_counts", {});
  cooked[recipeId] = (cooked[recipeId] || 0) + 1;
  writeJson("cooked_counts", cooked);
  return cooked[recipeId];
}
