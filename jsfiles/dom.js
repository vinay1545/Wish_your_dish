


import { isLoggedIn } from "./auth.js";
import { addToCart, isInCart, updateCartCount } from "./cart.js";
import { showToast } from "./utils.js";
import { addToFavorites } from "./events.js";

const container = document.getElementById("recipeContainer");

export function displayRecipes(meals) {
  container.innerHTML = "";

  meals.forEach(meal => {
    const card = document.createElement("div");
    card.className = "recipe-card";

    const inCart = isInCart(meal.idMeal);

    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h3>${meal.strMeal}</h3>
      <p><strong>Category:</strong> ${meal.strCategory}</p>
      <p><strong>Area:</strong> ${meal.strArea}</p>
      <div class="card-buttons">
        <button class="viewBtn">View</button>
        <button class="addBtn">${inCart ? "In Cart" : "Add to Cart"}</button>
        <button class="buyBtn">Buy</button>
        <button class="favBtn" title="Add to Favorites">⭐</button>
      </div>
    `;

    // VIEW Button
card.querySelector(".viewBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  if (isLoggedIn()) {
    // Logged-in user: show modal directly
    showRecipeDetails(meal);
  } else {
    // Guest: remember which recipe they wanted to view
    showToast("Please log in to view recipe details");
    sessionStorage.setItem("pendingRecipeId", meal.idMeal);
    // You can still remember intended page if you want, but not needed
    window.location.href = "login.html";
  }
});


    const addBtn = card.querySelector(".addBtn");
    addBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!isLoggedIn()) {
        showToast("Please log in to add items to cart.");
        return;
      }

      if (!isInCart(meal.idMeal)) {
        addToCart(meal.idMeal);
        addBtn.textContent = "In Cart";
        showToast("Added to cart.");
        updateCartCount();
      }
    });

    card.querySelector(".buyBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      showToast(`Proceed to checkout: ${meal.strMeal}`);
    });

    card.querySelector(".favBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      addToFavorites(meal.idMeal);
      showToast("Added to favorites");
    });

    container.appendChild(card);
  });

  updateCartCount();
}

export function showRecipeDetails(meal) {
  const modal = document.getElementById("recipeModal");
  document.getElementById("modalTitle").textContent = meal.strMeal;
  document.getElementById("modalImg").src = meal.strMealThumb;
  document.getElementById("modalInstructions").textContent = meal.strInstructions;

  const ingredientsList = document.getElementById("modalIngredients");
  ingredientsList.innerHTML = "";

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      const li = document.createElement("li");
      li.textContent = `${ingredient} - ${measure}`;
      ingredientsList.appendChild(li);
    }
  }

  modal.classList.remove("hidden");
}
window.showRecipeDetails = showRecipeDetails;


document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("recipeModal").classList.add("hidden");
});
