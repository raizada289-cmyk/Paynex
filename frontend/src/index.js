import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";

// Remove platform-injected branding
const removeBranding = () => {
  const badge = document.getElementById('emergent-badge');
  if (badge) badge.remove();
  document.querySelectorAll('a[href*="emergent"]').forEach(el => {
    if (el.id === 'emergent-badge' || el.textContent.includes('Emergent')) el.remove();
  });
};
removeBranding();
const observer = new MutationObserver(removeBranding);
observer.observe(document.body, { childList: true, subtree: true });

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
