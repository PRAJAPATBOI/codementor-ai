import { useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";

function Help() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "How do I create an account and verify my email OTP?",
      answer:
        "Click Sign In in the top bar, switch to Register, enter your email and password, and verify using the 6-digit OTP sent to your inbox (check spam if not visible within a minute).",
    },
    {
      question: "Why does Sign In say 'Kindly register first'?",
      answer:
        "CodeMentor AI checks whether your email is verified in our database before signing you in. If you are visiting for the first time, complete the quick Register + OTP step once.",
    },
    {
      question: "How do I run C and Python code with custom input?",
      answer:
        "Open your Learning Dashboard, choose C or Python, write your code in the editor, enter any required input inside the Custom Stdin box below the editor, and click Run Code.",
    },
    {
      question: "How does CodeMentor AI give hints without spoiling answers?",
      answer:
        "When Hints are toggled ON, clicking Get Indirect Hint analyzes your current code and points you toward the right concept, syntax rule, or edge case without writing the final solution for you.",
    },
    {
      question: "Can I practice without using AI hints?",
      answer:
        "Yes. Toggle the Hints button to OFF in the workspace top bar to track your independent solo problem-solving time separately.",
    },
    {
      question: "Which programming languages are supported right now?",
      answer:
        "CodeMentor AI currently supports C Programming (GCC compiler) and Python 3, each with its own dedicated practice workspace.",
    },
    {
      question: "Where can I see my solved problems and past attempts?",
      answer:
        "Your solved problems appear on the Learning Dashboard, and your recent attempts and AI feedback report are available inside each language workspace.",
    },
    {
      question: "What should I do if my code shows a timeout or runtime error?",
      answer:
        "Check for infinite loops or missing input values in the Custom Stdin box, then click Check Logic & Syntax for guided debugging tips.",
    },
    {
      question: "Do I need prior coding experience to use this platform?",
      answer:
        "No prior experience is needed. Problems start from core fundamentals like variables, conditionals, loops, and functions.",
    },
    {
      question: "How can I contact the team for technical support?",
      answer:
        "Use the Contact Us page to send your query or feedback directly to the CodeMentor AI team at MBM University, Jodhpur.",
    },
  ];

  function handleToggleFaq(index) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <div className="help-page">
      <section className="help-hero">
        <span className="help-badge">SUPPORT CENTER</span>
        <h1>
          How Can We <span>Help You?</span>
        </h1>
        <p>
          Troubleshoot OTP sign-in, learn how to use the C &amp; Python code
          runner and AI hints, or reach out to our team.
        </p>
        <a href="#faq-section" className="btn btn-primary">
          Browse Common Questions ↓
        </a>
      </section>

      <section className="help-options">
        <article className="help-card">
          <div className="help-icon">🔐</div>
          <h2>Account &amp; OTP Access</h2>
          <p>
            Need help registering with your Gmail OTP or signing in with your
            saved password? Check setup steps or open the login portal.
          </p>
          <Link to="/auth" className="help-link">
            Open Sign In / Register →
          </Link>
        </article>

        <article className="help-card">
          <div className="help-icon">⚙️</div>
          <h2>Editor &amp; AI Hints Guide</h2>
          <p>
            Learn how custom stdin input, live test case checks, and Socratic
            AI hints work inside the C and Python workspaces.
          </p>
          <a href="#faq-section" className="help-link">
            Read Workspace FAQs ↓
          </a>
        </article>

        <article className="help-card">
          <div className="help-icon">💬</div>
          <h2>Report an Issue</h2>
          <p>
            Facing a compiler error, OTP delivery delay, or bug? Send a message
            to the CodeMentor AI team for quick assistance.
          </p>
          <Link to="/contact" className="help-link">
            Contact Support →
          </Link>
        </article>
      </section>

      <section className="help-faq" id="faq-section">
        <div className="help-section-heading">
          <span>GOT QUESTIONS?</span>
          <h2>Frequently Asked Questions</h2>
          <p>Click any question below to view its step-by-step answer.</p>
        </div>

        <div className="help-faq-list">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <details
                className="help-faq-item"
                key={faq.question}
                open={isOpen}
              >
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    handleToggleFaq(index);
                  }}
                >
                  <span>{faq.question}</span>
                  <span className="help-faq-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </summary>
                {isOpen && <p>{faq.answer}</p>}
              </details>
            );
          })}
        </div>
      </section>

      <section className="help-contact">
        <h2>Still Need Help?</h2>
        <p>
          Visit our Contact page for further assistance with the CodeMentor AI
          project.
        </p>
        <Link to="/contact" className="btn btn-primary">
          Contact Us →
        </Link>
      </section>
    </div>
  );
}

export default Help;