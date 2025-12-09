

import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { showToast } from "./utils.js";

export function isLoggedIn() {
  return !!sessionStorage.getItem("userLoggedIn") && !sessionStorage.getItem("guest");
}

export function handleSignup(email, password, confirmPassword) {
  if (password !== confirmPassword) {
    showToast("Passwords do not match.");
    return;
  }

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCred) => {
      showToast("Signup successful! Please log in.");
      window.location.href = "login.html";
    })
    .catch(err => showToast("Signup failed: " + err.message));
}

export function handleLogin(email, password) {
  signInWithEmailAndPassword(auth, email, password)
    .then(userCred => {
      sessionStorage.setItem("userLoggedIn", "true");
      sessionStorage.removeItem("guest");
      showToast("Login successful!");

      const pendingMealId = sessionStorage.getItem("pendingRecipeId");

      if (pendingMealId) {
        // Go back to home with mealId in URL, so we can open it
        window.location.href = `index.html?mealId=${pendingMealId}`;
      } else {
        window.location.href = "index.html";
      }
    })
    .catch(err => showToast("Login failed: " + err.message));
}


export function handleLogout() {
 signOut(auth).then(() => {
  sessionStorage.clear();        // already clears currentUserId
  showToast("Logged out.");
  window.location.reload();
});
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    sessionStorage.setItem("userLoggedIn", "true");
    sessionStorage.removeItem("guest");

    // 🔹 Store current user id for cart/favorites
    sessionStorage.setItem("currentUserId", user.uid);
  } else {
    sessionStorage.setItem("guest", "true");
    sessionStorage.removeItem("userLoggedIn");
    sessionStorage.removeItem("currentUserId");
  }
});
