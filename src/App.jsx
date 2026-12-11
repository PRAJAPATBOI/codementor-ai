import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";

import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Practice from "./pages/Practice";
import About from "./pages/About";
import Help from "./pages/Help";
import Contact from "./pages/Contact";

import "./App.css";

const AUTH_STORAGE_KEY = "codementor_verified_user";

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return children;
}

function Navbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-emblem" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </span>
        <span className="brand-wordmark">
          Code<span>Mentor</span>
        </span>
        <span className="brand-ai-pill">AI</span>
      </Link>

      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav
        id="primary-navigation"
        className={`site-nav ${menuOpen ? "nav-open" : ""}`}
      >
        <Link
          to="/"
          className={location.pathname === "/" ? "active" : ""}
          onClick={closeMenu}
        >
          Home
        </Link>

        {user && (
          <Link
            to="/dashboard"
            className={
              location.pathname === "/dashboard" ||
              location.pathname.startsWith("/practice")
                ? "active"
                : ""
            }
            onClick={closeMenu}
          >
            Dashboard
          </Link>
        )}

        <Link
          to="/help"
          className={location.pathname === "/help" ? "active" : ""}
          onClick={closeMenu}
        >
          Help
        </Link>

        <Link
          to="/about"
          className={location.pathname === "/about" ? "active" : ""}
          onClick={closeMenu}
        >
          About Us
        </Link>

        <Link
          to="/contact"
          className={location.pathname === "/contact" ? "active" : ""}
          onClick={closeMenu}
        >
          Contact
        </Link>

        {user ? (
          <button
            type="button"
            className="nav-auth-btn logout"
            onClick={() => {
              closeMenu();
              onLogout();
            }}
          >
            Sign Out
          </button>
        ) : (
          <Link to="/auth" className="nav-auth-btn" onClick={closeMenu}>
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}

function App() {
  const [user, setUser] = useState(loadStoredUser);

  function handleAuthSuccess(userData) {
    setUser(userData);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />

      <main>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route
            path="/auth"
            element={<Auth user={user} onAuthSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user}>
                <Dashboard user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice/:lang"
            element={
              <ProtectedRoute user={user}>
                <Practice user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route path="/about" element={<About />} />
          <Route path="/help" element={<Help />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} CodeMentor AI
          {" | "}MBM University, Jodhpur
        </p>
        <p>Learn. Practice. Improve.</p>
      </footer>
    </BrowserRouter>
  );
}

export default App;