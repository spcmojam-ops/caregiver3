import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const container = document.getElementById('root');

if (!container) {
  console.error("Critical Error: Root element '#root' not found in document.");
} else {
  try {
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log("Application mounted successfully.");
  } catch (error) {
    console.error("Application failed to mount:", error);
    // Secure error display without innerHTML to prevent XSS
    container.textContent = `Mount Error: ${error instanceof Error ? error.message : String(error)}`;
    container.style.padding = "20px";
    container.style.color = "red";
    container.style.fontWeight = "bold";
  }
}