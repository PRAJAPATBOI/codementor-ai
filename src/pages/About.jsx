
import "../App.css";

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <span className="about-badge">
          About Our Project
        </span>

        <h1>
          Meet <span>CodeMentor AI</span>
        </h1>

        <p>
          Your learning companion for mastering programming
          through guided practice, clear explanations, and
          AI-assisted learning.
        </p>
      </section>

      <section className="about-content">
        <div className="about-card">
          <div className="about-icon">🎯</div>
          <h2>Our Mission</h2>
          <p>
            Our mission is to make programming easier and more
            accessible for students. We aim to help beginners
            understand programming concepts, practise coding,
            and improve their problem-solving skills.
          </p>
        </div>

        <div className="about-card">
          <div className="about-icon">💡</div>
          <h2>Our Project</h2>
          <p>
            CodeMentor AI is a programming learning platform
            designed for students who want to learn C and Python.
            It provides a beginner-friendly learning experience
            with guided practice and AI-assisted support.
          </p>
        </div>
      </section>

      <section className="about-features">
        <div className="about-section-heading">
          <span>WHAT WE OFFER</span>
          <h2>Learn. Practice. Improve.</h2>
          <p>
            Build your programming knowledge one step at a time.
          </p>
        </div>

        <div className="about-feature-grid">
          <article className="about-feature">
            <span>01</span>
            <h3>C Programming</h3>
            <p>
              Learn programming fundamentals, conditions,
              loops, functions, and basic problem-solving.
            </p>
          </article>

          <article className="about-feature">
            <span>02</span>
            <h3>Python Programming</h3>
            <p>
              Understand Python syntax, data types, loops,
              functions, and essential programming concepts.
            </p>
          </article>

          <article className="about-feature">
            <span>03</span>
            <h3>Guided Learning</h3>
            <p>
              Strengthen your understanding through structured
              practice and beginner-friendly explanations.
            </p>
          </article>
        </div>
      </section>

      <section className="about-cta">
        <h2>Ready to start your coding journey?</h2>
        <p>
          Take your first step towards becoming a better programmer.
        </p>
        <a href="/practice" className="btn btn-primary">
          Start Practicing →
        </a>
      </section>
    </div>
  );
}

export default About;
