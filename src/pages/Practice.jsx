import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import "../App.css";

function Practice() {
  const [searchParams] = useSearchParams();

  const initialLanguage =
    searchParams.get("language") === "python" ? "python" : "c";

  const [language, setLanguage] = useState(initialLanguage);

  return (
    <section className="practice-page">
      <div className="practice-heading">
        <span className="hero-badge">YOUR LEARNING SPACE</span>

        <h1>Let's Start Coding!</h1>

        <p>
          Choose your programming language and begin your learning journey.
        </p>
      </div>

      <div className="practice-language-grid">
        <button
          type="button"
          className={`practice-language-card ${
            language === "c" ? "selected" : ""
          }`}
          onClick={() => setLanguage("c")}
        >
          <span className="language-icon c-icon">C</span>
          <span className="practice-card-title">C Programming</span>
          <span className="practice-card-description">
            Learn programming fundamentals, loops and functions.
          </span>
          <span className="practice-card-action">
            {language === "c" ? "Selected ✓" : "Select C"}
          </span>
        </button>

        <button
          type="button"
          className={`practice-language-card ${
            language === "python" ? "selected" : ""
          }`}
          onClick={() => setLanguage("python")}
        >
          <span className="language-icon python-icon">Py</span>
          <span className="practice-card-title">Python Programming</span>
          <span className="practice-card-description">
            Practice Python syntax, data types and problem-solving.
          </span>
          <span className="practice-card-action">
            {language === "python" ? "Selected ✓" : "Select Python"}
          </span>
        </button>
      </div>

      <div className="practice-next-step">
        <h2>
          Selected language:{" "}
          {language === "c" ? "C Programming" : "Python Programming"}
        </h2>

        <p>
          Next, we will add programming questions, a code editor,
          and code execution.
        </p>

        <span className="coming-soon">Code editor coming next</span>
      </div>
    </section>
  );
}

export default Practice;