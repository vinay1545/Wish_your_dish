import { showToast } from "./utils.js";

import { displayRecipes } from "./dom.js";
import { fetchCategories, fetchMealsByCategory } from "./api.js";

import { getCartItems, removeFromCart, updateCartCount } from "./cart.js";
import { fetchMealById } from "./api.js";






// Fetch categories and populate dropdown
export async function loadCategories() {
  const container = document.getElementById("categoryOptions");
  if (!container) {
    console.warn("categoryOptions container not found in DOM");
    return;
  }

  const res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?c=list");
  const data = await res.json();

  container.innerHTML = "";

  data.meals.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat.strCategory;
    btn.onclick = () => filterByCategory(cat.strCategory);
    container.appendChild(btn);
  });
}






// Load Favorites into recipeContainer as cards WITH VIEW + REMOVE
export async function loadFavorites() {
  const paginationEl = document.getElementById("paginationControls");
  if (paginationEl) paginationEl.classList.add("hidden");

  const container = document.getElementById("recipeContainer");
  if (!container) return;

  // Ensure grid mode (for cards)
  container.classList.remove("loading");
  container.classList.add("loaded");

  // Title that spans the grid
  container.innerHTML = `<h2 class="section-title">Your Favorites</h2>`;

  const favIds = JSON.parse(localStorage.getItem("favorites") || "[]");

  if (favIds.length === 0) {
    container.innerHTML += `
      <div class="center-wrapper">
        <p class="center-text">No favorite meals yet.</p>
      </div>
    `;
    return;
  }

  try {
    const meals = await Promise.all(favIds.map(id => fetchMealById(id)));
    // filter out nulls and render
    const validMeals = meals.map(r => r).filter(Boolean);
    if (validMeals.length === 0) {
      container.innerHTML += `
        <div class="center-wrapper">
          <p class="center-text">No favorite meals yet.</p>
        </div>
      `;
      return;
    }

    // render cards under the title
    validMeals.forEach(meal => {
      const card = document.createElement("div");
      card.className = "recipe-card";

      card.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <h3>${meal.strMeal}</h3>
        <p><strong>Category:</strong> ${meal.strCategory || "-"}</p>
        <p><strong>Area:</strong> ${meal.strArea || "-"}</p>
        <div class="card-buttons">
          <button class="view-btn">View</button>
          <button class="remove-fav-btn">❌ Remove</button>
        </div>
      `;

      card.querySelector(".view-btn").addEventListener("click", () => {
        if (window.showRecipeDetails) window.showRecipeDetails(meal);
        else showToast("Unable to open recipe details.");
      });

      card.querySelector(".remove-fav-btn").addEventListener("click", () => {
        let favs = JSON.parse(localStorage.getItem("favorites") || "[]");
        favs = favs.filter(id => id !== meal.idMeal);
        localStorage.setItem("favorites", JSON.stringify(favs));
        showToast("Removed from favorites");
        loadFavorites(); // refresh view
      });

      container.appendChild(card);
    });
  } catch (err) {
    console.error("Error loading favorites:", err);
    container.innerHTML += `
      <div class="center-wrapper">
        <p class="center-text">Failed to load favorites.</p>
      </div>
    `;
  }
}

window.loadFavorites = loadFavorites;






export function addToFavorites(mealId) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  if (!favorites.includes(mealId)) {
    favorites.push(mealId);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    showToast("Added to Favorites!");
  } else {
    showToast("Already in Favorites.");
  }
}







// Load categories dynamically and toggle panel
export async function toggleCategoryOptions() {
  const categoryPanel = document.getElementById("categoryOptions");
  if (!categoryPanel) return;

  categoryPanel.classList.toggle("hidden");

  if (!categoryPanel.hasChildNodes()) {
    const categories = await fetchCategories();
    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.textContent = cat.strCategory;
      btn.onclick = () => filterByCategory(cat.strCategory);
      categoryPanel.appendChild(btn);
    });
  }
}

// Filter handler
export async function filterByCategory(category) {
  const meals = await fetchMealsByCategory(category);
  displayRecipes(meals);
}

// TEMP: Filter by Area (cuisine) – define here or split later
export async function filterByArea(area) {
  const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`);
  const data = await res.json();
  displayRecipes(data.meals || []);
}

// 👇 Make available globally for HTML
window.toggleCategoryOptions = toggleCategoryOptions;
window.filterByCategory = filterByCategory;
window.filterByArea = filterByArea;






// Renders cart items in main container
export async function viewCart() {
  const paginationEl = document.getElementById("paginationControls");
  if (paginationEl) paginationEl.classList.add("hidden");

  const container = document.getElementById("recipeContainer");
  if (!container) return;

  // Ensure grid layout is active for cards
  container.classList.remove("loading");
  container.classList.add("loaded");

  // Always show the centered title spanning the grid
  container.innerHTML = `<h2 class="cart-title">Your Cart</h2>`;

  const cartItems = getCartItems();

  // If empty, show a centered message under the title and stop
  if (!cartItems || cartItems.length === 0) {
    container.innerHTML += `
      <div class="center-wrapper">
        <p class="center-text">Your cart is empty.</p>
      </div>
    `;
    return;
  }

  try {
    const meals = await Promise.all(cartItems.map(id => fetchMealById(id)));

    // create a fragment to minimize reflows
    const frag = document.createDocumentFragment();

    meals.forEach(meal => {
      if (!meal) return;

      const card = document.createElement("div");
      card.className = "recipe-card";

      card.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <h3>${meal.strMeal}</h3>
        <p><strong>Category:</strong> ${meal.strCategory}</p>
        <p><strong>Area:</strong> ${meal.strArea}</p>
        <div class="card-buttons">
          <button class="view-btn">View</button>
          <button class="remove-btn">❌ Remove</button>
        </div>
      `;

      // VIEW opens modal
      card.querySelector(".view-btn").addEventListener("click", () => {
        if (window.showRecipeDetails) window.showRecipeDetails(meal);
        else showToast("Unable to open recipe details.");
      });

      // REMOVE updates storage + UI
      card.querySelector(".remove-btn").addEventListener("click", () => {
        removeFromCart(meal.idMeal);
        updateCartCount();
        showToast("Removed from cart");
        // Refresh view (keeps title)
        viewCart();
      });

      frag.appendChild(card);
    });

    container.appendChild(frag);
  } catch (err) {
    console.error("Error loading cart meals:", err);
    showToast("Failed to load cart.");
    // show message below title
    container.innerHTML += `
      <div class="center-wrapper">
        <p class="center-text">Failed to load cart items.</p>
      </div>
    `;
  }
}


// make callable from navbar
window.viewCart = viewCart;


export function removeFromCartView(id) {
  removeFromCart(id);
  updateCartCount();
  showToast("Removed from cart");
  viewCart(); // Refresh
}




function removeFromFavorites(id) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  favorites = favorites.filter(favId => favId !== id);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  showToast("Removed from Favorites");

  // Refresh the favorites list
  loadFavorites();
}

window.viewCart = viewCart;
window.removeFromCartView = removeFromCartView;


window.loadFavorites = loadFavorites;
window.removeFromFavorites = removeFromFavorites;

