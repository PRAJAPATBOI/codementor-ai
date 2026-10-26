import { Link } from "react-router-dom";
import "../App.css";

function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">
            AI-Assisted Programming Tutor
          </span>

          <h1>
            Learn to Code.
            <br />
            <span>Build Your Future.</span>
          </h1>

          <p className="hero-description">
            Learn C and Python programming with guided practice,
            clear explanations, and AI-assisted learning.
          </p>

          <div className="hero-actions">
            <Link to="/practice" className="btn btn-primary">
              Start Learning →
            </Link>

            <Link to="/about" className="btn btn-secondary">
              Explore Our Project
            </Link>
          </div>

          <div className="hero-note">
            Beginner-friendly · Practice-oriented · AI-assisted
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
                <span>OUTPUT</span>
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

      <section className="language-section">
        <div className="section-heading">
          <span>YOUR LEARNING JOURNEY</span>
          <h2>Choose Your Programming Language</h2>
          <p>Start with the fundamentals and build your confidence.</p>
        </div>

        <div className="language-grid">
          <article className="language-card">
            <div className="language-icon c-icon">C</div>

            <h3>C Programming</h3>

            <p>
              Learn variables, conditions, loops, functions,
              and fundamental programming concepts.
            </p>

            <Link to="/practice?language=c" className="language-link">
              Explore C Programming →
            </Link>
          </article>

          <article className="language-card">
            <div className="language-icon python-icon">Py</div>

            <h3>Python Programming</h3>

            <p>
              Practice Python syntax, data types, loops,
              functions, and problem-solving.
            </p>

            <Link
              to="/practice?language=python"
              className="language-link"
            >
              Explore Python →
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}

export default Home;