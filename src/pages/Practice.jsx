import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { QUESTIONS } from "../data/questions";
import {
  getLocalHistory,
  recordLocalAttempt,
  runPythonInBrowser,
} from "../utils/codeRunner";
import "../App.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function renderFormattedText(text) {
  if (!text) return null;
  return text.split("\n").map((line, lineIdx) => {
    const cleanedLine = line.replace(/^\s*[-*•]\s+/, "• ");
    const parts = cleanedLine.split(/(\*\*[^*]+\*\*)/g);
    return (
      <div key={lineIdx} style={{ marginBottom: line.trim() ? "8px" : "4px" }}>
        {parts.map((part, idx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={idx}>{part.slice(2, -2)}</strong>
          ) : (
            <span key={idx}>{part}</span>
          )
        )}
      </div>
    );
  });
}

function Practice({ user }) {
  const { lang } = useParams();
  const language = (lang || "").toLowerCase();

  if (language !== "c" && language !== "python") {
    return <Navigate to="/dashboard" replace />;
  }

  const questionList = QUESTIONS[language] || [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentQuestion = questionList[selectedIndex] || questionList[0];

  const [code, setCode] = useState(currentQuestion?.starterCode || "");
  const [customInput, setCustomInput] = useState(
    currentQuestion?.sampleInput || ""
  );
  const [hintsEnabled, setHintsEnabled] = useState(true);
  const [isLoadingMentor, setIsLoadingMentor] = useState(false);
  const [mentorResponse, setMentorResponse] = useState(
    "Write your solution in the editor, click Run Code ▶ in the top bar, or click Ask AI Mentor ✦ for a conceptual hint."
  );

  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runResult, setRunResult] = useState(null);

  const [showFeedback, setShowFeedback] = useState(false);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackReport, setFeedbackReport] = useState("");

  const [showHistory, setShowHistory] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyData, setHistoryData] = useState(() => ({
    solvedProblems: [],
    repeatedErrors: {},
    recentActivity: getLocalHistory(),
  }));

  const [userApiKey, setUserApiKey] = useState(
    () =>
      user?.customApiKey ||
      localStorage.getItem(
        `codementor_groq_key_${(user?.email || "").toLowerCase()}`
      ) ||
      ""
  );
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [draftApiKey, setDraftApiKey] = useState("");

  const [telemetry, setTelemetry] = useState({
    secondsWithHintsOn: 0,
    secondsWithHintsOff: 0,
    hintsRequested: 0,
    errorCounts: {},
    totalTokensUsed: 0,
  });

  const textareaRef = useRef(null);
  const gutterRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const first = QUESTIONS[language]?.[0];
    setSelectedIndex(0);
    setCode(first?.starterCode || "");
    setCustomInput(first?.sampleInput || "");
    setRunResult(null);
    setMentorResponse(
      `Loaded ${
        language === "c" ? "C Programming" : "Python Programming"
      } workspace. Start with Problem 1 or pick any challenge on the left.`
    );
  }, [language]);

  useEffect(() => {
    if (user?.email) {
      fetchPersistentHistory(user.email);
    }
  }, [user]);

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

  async function fetchPersistentHistory(studentEmail) {
    setIsLoadingHistory(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/history/${encodeURIComponent(studentEmail)}`
      );
      if (res.ok) {
        const data = await res.json();
        setHistoryData({
          solvedProblems: data.solvedProblems || [],
          repeatedErrors: data.repeatedErrors || {},
          recentActivity:
            data.recentActivity && data.recentActivity.length > 0
              ? data.recentActivity
              : getLocalHistory(),
        });
        if (data.hintsOnSeconds || data.hintsOffSeconds) {
          setTelemetry((prev) => ({
            ...prev,
            secondsWithHintsOn: Math.max(
              prev.secondsWithHintsOn,
              data.hintsOnSeconds || 0
            ),
            secondsWithHintsOff: Math.max(
              prev.secondsWithHintsOff,
              data.hintsOffSeconds || 0
            ),
          }));
        }
      }
    } catch {
      setHistoryData((prev) => ({
        ...prev,
        recentActivity: getLocalHistory(),
      }));
    } finally {
      setIsLoadingHistory(false);
    }
  }

  function handleQuestionSelect(index) {
    const chosen = questionList[index];
    setSelectedIndex(index);
    setCode(chosen.starterCode);
    setCustomInput(chosen.sampleInput || "");
    setRunResult(null);
    setMentorResponse(
      `Loaded "${chosen.title}". Focus concept: ${chosen.concept}. Try writing your own logic first!`
    );
  }

  function handleEditorKeyDown(event) {
    const { selectionStart, selectionEnd } = event.target;

    if (event.key === "Tab") {
      event.preventDefault();
      const updated =
        code.substring(0, selectionStart) +
        "    " +
        code.substring(selectionEnd);
      setCode(updated);

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = selectionStart + 4;
          textareaRef.current.selectionEnd = selectionStart + 4;
        }
      });
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const textBefore = code.substring(0, selectionStart);
      const currentLine = textBefore.split("\n").pop() || "";
      const leadingSpaces = currentLine.match(/^\s*/)?.[0] || "";
      const trimmedLine = currentLine.trimEnd();
      const extraIndent =
        trimmedLine.endsWith(":") || trimmedLine.endsWith("{") ? "    " : "";
      const insertion = "\n" + leadingSpaces + extraIndent;

      const updated =
        code.substring(0, selectionStart) +
        insertion +
        code.substring(selectionEnd);
      setCode(updated);

      const newCursorPos = selectionStart + insertion.length;
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = newCursorPos;
          textareaRef.current.selectionEnd = newCursorPos;
        }
      });
    }
  }

  function handleEditorScroll() {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  async function handleRunCode() {
    setIsRunningCode(true);
    setRunResult({
      loading: true,
      runtime:
        language === "python"
          ? "Running Python 3..."
          : "Compiling & Running C...",
    });

    try {
      const endpoint =
        language === "python" ? "/api/run-python" : "/api/run-c";

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: user.email,
          problemId: currentQuestion.id,
          problemTitle: currentQuestion.title,
          code,
          sampleInput: customInput,
          expectedOutput: currentQuestion.sampleOutput,
        }),
      });

      const outcome = await res.json();
      if (!res.ok && !outcome.error) {
        throw new Error("Unable to execute code.");
      }

      setRunResult({
        loading: false,
        output: outcome.output,
        expected: outcome.expected ?? currentQuestion.sampleOutput,
        error: outcome.error || "",
        passed: Boolean(outcome.passed),
        runtime: outcome.runtime || "",
      });

      recordLocalAttempt({
        language,
        problem_id: currentQuestion.id,
        problem_title: currentQuestion.title,
        action_type: "run",
        passed: outcome.passed ? 1 : 0,
      });

      fetchPersistentHistory(user.email);
    } catch (err) {
      if (language === "python") {
        try {
          const pyOut = await runPythonInBrowser(
            code,
            customInput,
            currentQuestion.sampleOutput
          );
          setRunResult({
            loading: false,
            output: pyOut.output,
            expected: pyOut.expected,
            error: pyOut.error,
            passed: pyOut.passed,
            runtime: pyOut.runtime,
          });
          return;
        } catch {
          // fall through
        }
      }
      setRunResult({
        loading: false,
        output: "",
        expected: currentQuestion.sampleOutput,
        error: err.message || "Execution failed.",
        passed: false,
        runtime: "Runner Notice",
      });
    } finally {
      setIsRunningCode(false);
    }
  }

  function handleSaveUserApiKey(e) {
    e.preventDefault();
    const cleaned = draftApiKey.trim();
    if (!cleaned) return;
    localStorage.setItem(
      `codementor_groq_key_${(user?.email || "").toLowerCase()}`,
      cleaned
    );
    setUserApiKey(cleaned);
    setDraftApiKey("");
    setShowKeyModal(false);
    setMentorResponse(
      "Personal Groq API key saved! Your AI Mentor hints and feedback reports will now use your dedicated token quota."
    );
  }

  async function handleAskMentor() {
    if (!hintsEnabled) {
      setMentorResponse(
        "Hints are currently turned OFF. Turn Hints ON in the top bar if you want concept-level guidance."
      );
      return;
    }

    setIsLoadingMentor(true);
    setMentorResponse(
      "CodeMentor AI is analyzing your code to prepare a conceptual hint..."
    );

    try {
      const response = await fetch(`${API_BASE_URL}/api/mentor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: user.email,
          language,
          problemId: currentQuestion.id,
          problemTitle: currentQuestion.title,
          problemDescription: currentQuestion.description,
          conceptTag: currentQuestion.concept,
          code,
          actionType: "hint",
          hintsEnabled,
          hintsOnSeconds: telemetry.secondsWithHintsOn,
          hintsOffSeconds: telemetry.secondsWithHintsOff,
          customApiKey: userApiKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to reach CodeMentor AI backend.");
      }

      const replyText = data.feedback || data.mentorMessage || "";
      setMentorResponse(replyText);

      recordLocalAttempt({
        language,
        problem_id: currentQuestion.id,
        problem_title: currentQuestion.title,
        action_type: "hint",
        error_category: data.errorCategory || "none",
      });

      setTelemetry((prev) => {
        const updatedErrors = { ...prev.errorCounts };
        if (
          data.errorCategory &&
          data.errorCategory !== "none" &&
          data.errorCategory !== "general_guidance"
        ) {
          updatedErrors[data.errorCategory] =
            (updatedErrors[data.errorCategory] || 0) + 1;
        }
        const tokensAdded = data.tokens?.total || data.usage?.totalTokens || 0;

        return {
          ...prev,
          hintsRequested: prev.hintsRequested + 1,
          errorCounts: updatedErrors,
          totalTokensUsed: prev.totalTokensUsed + tokensAdded,
        };
      });

      fetchPersistentHistory(user.email);
    } catch (err) {
      setMentorResponse(
        `Backend notice: ${err.message}. Ensure Flask is running on port 5000.`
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
    setShowHistory(false);
    setShowKeyModal(false);
    setIsLoadingFeedback(true);
    setFeedbackReport("Generating your personalized learning report...");

    try {
      const response = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: user.email,
          hintsOnSeconds: telemetry.secondsWithHintsOn,
          hintsOffSeconds: telemetry.secondsWithHintsOff,
          customApiKey: userApiKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate report.");
      }

      setFeedbackReport(data.report);
    } catch (err) {
      setFeedbackReport(`Could not load report: ${err.message}`);
    } finally {
      setIsLoadingFeedback(false);
    }
  }

  async function handleToggleHistory() {
    if (showHistory) {
      setShowHistory(false);
      return;
    }
    setShowHistory(true);
    setShowFeedback(false);
    setShowKeyModal(false);
    await fetchPersistentHistory(user.email);
  }

  function handleResetCode() {
    setCode(currentQuestion.starterCode);
    setCustomInput(currentQuestion.sampleInput || "");
    setRunResult(null);
    setMentorResponse("Editor reset to starter template.");
  }

  const totalSeconds =
    telemetry.secondsWithHintsOn + telemetry.secondsWithHintsOff;
  const solvedSet = new Set(
    (historyData.solvedProblems || []).map(
      (item) => `${item.language}:${item.problemId}`
    )
  );
  const lineCount = Math.max(code.split("\n").length, 15);

  return (
    <section className="practice-page">
      {/* Top IDE Navigation & Telemetry Bar */}
      <div className="mentor-toolbar">
        <div className="mentor-stats">
          <Link
            to="/dashboard"
            className="btn btn-secondary feedback-trigger-btn"
          >
            ← All Languages
          </Link>
          <span className="hero-badge">
            {language === "c" ? "C Programming" : "Python Programming"}
          </span>
          <span>
            Solved: <strong>{solvedSet.size}</strong>
          </span>
          <span>
            Active: <strong>{formatDuration(totalSeconds)}</strong>
          </span>
          <span>
            Hints ON:{" "}
            <strong>{formatDuration(telemetry.secondsWithHintsOn)}</strong>
          </span>
        </div>

        <div className="mentor-controls">
          {!userApiKey && (
            <button
              type="button"
              className="btn btn-mentor feedback-trigger-btn"
              onClick={() => {
                setShowKeyModal((prev) => !prev);
                setShowHistory(false);
                setShowFeedback(false);
              }}
            >
              + Add Groq Key
            </button>
          )}

          <button
            type="button"
            className={`hint-toggle-btn ${
              hintsEnabled ? "hints-on" : "hints-off"
            }`}
            onClick={() => setHintsEnabled((prev) => !prev)}
          >
            {hintsEnabled ? "Hints: ON" : "Hints: OFF"}
          </button>

          <button
            type="button"
            className="btn btn-secondary feedback-trigger-btn"
            onClick={handleToggleHistory}
          >
            {showHistory ? "Hide History" : "Recent Activity"}
          </button>

          <button
            type="button"
            className="btn btn-secondary feedback-trigger-btn"
            onClick={handleToggleFeedback}
          >
            {showFeedback ? "Hide Report" : "AI Feedback Report"}
          </button>
        </div>
      </div>

      {/* Conditional Add Groq API Key Panel (only shown if key not yet added) */}
      {showKeyModal && !userApiKey && (
        <div className="learning-feedback-panel">
          <h3>Unlock Higher Token Limits with Your Free Groq API Key</h3>
          <ol className="api-steps-list">
            <li>
              Visit{" "}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
              >
                console.groq.com/keys
              </a>{" "}
              and sign in.
            </li>
            <li>
              Click <strong>Create API Key</strong>, copy the{" "}
              <code>gsk_...</code> key, and paste it below.
            </li>
          </ol>
          <form onSubmit={handleSaveUserApiKey} className="inline-key-form">
            <input
              type="text"
              required
              placeholder="Paste your gsk_... API key here"
              value={draftApiKey}
              onChange={(e) => setDraftApiKey(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary feedback-trigger-btn"
            >
              Save Key
            </button>
          </form>
        </div>
      )}

      {/* Recent 10 Activities Panel */}
      {showHistory && (
        <div className="learning-feedback-panel">
          <h3>Recent Practice Activity — {user.email}</h3>
          {isLoadingHistory ? (
            <p>Loading your activity...</p>
          ) : (
            <div className="history-list">
              {historyData.recentActivity.length === 0 ? (
                <p>No recorded attempts yet. Run your first solution below!</p>
              ) : (
                <>
                  {(showAllHistory
                    ? historyData.recentActivity
                    : historyData.recentActivity.slice(0, 10)
                  ).map((item, idx) => (
                    <div key={item.id || idx} className="history-row">
                      <span>
                        <strong>{item.problem_title || "Problem"}</strong> (
                        {(item.language || "").toUpperCase()}) —{" "}
                        {item.action_type === "run"
                          ? item.passed
                            ? "Run Passed ✓"
                            : "Run Failed ✗"
                          : item.action_type === "hint"
                          ? "Hint Requested"
                          : "Logic Check"}
                      </span>
                      <span className="history-date">
                        {item.created_at || item.timestamp
                          ? new Date(
                              item.created_at || item.timestamp
                            ).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : ""}
                      </span>
                    </div>
                  ))}

                  {historyData.recentActivity.length > 10 && (
                    <button
                      type="button"
                      className="btn btn-secondary feedback-trigger-btn"
                      onClick={() => setShowAllHistory((prev) => !prev)}
                    >
                      {showAllHistory
                        ? "Show Recent 10 Only"
                        : `Show All (${historyData.recentActivity.length})`}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* AI Learning Feedback Report */}
      {showFeedback && (
        <div className="learning-feedback-panel">
          <h3>On-Demand AI Learning Feedback</h3>
          <div style={{ marginTop: "10px", color: "#cbd5e1", lineHeight: 1.7 }}>
            {isLoadingFeedback
              ? "Analyzing your session logs..."
              : renderFormattedText(feedbackReport)}
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="workspace-grid">
        <aside className="question-sidebar">
          <div className="question-sidebar-header">
            <h2>{language === "c" ? "C Problems" : "Python Problems"}</h2>
            <span className="question-count-pill">
              {selectedIndex + 1} / {questionList.length}
            </span>
          </div>

          {/* Mobile Dropdown Selector */}
          <div className="mobile-question-select-wrap">
            <select
              className="mobile-question-select"
              aria-label="Select a coding problem"
              value={selectedIndex}
              onChange={(e) => handleQuestionSelect(Number(e.target.value))}
            >
              {questionList.map((q, idx) => {
                const isSolved = solvedSet.has(`${language}:${q.id}`);
                return (
                  <option key={q.id} value={idx}>
                    {isSolved
                      ? `✓ ${q.title} (Solved)`
                      : `${q.title} — ${q.difficulty}`}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Desktop Scrollable Problem List */}
          <div className="question-list">
            {questionList.map((q, idx) => {
              const isSolved = solvedSet.has(`${language}:${q.id}`);
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`question-item-btn ${
                    idx === selectedIndex ? "active" : ""
                  }`}
                  onClick={() => handleQuestionSelect(idx)}
                >
                  <span className="question-item-title">
                    {isSolved ? `✓ ${q.title}` : q.title}
                  </span>
                  <span className="question-item-meta">
                    {isSolved ? "Solved" : q.difficulty}
                  </span>
                </button>
              );
            })}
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

              <div className="editor-toolbar-btns">
                <button
                  type="button"
                  className="reset-code-btn"
                  onClick={handleResetCode}
                  title="Reset editor to starter template"
                >
                  Reset
                </button>

                <button
                  type="button"
                  className="toolbar-action-btn btn-mentor"
                  onClick={handleAskMentor}
                  disabled={isLoadingMentor || !hintsEnabled}
                  title={
                    hintsEnabled
                      ? "Get a conceptual hint or error explanation without spoilers"
                      : "Turn Hints ON in the top bar to ask AI Mentor"
                  }
                >
                  {isLoadingMentor
                    ? "Thinking..."
                    : hintsEnabled
                    ? "Ask AI Mentor ✦"
                    : "Hints OFF"}
                </button>

                <button
                  type="button"
                  className="toolbar-action-btn btn-run"
                  onClick={handleRunCode}
                  disabled={isRunningCode}
                >
                  {isRunningCode ? "Running..." : "Run Code ▶"}
                </button>
              </div>
            </div>

            <div className="ide-editor-shell">
              <div className="ide-line-gutter" ref={gutterRef} aria-hidden="true">
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i + 1}>{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                className="code-editor-textarea"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                aria-label="Programming code editor"
                rows={15}
              />
            </div>

            <div className="stdin-bar">
              <label htmlFor="custom-stdin">CUSTOM STDIN INPUT</label>
              <textarea
                id="custom-stdin"
                rows={2}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Enter test input..."
              />
            </div>
          </div>

          {runResult && (
            <div
              className={`run-output-panel ${
                runResult.loading
                  ? ""
                  : runResult.passed
                  ? "run-passed"
                  : "run-failed"
              }`}
            >
              <div className="run-output-header">
                <strong>
                  {runResult.loading
                    ? "Executing Code..."
                    : runResult.passed
                    ? "Test Case Passed ✓"
                    : "Test Case Failed ✗"}
                </strong>
                <span className="run-runtime-tag">{runResult.runtime}</span>
              </div>

              {!runResult.loading && (
                <>
                  {runResult.error && (
                    <div className="run-error-box">
                      <span>ERROR / COMPILER MESSAGE</span>
                      <pre>{runResult.error}</pre>
                    </div>
                  )}

                  <div className="sample-box">
                    <div>
                      <span>EXPECTED OUTPUT</span>
                      <pre>{runResult.expected}</pre>
                    </div>
                    <div>
                      <span>YOUR ACTUAL OUTPUT</span>
                      <pre>{runResult.output || "(Empty output)"}</pre>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="ai-tip mentor-panel" role="status">
            <span className="ai-tip-icon">✦</span>
            <div>
              <strong>CodeMentor AI</strong>
              <div style={{ marginTop: "4px", color: "#cbd5e1" }}>
                {renderFormattedText(mentorResponse)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Practice; 