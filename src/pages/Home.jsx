import { Link } from "react-router-dom";
import "../App.css";

function Home({ user }) {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">
            <span className="pulse-dot"></span>
            AI-Assisted Programming Workspace
          </span>

          <h1>
            Learn to Code.
            <br />
            <span className="gradient-text">Build Your Future.</span>
          </h1>

          <p className="hero-description">
            Master C and Python programming with real-time code execution,
            guided conceptual hints without spoilers, and personalized progress
            tracking.
          </p>

          <div className="hero-actions">
            <Link
              to={user ? "/dashboard" : "/auth"}
              className="btn btn-primary"
            >
              {user ? "Go to Learning Dashboard →" : "Start Learning →"}
            </Link>

            <Link to="/about" className="btn btn-secondary">
              Explore Our Project
            </Link>
          </div>

          <div className="hero-metrics">
            <div className="metric-pill">
              <strong>Live Compilers</strong>
              <span>Instant C &amp; Python runs</span>
            </div>
            <div className="metric-pill">
              <strong>Socratic AI</strong>
              <span>Hints without spoilers</span>
            </div>
            <div className="metric-pill">
              <strong>Synced Progress</strong>
              <span>Verified student workspace</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="code-window">
            <div className="code-window-header">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span className="code-filename">hello.py</span>
              <span className="window-tag">LIVE RUNTIME</span>
            </div>

            <div className="code-content">
              <p>
                <span className="line-number">1</span>
                <span className="code-purple">def</span>{" "}
                <span className="code-blue">greet</span>
                <span>(name):</span>
              </p>

              <p>
                <span className="line-number">2</span>
                {"    "}
                <span className="code-purple">return</span>{" "}
                <span className="code-green">f"Hello, {"{"}name{"}"}!"</span>
              </p>

              <p>
                <span className="line-number">3</span>
                <span className="code-blue">print</span>
                (greet(<span className="code-green">"Learner"</span>))
              </p>

              <div className="code-output">
                <div className="output-bar">
                  <span>OUTPUT · 0.02s</span>
                  <span className="status-pass">✓ PASSED</span>
                </div>
                <p>Hello, Learner!</p>
              </div>
            </div>
          </div>

          <div className="ai-tip">
            <span className="ai-tip-icon">✦</span>
            <div>
              <strong>Learning tip</strong>
              <p>Understand the logic, not just the code.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;