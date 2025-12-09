export function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return console.error("Toast container not found");

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000); // Matches the animation duration
}
