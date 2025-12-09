// jsfiles/cart.js

// Get which storage key to use for this user
function getCartStorageKey() {
  const userId = sessionStorage.getItem("currentUserId");

  // If no logged-in user, treat as guest (no persistent cart)
  if (!userId) {
    return null; // guests shouldn't have a cart
  }

  return `cart_${userId}`;  // e.g., cart_abc123uid
}

// Get cart items for current user
export function getCartItems() {
  const key = getCartStorageKey();
  if (!key) return [];  // no cart for guests
  return JSON.parse(localStorage.getItem(key) || "[]");
}

// Check if a meal is already in cart for current user
export function isInCart(id) {
  return getCartItems().includes(id);
}

// Add item to cart
export function addToCart(id) {
  const key = getCartStorageKey();
  if (!key) return;  // do nothing for guests

  const cart = getCartItems();
  if (!cart.includes(id)) {
    cart.push(id);
    localStorage.setItem(key, JSON.stringify(cart));
  }
}

// Remove item from cart
export function removeFromCart(id) {
  const key = getCartStorageKey();
  if (!key) return;

  const updated = getCartItems().filter(item => item !== id);
  localStorage.setItem(key, JSON.stringify(updated));
}

// Update cart count in navbar
export function updateCartCount() {
  const count = getCartItems().length;
  const countSpan = document.getElementById("cartCount");
  if (countSpan) countSpan.textContent = count;
}
