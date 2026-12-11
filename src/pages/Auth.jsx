import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import "../App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Auth({ user, onAuthSuccess }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("signin"); // "signin" | "register"
  const [step, setStep] = useState("credentials"); // "credentials" | "otp"

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");

  // Optional Groq API key state
  const [showApiSection, setShowApiSection] = useState(false);
  const [showApiGuide, setShowApiGuide] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setStep("credentials");
    setOtp("");
    setShowPassword(false);
    setErrorMsg("");
    setInfoMsg("");
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Sign in failed.");
        return;
      }

      const savedKey = localStorage.getItem(
        `codementor_groq_key_${email.trim().toLowerCase()}`
      );
      onAuthSuccess({
        ...data.user,
        customApiKey: savedKey || data.user?.customApiKey || "",
      });
      navigate("/dashboard");
    } catch {
      setErrorMsg(
        "Backend server unreachable. Make sure Flask is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestOtp(e) {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          customApiKey: customApiKey.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not send verification OTP.");
        return;
      }

      setInfoMsg(data.message);
      setStep("otp");
    } catch {
      setErrorMsg(
        "Backend server unreachable. Make sure Flask is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Invalid verification code.");
        return;
      }

      const trimmedKey = customApiKey.trim();
      if (trimmedKey) {
        localStorage.setItem(
          `codementor_groq_key_${email.trim().toLowerCase()}`,
          trimmedKey
        );
      }

      onAuthSuccess({
        ...data.user,
        customApiKey: trimmedKey,
      });
      navigate("/dashboard");
    } catch {
      setErrorMsg("Verification failed due to network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="hero-badge">Student Access Portal</span>
          <h2>
            {mode === "signin"
              ? "Welcome Back"
              : step === "otp"
              ? "Verify Your Email"
              : "Create Your Account"}
          </h2>
          <p>
            {mode === "signin"
              ? "Sign in with your registered email and password."
              : step === "otp"
              ? `Enter the 6-digit OTP sent to ${email}`
              : "No long forms — enter your email, create a password, and verify via OTP."}
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={`auth-tab ${mode === "signin" ? "active" : ""}`}
            onClick={() => switchMode("signin")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        {errorMsg && <div className="auth-alert error">{errorMsg}</div>}
        {infoMsg && <div className="auth-alert success">{infoMsg}</div>}

        {mode === "signin" && (
          <form className="auth-form" onSubmit={handleSignIn}>
            <label className="auth-field">
              <span>Email Address</span>
              <input
                type="email"
                required
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </label>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In →"}
            </button>

            <p className="auth-switch-hint">
              Don&apos;t have an account yet?{" "}
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => switchMode("register")}
              >
                Register first
              </button>
            </p>
          </form>
        )}

        {mode === "register" && step === "credentials" && (
          <form className="auth-form" onSubmit={handleRequestOtp}>
            <label className="auth-field">
              <span>Email Address</span>
              <input
                type="email"
                required
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="auth-field">
              <span>Create Password (min. 6 characters)</span>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </label>

            {/* Optional Own Groq API Key Section */}
            <div className="optional-api-box">
              <button
                type="button"
                className="optional-api-trigger"
                onClick={() => setShowApiSection((prev) => !prev)}
              >
                <span>
                  ⚡ {showApiSection ? "Hide" : "Add"} Personal Groq API Key{" "}
                  <small>(Optional — higher token limit)</small>
                </span>
                <span>{showApiSection ? "−" : "+"}</span>
              </button>

              {showApiSection && (
                <div className="optional-api-content">
                  <p className="optional-api-note">
                    Adding your own free Groq API key unlocks dedicated high
                    token limits for hints &amp; reports.
                  </p>

                  <label className="auth-field">
                    <span>Groq API Key (starts with gsk_...)</span>
                    <input
                      type="text"
                      placeholder="gsk_xxxxxxxxxxxxxxxxxxxxxxxx"
                      value={customApiKey}
                      onChange={(e) => setCustomApiKey(e.target.value)}
                    />
                  </label>

                  <button
                    type="button"
                    className="inline-link-btn api-guide-toggle"
                    onClick={() => setShowApiGuide((prev) => !prev)}
                  >
                    {showApiGuide
                      ? "Hide setup steps ▲"
                      : "How to generate & paste free Groq API key? ▼"}
                  </button>

                  {showApiGuide && (
                    <ol className="api-steps-list">
                      <li>
                        Open{" "}
                        <a
                          href="https://console.groq.com/keys"
                          target="_blank"
                          rel="noreferrer"
                        >
                          console.groq.com/keys
                        </a>{" "}
                        and sign in with Google/GitHub.
                      </li>
                      <li>
                        Click <strong>Create API Key</strong>, enter any name
                        (e.g. <em>CodeMentor</em>), and submit.
                      </li>
                      <li>
                        Copy the generated <code>gsk_...</code> key and paste it
                        in the box above.
                      </li>
                    </ol>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Sending OTP to Gmail..." : "Send Verification OTP →"}
            </button>
          </form>
        )}

        {mode === "register" && step === "otp" && (
          <form className="auth-form" onSubmit={handleVerifyOtp}>
            <label className="auth-field">
              <span>6-Digit Verification OTP</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                className="otp-input"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
            </label>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading || otp.length !== 6}
            >
              {loading ? "Verifying OTP..." : "Verify & Enter Dashboard →"}
            </button>

            <div className="otp-footer-actions">
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => setStep("credentials")}
              >
                ← Change Email
              </button>
              <button
                type="button"
                className="inline-link-btn"
                disabled={loading}
                onClick={handleRequestOtp}
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Auth;