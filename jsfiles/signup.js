import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { showToast } from "./utils.js";

document.getElementById("signupBtn").addEventListener("click", () => {
  const name = document.getElementById("nameInput").value;
  const email = document.getElementById("emailInput").value;
  const password = document.getElementById("passwordInput").value;
  const confirmPassword = document.getElementById("confirmPasswordInput").value;

  if (password !== confirmPassword) {
    showToast("Passwords do not match.");
    return;
  }

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // Set the display name
      return updateProfile(userCredential.user, { displayName: name });
    })
    .then(() => {
      showToast("Signup successful. Please log in.");
      window.location.href = "login.html";
    })
    .catch(err => showToast("Signup failed: " + err.message));
});
