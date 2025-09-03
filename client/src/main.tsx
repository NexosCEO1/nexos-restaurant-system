import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Global promise rejection handler to prevent UI crashes
window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Global unhandled promise rejection:', event.reason);
  event.preventDefault(); // Prevent the default browser behavior

  // Log detailed error information for debugging
  if (event.reason instanceof Error) {
    console.error('Error message:', event.reason.message);
    console.error('Error stack:', event.reason.stack);
  }
});

// Global error handler
window.addEventListener('error', (event) => {
  console.error('🚨 Global error:', event.error);
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);e>,
);