// jsfiles/main.js
import { displayRecipes, showRecipeDetails } from "./dom.js";
import { fetchMealById } from "./api.js";
import { updateCartCount } from "./cart.js";

const recipeContainer = document.getElementById("recipeContainer");
const paginationEl = document.getElementById("paginationControls");
const pageInfoEl = document.getElementById("pageInfo");
const prevBtn = document.getElementById("prevPageBtn");
const nextBtn = document.getElementById("nextPageBtn");

// 🔹 Mode: only "home" uses pagination
let currentMode = "home";

// 🔹 Home mode state: list of random pages (each page = batch of recipes)
let randomPages = [];   // array of arrays: [ [meal1,...], [mealN,...], ... ]
let homePageIndex = 0;  // 0-based index of current home page

// ================== SKELETON LOADING ==================
function showSkeletons() {
  document.getElementById("loadingMessage").classList.remove("hidden");
  recipeContainer.innerHTML = "";
  hidePagination();
}






// ================== PAGINATION HELPERS (HOME ONLY) ==================

function showPaginationForHome() {
  if (!paginationEl) return;

  paginationEl.classList.remove("hidden");
  const pageNumber = homePageIndex + 1;
  pageInfoEl.textContent = `Page ${pageNumber}`;

  prevBtn.disabled = homePageIndex === 0;
  // Next is always enabled; clicking it will fetch another random batch if needed
  nextBtn.disabled = false;
}

function hidePagination() {
  if (paginationEl) {
    paginationEl.classList.add("hidden");
  }
}

// ================== HOME (RANDOM) MODE LOGIC ==================

// Fetch a batch of random meals
async function fetchRandomBatch(count = 8) {
  const randomMeals = [];
  for (let i = 0; i < count; i++) {
    try {
      const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
      const data = await res.json();
      if (data.meals && data.meals.length > 0) {
        randomMeals.push(data.meals[0]);
      }
    } catch (err) {
      console.error("Error fetching random recipe:", err);
    }
  }
  return randomMeals;
}

// Ensure a random page exists at given index; fetch only if missing
async function ensureRandomPage(index) {
  if (randomPages[index]) {
    return randomPages[index];
  }
  const meals = await fetchRandomBatch();
  randomPages[index] = meals;
  return meals;
}

// Show home page for current homePageIndex
async function showHomePage() {
  currentMode = "home";
  showSkeletons();

  const meals = await ensureRandomPage(homePageIndex);
  document.getElementById("loadingMessage").classList.add("hidden");


  // Clear skeletons
  recipeContainer.innerHTML = "";

  if (meals && meals.length > 0) {
    displayRecipes(meals);
  } else {
    recipeContainer.innerHTML = "<p>Failed to load recipes.</p>";
  }

  showPaginationForHome();
}

// Exported if you ever want to reset pages & load fresh
export async function loadRandomRecipes() {
  homePageIndex = 0;
  randomPages = []; // reset pages
  await showHomePage();
}

// ================== SEARCH LOGIC (NO PAGINATION) ==================

export async function searchRecipes(query) {
  currentMode = "search";
  hidePagination();
  showSkeletons();

  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`;
    const res = await fetch(url);
    const data = await res.json();
    document.getElementById("loadingMessage").classList.add("hidden");


    // Clear skeletons
    recipeContainer.innerHTML = "";

    // after fetch and data parsed...
if (data.meals && data.meals.length > 0) {
  recipeContainer.classList.remove("loading");
  recipeContainer.classList.add("loaded");
  recipeContainer.innerHTML = "";
  displayRecipes(data.meals);
} else {
  recipeContainer.classList.remove("loading");
  recipeContainer.classList.add("loaded");
  recipeContainer.innerHTML = `
    <h2 class="section-title">Search Results</h2>
    <div class="center-wrapper">
      <p class="center-text">No recipes found.</p>
    </div>
  `;
}

  } catch (err) {
    recipeContainer.innerHTML = "<p>Error fetching recipes.</p>";
    console.error(err);
  }
}

// ================== INITIAL LOAD ==================

window.addEventListener("DOMContentLoaded", async () => {
  updateCartCount();

  const params = new URLSearchParams(window.location.search);
  const mealId = params.get("mealId");

  if (mealId) {
    try {
      const meal = await fetchMealById(mealId);
      if (meal) {
        displayRecipes([meal]);
        showRecipeDetails(meal);
        hidePagination();
      }
    } catch (err) {
      console.error("Error loading meal by id:", err);
      recipeContainer.innerHTML = "<p>Failed to load the selected recipe.</p>";
    } finally {
      sessionStorage.removeItem("pendingRecipeId");
      history.replaceState(null, "", "index.html");
    }
  } else {
    // First open → show home page
    await showHomePage();
  }

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.trim();
      if (query.length > 0) {
        searchRecipes(query);
      } else {
        // Back to home mode (but keep existing randomPages)
        currentMode = "home";
        showHomePage();
      }
    });
  }

  // Pagination buttons (HOME ONLY)
  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      if (currentMode !== "home") return;
      if (homePageIndex > 0) {
        homePageIndex--;
        showHomePage();
      }
    });

    nextBtn.addEventListener("click", () => {
      if (currentMode !== "home") return;
      homePageIndex++;
      showHomePage(); // fetch new random page if needed
    });
  }
});

// 🔹 Home nav item calls this (no re-fetch unless needed)
window.goHome = function () {
  currentMode = "home";
  showHomePage();
};
