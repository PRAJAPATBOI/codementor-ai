import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
  const RENDER_URL = "https://codementor-ai-xhg8.onrender.com";

  // 1. Agar localStorage mein koi purana localhost URL save ho toh saaf karein
  Object.keys(localStorage).forEach((k) => {
    const v = localStorage.getItem(k);
    if (v && (v.includes("localhost") || v.includes("127.0.0.1"))) {
      localStorage.removeItem(k);
    }
  });

  // 2. Kisi bhi hardcoded localhost fetch call ko seedha Render par redirect karein
  const originalFetch = window.fetch;
  window.fetch = (input, init) => {
    if (typeof input === "string") {
      input = input
        .replace("http://localhost:5000", RENDER_URL)
        .replace("http://127.0.0.1:5000", RENDER_URL);
    }
    return originalFetch(input, init);
  };
}