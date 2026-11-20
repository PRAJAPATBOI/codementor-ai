import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QUESTIONS } from "../data/questions";
import "../App.css";

const API_BASE_URL = "http://127.0.0.1:5000";

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function Practice() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLanguage =
    searchParams.get("language") === "python" ? "python" : "c";

  // Unique session ID for SQLite telemetry tracking
  const sessionIdRef = useRef(
    `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  const [language, setLanguage] = useState(initialLanguage);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [code, setCode] = useState(QUESTIONS[initialLanguage][0].starterCode);
  const [hintsEnabled, setHintsEnabled] = useState(true);
  const [isLoadingMentor, setIsLoadingMentor] = useState(false);
  const [mentorResponse, setMentorResponse] = useState(
    "Select a problem, write your solution in the editor, and ask CodeMentor AI for an indirect hint or syntax/logic check."
  );

  const [showFeedback, setShowFeedback] = useState(false);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackReport, setFeedbackReport] = useState("");

  // Live session telemetry synced with backend SQLite logs
  const [telemetry, setTelemetry] = useState({
    secondsWithHintsOn: 0,
    secondsWithHintsOff: 0,
    hintsRequested: 0,
    codeChecks: 0,
    errorCounts: {},
    totalTokensUsed: 0,
  });

  const questionList = QUESTIONS[language];
  const currentQuestion = questionList[selectedIndex] || questionList[0];

  // Track active engagement duration split by Hints ON vs Hints OFF
  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetry((prev) => ({
        ...prev,
        secondsWithHintsOn: hintsEnabled
          ? prev.secondsWithHintsOn + 1
          : prev.secondsWithHintsOn,
        secondsWithHintsOff: !hintsEnabled
          ? prev.secondsWithHintsOff + 1
          : prev.secondsWithHintsOff,
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [hintsEnabled]);

  function handleLanguageChange(newLang) {
    setLanguage(newLang);
    setSelectedIndex(0);
    setCode(QUESTIONS[newLang][0].starterCode);
    setMentorResponse(
      `Switched to ${
        newLang === "c" ? "C Programming" : "Python Programming"
      }. Start with Question 1 or choose any problem on the left.`
    );
    setSearchParams({ language: newLang });
  }

  function handleQuestionSelect(index) {
    const chosen = QUESTIONS[language][index];
    setSelectedIndex(index);
    setCode(chosen.starterCode);
    setMentorResponse(
      `Loaded "${chosen.title}". Focus concept: ${chosen.concept}. Try writing your own logic first!`
    );
  }

  function handleEditorKeyDown(event) {
    if (event.key === "Tab") {
      event.preventDefault();
      const { selectionStart, selectionEnd } = event.target;
      const updated =
        code.substring(0, selectionStart) +
        "    " +
        code.substring(selectionEnd);
      setCode(updated);

      requestAnimationFrame(() => {
        event.target.selectionStart = selectionStart + 4;
        event.target.selectionEnd = selectionStart + 4;
      });
    }
  }

  async function callMentorApi(actionType) {
    if (actionType === "hint" && !hintsEnabled) {
      setMentorResponse(
        "Hints are currently turned OFF. Turn Hints ON above if you want concept-level guidance, or keep solving independently!"
      );
      return;
    }

    setIsLoadingMentor(true);
    setMentorResponse(
      actionType === "hint"
        ? "CodeMentor AI is analyzing your logic to prepare an indirect hint..."
        : "CodeMentor AI is checking your syntax and logic..."
    );

    try {
      const response = await fetch(`${API_BASE_URL}/api/mentor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          language,
          questionId: currentQuestion.id,
          questionTitle: currentQuestion.title,
          questionDescription: currentQuestion.description,
          sampleInput: currentQuestion.sampleInput,
          sampleOutput: currentQuestion.sampleOutput,
          code,
          actionType,
          hintsEnabled,
          secondsWithHintsOn: telemetry.secondsWithHintsOn,
          secondsWithHintsOff: telemetry.secondsWithHintsOff,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to reach CodeMentor AI backend.");
      }

      setMentorResponse(data.mentorMessage);

      setTelemetry((prev) => {
        const updatedErrors = { ...prev.errorCounts };
        if (data.errorCategory) {
          updatedErrors[data.errorCategory] =
            (updatedErrors[data.errorCategory] || 0) + 1;
        }
        const tokensAdded = data.usage?.totalTokens || 0;

        return {
          ...prev,
          hintsRequested:
            actionType === "hint"
              ? prev.hintsRequested + 1
              : prev.hintsRequested,
          codeChecks:
            actionType === "check" ? prev.codeChecks + 1 : prev.codeChecks,
          errorCounts: updatedErrors,
          totalTokensUsed: prev.totalTokensUsed + tokensAdded,
        };
      });
    } catch (err) {
      setMentorResponse(
        `Backend connection notice: ${err.message}. Make sure "python app.py" is running on port 5000.`
      );
    } finally {
      setIsLoadingMentor(false);
    }
  }

  async function handleToggleFeedback() {
    if (showFeedback) {
      setShowFeedback(false);
      return;
    }

    setShowFeedback(true);
    setIsLoadingFeedback(true);
    setFeedbackReport("Generating your personalized learning report...");

    try {
      const response = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          secondsWithHintsOn: telemetry.secondsWithHintsOn,
          secondsWithHintsOff: telemetry.secondsWithHintsOff,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate learning report.");
      }

      setFeedbackReport(data.report);
      if (data.summary?.totalTokens) {
        setTelemetry((prev) => ({
          ...prev,
          totalTokensUsed: data.summary.totalTokens,
        }));
      }
    } catch (err) {
      setFeedbackReport(
        `Could not load AI feedback report: ${err.message}. Ensure the Flask server is running.`
      );
    } finally {
      setIsLoadingFeedback(false);
    }
  }

  function handleResetCode() {
    setCode(currentQuestion.starterCode);
    setMentorResponse("Editor reset to starter template.");
  }

  const totalSeconds =
    telemetry.secondsWithHintsOn + telemetry.secondsWithHintsOff;
  const repeatedErrors = Object.entries(telemetry.errorCounts).filter(
    ([, count]) => count > 1
  );

  return (
    <section className="practice-page">
      <div className="practice-heading">
        <span className="hero-badge">AI-GUIDED CODING WORKSPACE</span>
        <h1>Learn. Practice. Improve.</h1>
        <p>
          Choose a language and problem, write your code, and get indirect
          concept hints without spoiling the solution.
        </p>
      </div>

      {/* Language Selector */}
      <div className="practice-language-grid">
        <button
          type="button"
          className={`practice-language-card ${
            language === "c" ? "selected" : ""
          }`}
          onClick={() => handleLanguageChange("c")}
        >
          <span className="language-icon c-icon">C</span>
          <span className="practice-card-title">C Programming</span>
          <span className="practice-card-description">
            Master variables, conditions, loops, and functions.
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
          onClick={() => handleLanguageChange("python")}
        >
          <span className="language-icon python-icon">Py</span>
          <span className="practice-card-title">Python Programming</span>
          <span className="practice-card-description">
            Practice Python syntax, strings, lists, and logic.
          </span>
          <span className="practice-card-action">
            {language === "python" ? "Selected ✓" : "Select Python"}
          </span>
        </button>
      </div>

      {/* Session Telemetry & Hints Toggle Bar */}
      <div className="mentor-toolbar">
        <div className="mentor-stats">
          <span>
            Active Time: <strong>{formatDuration(totalSeconds)}</strong>
          </span>
          <span>
            Hints ON:{" "}
            <strong>{formatDuration(telemetry.secondsWithHintsOn)}</strong>
          </span>
          <span>
            Hints OFF:{" "}
            <strong>{formatDuration(telemetry.secondsWithHintsOff)}</strong>
          </span>
          <span>
            Hints Used: <strong>{telemetry.hintsRequested}</strong>
          </span>
          <span>
            LLM Tokens: <strong>{telemetry.totalTokensUsed}</strong>
          </span>
        </div>

        <div className="mentor-controls">
          <button
            type="button"
            className={`hint-toggle-btn ${
              hintsEnabled ? "hints-on" : "hints-off"
            }`}
            onClick={() => setHintsEnabled((prev) => !prev)}
            aria-pressed={hintsEnabled}
          >
            {hintsEnabled ? "Hints: ON" : "Hints: OFF"}
          </button>

          <button
            type="button"
            className="btn btn-secondary feedback-trigger-btn"
            onClick={handleToggleFeedback}
          >
            {showFeedback ? "Hide Learning Report" : "Learning Feedback"}
          </button>
        </div>
      </div>

      {/* On-Demand AI Learning Feedback Report */}
      {showFeedback && (
        <div className="learning-feedback-panel">
          <h3>On-Demand AI Learning Feedback</h3>
          <p>
            <strong>Session Metrics:</strong>{" "}
            {formatDuration(telemetry.secondsWithHintsOn)} with Hints ON ·{" "}
            {formatDuration(telemetry.secondsWithHintsOff)} with Hints OFF ·{" "}
            {telemetry.hintsRequested} hints · {telemetry.codeChecks} checks ·{" "}
            {telemetry.totalTokensUsed} LLM tokens logged
          </p>
          {repeatedErrors.length > 0 && (
            <p>
              <strong>Repeated Mistake Patterns:</strong>{" "}
              {repeatedErrors
                .map(
                  ([err, count]) => `${err.replaceAll("_", " ")} (${count}x)`
                )
                .join(", ")}
            </p>
          )}
          <p style={{ whiteSpace: "pre-line" }}>
            {isLoadingFeedback ? "Analyzing your session logs..." : feedbackReport}
          </p>
        </div>
      )}

      {/* Main Split Workspace: Problem List + Code Editor & Mentor */}
      <div className="workspace-grid">
        {/* Left Column: Question List & Active Problem Details */}
        <aside className="question-sidebar">
          <h2>{language === "c" ? "C Problems" : "Python Problems"}</h2>

          <div className="question-list">
            {questionList.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                className={`question-item-btn ${
                  idx === selectedIndex ? "active" : ""
                }`}
                onClick={() => handleQuestionSelect(idx)}
              >
                <span className="question-item-title">{q.title}</span>
                <span className="question-item-meta">{q.difficulty}</span>
              </button>
            ))}
          </div>

          <div className="problem-brief">
            <span className="hero-badge">{currentQuestion.concept}</span>
            <h3>{currentQuestion.title}</h3>
            <p>{currentQuestion.description}</p>

            <div className="sample-box">
              <div>
                <span>SAMPLE INPUT</span>
                <pre>{currentQuestion.sampleInput}</pre>
              </div>
              <div>
                <span>EXPECTED OUTPUT</span>
                <pre>{currentQuestion.sampleOutput}</pre>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Column: Code Editor & Indirect AI Mentor */}
        <div className="editor-column">
          <div className="code-window">
            <div className="code-window-header editor-topbar">
              <div className="editor-file-info">
                <div className="window-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="code-filename">
                  {language === "c" ? "solution.c" : "solution.py"}
                </span>
              </div>

              <button
                type="button"
                className="reset-code-btn"
                onClick={handleResetCode}
              >
                Reset Code
              </button>
            </div>

            <textarea
              className="code-editor-textarea"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              aria-label="Programming code editor"
              rows={14}
            />
          </div>

          <div className="editor-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => callMentorApi("check")}
              disabled={isLoadingMentor}
            >
              {isLoadingMentor ? "Checking..." : "Check Logic & Syntax"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => callMentorApi("hint")}
              disabled={isLoadingMentor}
            >
              {hintsEnabled ? "Get Indirect Hint ✦" : "Hints Disabled"}
            </button>
          </div>

          <div className="ai-tip mentor-panel" role="status">
            <span className="ai-tip-icon">✦</span>
            <div>
              <strong>CodeMentor AI (Open-Source LLM Tutor)</strong>
              <p>{mentorResponse}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Practice;