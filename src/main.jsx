import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "./index.css"; // global styles first, page styles after
import App from "./App";
import ErrorBoundary from "./components/frontend/ErrorBoundary";
import { loadFromServer } from "./data/storage";

function showWebsite() {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <ErrorBoundary>
        <HashRouter>
          <App />
        </HashRouter>
      </ErrorBoundary>
    </StrictMode>,
  );
}

// 1. Copy the latest data from the backend (MongoDB) into the browser.
// 2. Then show the website, so every page shows the database data.
// If the backend is not running, the website still opens with the browser's saved data.
loadFromServer().finally(showWebsite);

// When you come back to this tab, get the latest data again
// (for example, new donations made from another browser).
window.addEventListener("focus", () => {
  loadFromServer();
});
