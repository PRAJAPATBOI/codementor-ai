import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { QUESTIONS } from "../data/questions";
import "../App.css";

const API_BASE_URL = "http://127.0.0.1:5000";

function Dashboard({ user }) {
  const [solvedProblems, setSolvedProblems] = useState([]);

  useEffect(() => {
    if (!user?.email) return;
    fetch(`${API_BASE_URL}/api/history/${encodeURIComponent(user.email)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.solvedProblems) {
          setSolvedProblems(data.solvedProblems);
        }
      })
      .catch(() => {});
  }, [user]);

  const cTotal = QUESTIONS.c?.length || 0;
  const pyTotal = QUESTIONS.python?.length || 0;
  const cSolved = solvedProblems.filter((p) => p.language === "c").length;
  const pySolved = solvedProblems.filter((p) => p.language === "python").length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <span className="hero-badge">LEARNING DASHBOARD</span>
          <h1>Choose Your Programming Language</h1>
          <p>
            Signed in as <strong>{user.email}</strong>. Select a language track
            to launch its dedicated coding workspace.
          </p>
        </div>

        <div className="dashboard-stats-pill">
          <div>
            <strong>{cSolved + pySolved}</strong>
            <span>Solved</span>
          </div>
          <div className="divider-v"></div>
          <div>
            <strong>{cTotal + pyTotal}</strong>
            <span>Total Problems</span>
          </div>
        </div>
      </div>

      <div className="track-grid">
        <article className="track-card">
          <div className="track-card-top">
            <div className="language-icon c-icon">C</div>
            <span className="track-progress-badge">
              {cSolved} / {cTotal} Solved
            </span>
          </div>

          <h2>C Programming</h2>
          <p>
            Learn variables, conditions, loops, functions, and fundamental
            programming concepts with real GCC compilation.
          </p>

          <div className="track-tags">
            <span>GCC Compiler</span>
            <span>Conditions &amp; Loops</span>
            <span>Functions</span>
          </div>

          <Link to="/practice/c" className="btn btn-primary track-cta">
            Open C Workspace →
          </Link>
        </article>

        <article className="track-card">
          <div className="track-card-top">
            <div className="language-icon python-icon">Py</div>
            <span className="track-progress-badge">
              {pySolved} / {pyTotal} Solved
            </span>
          </div>

          <h2>Python Programming</h2>
          <p>
            Practice Python syntax, data types, strings, loops, and
            problem-solving with instant Python 3 execution.
          </p>

          <div className="track-tags">
            <span>Python 3 Runtime</span>
            <span>Strings &amp; Lists</span>
            <span>Problem Solving</span>
          </div>

          <Link to="/practice/python" className="btn btn-primary track-cta">
            Open Python Workspace →
          </Link>
        </article>
      </div>
    </div>
  );
}

export default Dashboard;