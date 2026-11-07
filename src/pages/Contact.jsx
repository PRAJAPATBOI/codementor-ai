
import { useState } from "react";
import "../App.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [status, setStatus] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setStatus("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setStatus(
      "Demo only: your message has not been sent or saved."
    );
  }

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <span className="contact-badge">GET IN TOUCH</span>

        <h1>
          Contact <span>Our Team</span>
        </h1>

        <p>
          Have a question about CodeMentor AI? We would love to
          hear from you. Send us a message using the form below.
        </p>
      </section>

      <section className="contact-layout">
        <aside className="contact-info">
          <span className="contact-eyebrow">LET'S CONNECT</span>
          <h2>We are here to help.</h2>

          <p>
            Whether you are exploring our project or learning
            programming, this page is a starting point for
            getting in touch with our team.
          </p>

          <div className="contact-info-item">
            <div className="contact-info-icon">✉</div>
            <div>
              <h3>Email</h3>
              <p>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=prajapatramesh520@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  prajapatramesh520@gmail.com
                </a>
              </p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon">💻</div>
            <div>
              <h3>Project</h3>
              <p>CodeMentor AI — Programming Learning Platform</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon">📍</div>
            <div>
              <h3>Institution</h3>
              <p>MBM University, Jodhpur, Rajasthan</p>
            </div>
          </div>

          <div className="contact-info-note">
            <strong>Our goal</strong>
            <p>
              Making programming easier through guided practice
              and beginner-friendly learning.
            </p>
          </div>
        </aside>

        <div className="contact-form-card">
          <div className="contact-form-heading">
            <h2>Send Us a Message</h2>
            <p>Fill in the details below.</p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-field">
              <label htmlFor="contact-name">Full Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">Email Address</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="What is your query about?"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Your Message</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="Write your message here..."
                rows={5}
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary contact-submit"
            >
              Send Message →
            </button>

            {status && (
              <p className="contact-status" role="status">
                {status}
              </p>
            )}

            <p className="contact-form-note">
              Frontend demo only. This form does not send or store
              messages.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Contact;
