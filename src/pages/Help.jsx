
import { Link } from "react-router-dom";
import "../App.css";

function Help() {
  
const faqs = [
  {
    question: "How do I start learning programming?",
    answer:
      "Open the Home page, choose C or Python, and begin learning programming fundamentals through the available practice options.",
  },
  {
    question: "Which programming languages are available?",
    answer:
      "CodeMentor AI focuses on C and Python programming for beginners.",
  },
  {
    question: "Who can use CodeMentor AI?",
    answer:
      "Students, beginners, and anyone interested in learning programming can use the platform.",
  },
  {
    question: "How can I access programming practice?",
    answer:
      "Visit the Practice page using the navigation menu to explore available programming practice activities.",
  },
  {
    question: "Do I need programming experience?",
    answer:
      "No prior experience is required to understand the beginner-level concepts presented by the platform.",
  },
  {
    question: "What is C programming?",
    answer:
      "C is a general-purpose programming language used to learn fundamental concepts such as variables, conditions, loops, and functions.",
  },
  {
    question: "What is Python programming?",
    answer:
      "Python is a beginner-friendly programming language known for its readable syntax and wide range of applications.",
  },
  {
    question: "How do I choose between C and Python?",
    answer:
      "Choose C to explore programming fundamentals and memory-related concepts, or Python if you prefer a readable syntax for getting started.",
  },
  {
    question: "What topics can I learn?",
    answer:
      "The learning focus includes programming syntax, variables, data types, conditions, loops, functions, and basic problem-solving.",
  },
  {
    question: "What is AI-assisted learning?",
    answer:
      "AI-assisted learning uses artificial intelligence to support explanations and learning activities. Available functionality depends on the features implemented in the project.",
  },
  {
    question: "Can beginners use this platform?",
    answer:
      "Yes. The platform is designed around a beginner-friendly learning experience for students starting their programming journey.",
  },
  {
    question: "How can I improve my coding skills?",
    answer:
      "Practise regularly, understand the logic behind each solution, review mistakes, and gradually work on more challenging problems.",
  },
  {
    question: "Where can I learn about this project?",
    answer:
      "Visit the About Us page to learn about the purpose, mission, and learning goals of CodeMentor AI.",
  },
  {
    question: "How can I contact the project team?",
    answer:
      "Open the Contact page to view the contact interface provided by the project.",
  },
  {
    question: "What should I do if a page does not open?",
    answer:
      "Refresh the browser, check your internet connection if needed, and try opening the page again. If the problem continues, contact the project team through the available contact options.",
  },
];


  return (
    <div className="help-page">
      <section className="help-hero">
        <span className="help-badge">SUPPORT CENTER</span>
        <h1>
          How Can We <span>Help You?</span>
        </h1>
        <p>
          Find guidance for your programming journey.
          Explore common questions and learn how to get started
          with CodeMentor AI.
        </p>
        <Link to="/practice" className="btn btn-primary">
          Go to Practice →
        </Link>
      </section>

      <section className="help-options">
        <article className="help-card">
          <div className="help-icon">💻</div>
          <h2>Learning Programming</h2>
          <p>
            Start with programming fundamentals, understand
            concepts, and build your coding confidence.
          </p>
          <Link to="/practice" className="help-link">
            Start Learning →
          </Link>
        </article>

        <article className="help-card">
          <div className="help-icon">🐍</div>
          <h2>C & Python</h2>
          <p>
            Explore beginner-friendly programming topics
            and practise essential coding concepts.
          </p>
          <Link to="/practice" className="help-link">
            Explore Practice →
          </Link>
        </article>

        <article className="help-card">
          <div className="help-icon">📘</div>
          <h2>Getting Started</h2>
          <p>
            Visit our learning platform and take your first
            step towards understanding programming.
          </p>
          <Link to="/about" className="help-link">
            About Our Project →
          </Link>
        </article>
      </section>

      <section className="help-faq">
        <div className="help-section-heading">
          <span>GOT QUESTIONS?</span>
          <h2>Frequently Asked Questions</h2>
          <p>Quick answers to help you get started.</p>
        </div>

        <div className="help-faq-list">
          {faqs.map((faq, index) => (
            <details className="help-faq-item" key={faq.question}>
              <summary>
                <span>{faq.question}</span>
                <span className="help-faq-number">
                  0{index + 1}
                </span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="help-contact">
        <h2>Still Need Help?</h2>
        <p>
          Visit our Contact page for further assistance with
          the CodeMentor AI project.
        </p>
        <Link to="/contact" className="btn btn-primary">
          Contact Us →
        </Link>
      </section>
    </div>
  );
}

export default Help;
