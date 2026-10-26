
import "./App.css";

function App() {
  return (
    <div className="app">
      {/* Header */}
      <header className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">&lt;/&gt;</span>
          CodeMentor<span className="logo-ai">AI</span>
        </a>

        <nav className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#practice">Practice</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>

        <a href="#practice" className="nav-button">
          Start Learning <span>↗</span>
        </a>
      </header>

      <main>
        {/* Hero */}
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="live-dot"></span>
              YOUR PERSONAL AI CODING TUTOR
            </div>

            <h1>
              Don't just write code.
              <br />
              <span>Learn to think</span>
              <br />
              like a programmer.
            </h1>

            <p className="hero-description">
              Practice C and Python, understand your mistakes,
              and solve problems confidently with AI-powered
              hints that help you learn, not just copy.
            </p>

            <div className="hero-actions">
              <a href="#practice" className="primary-button">
                Start Coding <span>→</span>
              </a>
              <a href="#features" className="secondary-button">
                Explore Features
              </a>
            </div>

            <div className="hero-trust">
              <span className="check">✓</span>
              Beginner friendly
              <span className="trust-divider">•</span>
              Learn at your own pace
            </div>
          </div>

          {/* Decorative code preview */}
          <div className="code-visual">
            <div className="code-window">
              <div className="window-top">
                <div className="window-dots">
                  <i></i><i></i><i></i>
                </div>
                <span>hello_world.py</span>
                <span className="python-label">PYTHON</span>
              </div>

              <div className="code-body">
                <div><span className="line-no">1</span><span className="purple">def</span> <span className="blue">greet</span>():</div>
                <div><span className="line-no">2</span>    <span className="purple">name</span> = <span className="green">"Learner"</span></div>
                <div><span className="line-no">3</span>    <span className="blue">print</span>(<span className="green">f"Hello, {"{"}name{"}"}!"</span>)</div>
                <div><span className="line-no">4</span></div>
                <div><span className="line-no">5</span><span className="blue">greet</span>()</div>
              </div>

              <div className="code-output">
                <div className="output-title">
                  <span>TERMINAL OUTPUT</span>
                  <span className="success-label">● Success</span>
                </div>
                <p>Hello, Learner!</p>
                <div className="output-footer">Process finished <span>✓</span></div>
              </div>
            </div>

            <div className="floating-card hint-float">
              <span className="float-icon">✦</span>
              <div>
                <strong>AI Hint</strong>
                <p>You're on the right track!</p>
              </div>
            </div>

            <div className="floating-card progress-float">
              <span className="progress-icon">↗</span>
              <div>
                <strong>Keep improving</strong>
                <p>One problem at a time.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Learning highlights */}
        <section className="highlights">
          <div>
            <span className="highlight-icon">⌘</span>
            <p><strong>Write code</strong><small>Interactive editor</small></p>
          </div>
          <div>
            <span className="highlight-icon">✦</span>
            <p><strong>Get guidance</strong><small>AI-powered hints</small></p>
          </div>
          <div>
            <span className="highlight-icon">↗</span>
            <p><strong>Track progress</strong><small>Learn from mistakes</small></p>
          </div>
        </section>

        {/* Practice section */}
        <section className="practice-section section" id="practice">
          <div className="section-heading">
            <div>
              <span className="section-tag">YOUR JOURNEY STARTS HERE</span>
              <h2>Choose your language<span>.</span></h2>
              <p>Start with the basics. Build skills one problem at a time.</p>
            </div>
            <span className="question-count">02 LANGUAGES</span>
          </div>

          <div className="language-grid">
            <article className="language-card c-card">
              <div className="language-top">
                <div className="language-icon c-icon">C</div>
                <span className="level">BEGINNER FRIENDLY</span>
              </div>
              <h3>C Programming</h3>
              <p>
                Build a strong programming foundation with variables,
                conditions, loops, functions and arrays.
              </p>
              <div className="topic-list">
                <span>Variables</span><span>Loops</span><span>Functions</span>
              </div>
              <a href="#practice" className="language-link">
                Explore C practice <span>→</span>
              </a>
            </article>

            <article className="language-card python-card">
              <div className="language-top">
                <div className="language-icon python-icon">Py</div>
                <span className="level">BEGINNER FRIENDLY</span>
              </div>
              <h3>Python Programming</h3>
              <p>
                Learn Python through practical exercises, simple syntax
                and guided problem-solving.
              </p>
              <div className="topic-list">
                <span>Strings</span><span>Lists</span><span>Loops</span>
              </div>
              <a href="#practice" className="language-link">
                Explore Python practice <span>→</span>
              </a>
            </article>
          </div>
        </section>

        {/* Features */}
        <section className="features-section section" id="features">
          <div className="center-heading">
            <span className="section-tag">LEARN SMARTER</span>
            <h2>A tutor that helps you <span>understand.</span></h2>
            <p>More than an editor. A better way to learn programming.</p>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <div className="feature-icon">✦</div>
              <h3>Guided AI Hints</h3>
              <p>Get helpful clues and concept explanations instead of immediately receiving the full solution.</p>
            </article>
            <article className="feature-card">
              <div className="feature-icon">⌘</div>
              <h3>Run Your Code</h3>
              <p>Execute your C and Python programs and inspect their output or errors.</p>
            </article>
            <article className="feature-card">
              <div className="feature-icon">↗</div>
              <h3>Learn from Errors</h3>
              <p>Understand common mistakes, review your attempts and monitor your learning activity.</p>
            </article>
          </div>
        </section>

        {/* How it works */}
        <section className="how-section section" id="about">
          <div className="center-heading">
            <span className="section-tag">SIMPLE BY DESIGN</span>
            <h2>Four steps to better coding.</h2>
          </div>

          <div className="steps-grid">
            <div className="step"><span>01</span><h3>Choose</h3><p>Select a question and programming language.</p></div>
            <div className="step"><span>02</span><h3>Code</h3><p>Write your solution in the online editor.</p></div>
            <div className="step"><span>03</span><h3>Get hints</h3><p>Ask your AI tutor when you need help.</p></div>
            <div className="step"><span>04</span><h3>Improve</h3><p>Test your ideas and learn from mistakes.</p></div>
          </div>
        </section>

        {/* Call to action */}
        <section className="cta-section">
          <div>
            <span className="section-tag">YOUR NEXT LINE OF CODE AWAITS</span>
            <h2>Every expert was once a beginner.</h2>
            <p>Start practicing today. Progress comes one problem at a time.</p>
          </div>
          <a href="#practice" className="primary-button">
            Start Your Journey <span>→</span>
          </a>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="logo">
              <span className="logo-icon">&lt;/&gt;</span>
              CodeMentor<span className="logo-ai">AI</span>
            </a>
            <p>
              Helping beginner programmers learn to think,
              solve problems and code with confidence.
            </p>
          </div>

          <div className="footer-column">
            <h4>LEARN</h4>
            <a href="#practice">C Programming</a>
            <a href="#practice">Python Programming</a>
            <a href="#features">AI Hints</a>
          </div>

          <div className="footer-column">
            <h4>EXPLORE</h4>
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#about">How it works</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CodeMentor AI. Built for learners.</p>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
