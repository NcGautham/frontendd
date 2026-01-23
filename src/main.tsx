import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Initialize 21st Extension Toolbar in development mode
function setupStagewise() {
  // Only initialize once and only in development mode
  if (import.meta.env.DEV) {
    // Dynamic import to avoid bundling in production
    import('@21st-extension/toolbar').then((module) => {
      const { initToolbar } = module;
      const stagewiseConfig = {
        plugins: [],
      };
      initToolbar(stagewiseConfig);
    }).catch((error) => {
      // Silently fail if toolbar can't be loaded
      console.warn('Failed to load 21st Extension Toolbar:', error);
    });
  }
}

// Call the setup function
setupStagewise();

createRoot(document.getElementById("root")!).render(<App />);
