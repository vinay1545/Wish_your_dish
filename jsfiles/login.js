// js/login.js
import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { showToast } from "./utils.js";

document.getElementById("loginBtn").addEventListener("click", () => {
  const email = document.getElementById("emailInput").value;
  const password = document.getElementById("passwordInput").value;

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      sessionStorage.setItem("isGuest", "false");
      window.location.href = "index.html";
    })
    .catch(err => showToast("Login failed: " + err.message));
});

document.getElementById("guestBtn").addEventListener("click", () => {
  sessionStorage.setItem("isGuest", "true");
  window.location.href = "index.html";
});



// ------------------------------------------


