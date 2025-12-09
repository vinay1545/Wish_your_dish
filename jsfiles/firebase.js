// js/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyD0Z-FieSH0DQhlfjPyscXsKL48XyrdTvE",
  authDomain: "search-recipe-ca79c.firebaseapp.com",
  projectId: "search-recipe-ca79c",
  storageBucket: "search-recipe-ca79c.firebasestorage.app",
  messagingSenderId: "484110697132",
  appId: "1:484110697132:web:e5db38b720e656c0d6d509",
  measurementId: "G-QZKR7YMJYC"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
