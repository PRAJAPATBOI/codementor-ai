import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QUESTIONS } from "../data/questions";
import {
  getLocalHistory,
  getStudentProfile,
  recordLocalAttempt,
  runPythonInBrowser,
  saveStudentProfile,
} from "../utils/codeRunner";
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

  // Persistent Student Profile (survives browser reloads & long-term usage)
  const [profile, setProfile] = useState(() => getStudentProfile());
  const [nameInput, setNameInput] = useState(() => getStudentProfile().name);
  const [apiKeyInput, setApiKeyInput] = useState(
    () => getStudentProfile().customApiKey
  );
  const [showProfileBox, setShowProfileBox] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState("");

  const [language, setLanguage] = useState(initialLanguage);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [code, setCode] = useState(QUESTIONS[initialLanguage][0].starterCode);
  const [hintsEnabled, setHintsEnabled] = useState(true);
  const [isLoadingMentor, setIsLoadingMentor] = useState(false);
  const [mentorResponse, setMentorResponse] = useState(
    "Select a problem, write your solution in the editor, and click Run Code or ask CodeMentor AI for an indirect hint."
  );

  // Code Execution & Test Case Output State
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runResult, setRunResult] = useState(null);

  // On-demand AI Learning Feedback State
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedbackReport, setFeedbackReport] = useState("");

  // Persistent Student History State
  const [showHistory, setShowHistory] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyData, setHistoryData] = useState(() => ({
    solvedProblems: [],
    repeatedErrors: {},
    recentActivity: getLocalHistory(),
  }));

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

  // Fetch persistent student history on load so solved badges & past progress persist across reloads
  useEffect(() => {
    fetchPersistentHistory(profile.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  async function fetchPersistentHistory(studentId) {
    setIsLoadingHistory(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/history/${studentId}`);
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
      // Fallback gracefully to local browser history if offline
      setHistoryData((prev) => ({
        ...prev,
        recentActivity: getLocalHistory(),
      }));
    } finally {
      setIsLoadingHistory(false);
    }
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    saveStudentProfile({ name: nameInput, customApiKey: apiKeyInput });
    const updated = getStudentProfile();
    setProfile(updated);
    setProfileSavedMsg("Saved! Your progress and settings will stay linked to this browser.");
    setTimeout(() => setProfileSavedMsg(""), 3500);
  }

  function handleLanguageChange(newLang) {
    setLanguage(newLang);
    setSelectedIndex(0);
    setCode(QUESTIONS[newLang][0].starterCode);
    setRunResult(null);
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
    setRunResult(null);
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

  async function handleRunCode() {
    setIsRunningCode(true);
    setRunResult({
      loading: true,
      runtime:
        language === "python"
          ? "Running Python 3 Code..."
          : "Compiling & Running C Code...",
    });

    try {
      const endpoint =
        language === "python" ? "/api/run-python" : "/api/run-c";

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: profile.id,
          studentName: profile.name,
          customApiKey: profile.customApiKey,
          problemId: currentQuestion.id,
          problemTitle: currentQuestion.title,
          code,
          sampleInput: currentQuestion.sampleInput,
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

      if (outcome.passed) {
        fetchPersistentHistory(profile.id);
      }
    } catch (err) {
      // Fallback to browser Pyodide if backend is temporarily unreachable
      if (language === "python") {
        try {
          const pyOut = await runPythonInBrowser(
            code,
            currentQuestion.sampleInput,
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
          // Fall through to error display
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
          sessionId: profile.id,
          studentName: profile.name,
          customApiKey: profile.customApiKey,
          language,
          problemId: currentQuestion.id,
          problemTitle: currentQuestion.title,
          problemDescription: currentQuestion.description,
          conceptTag: currentQuestion.concept,
          code,
          actionType,
          hintsEnabled,
          hintsOnSeconds: telemetry.secondsWithHintsOn,
          hintsOffSeconds: telemetry.secondsWithHintsOff,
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
        action_type: actionType,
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
    setShowHistory(false);
    setIsLoadingFeedback(true);
    setFeedbackReport("Generating your personalized learning report...");

    try {
      const response = await fetch(`${API_BASE_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: profile.id,
          customApiKey: profile.customApiKey,
          hintsOnSeconds: telemetry.secondsWithHintsOn,
          hintsOffSeconds: telemetry.secondsWithHintsOff,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate learning report.");
      }

      setFeedbackReport(data.report);
      if (data.metrics?.totalTokensUsed) {
        setTelemetry((prev) => ({
          ...prev,
          totalTokensUsed: data.metrics.totalTokensUsed,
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

  async function handleToggleHistory() {
    if (showHistory) {
      setShowHistory(false);
      return;
    }
    setShowHistory(true);
    setShowFeedback(false);
    await fetchPersistentHistory(profile.id);
  }

  function handleResetCode() {
    setCode(currentQuestion.starterCode);
    setRunResult(null);
    setMentorResponse("Editor reset to starter template.");
  }

  const totalSeconds =
    telemetry.secondsWithHintsOn + telemetry.secondsWithHintsOff;
  const repeatedErrors = Object.entries(telemetry.errorCounts).filter(
    ([, count]) => count > 1
  );

  const solvedSet = new Set(
    (historyData.solvedProblems || []).map(
      (item) => `${item.language}:${item.problemId}`
    )
  );

  return (
    <section className="practice-page">
      <div className="practice-heading">
        <span className="hero-badge">AI-GUIDED CODING WORKSPACE</span>
        <h1>Learn. Practice. Improve.</h1>
        <p>
          Choose a language and problem, run your code against test cases, and
          get indirect concept hints without spoiling the solution.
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

      {/* Session Telemetry, Student Profile & Hints Toggle Bar */}
      <div className="mentor-toolbar">
        <div className="mentor-stats">
          <span>
            Student:{" "}
            <strong>{profile.name || profile.id.slice(0, 12)}</strong>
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
          <span>
            Hints OFF:{" "}
            <strong>{formatDuration(telemetry.secondsWithHintsOff)}</strong>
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
            onClick={handleToggleHistory}
          >
            {showHistory ? "Hide History" : "My History"}
          </button>

          <button
            type="button"
            className="btn btn-secondary feedback-trigger-btn"
            onClick={handleToggleFeedback}
          >
            {showFeedback ? "Hide Report" : "Learning Feedback"}
          </button>

          <button
            type="button"
            className="btn btn-secondary feedback-trigger-btn"
            onClick={() => setShowProfileBox((prev) => !prev)}
          >
            {showProfileBox ? "Close Settings" : "Profile / API Key"}
          </button>
        </div>
      </div>

      {/* Optional Student Name & Personal Groq API Key Panel */}
      {showProfileBox && (
        <form className="learning-feedback-panel" onSubmit={handleSaveProfile}>
          <h3>Student Identity & Optional Custom Groq API Key</h3>
          <p>
            Your progress is automatically saved to ID{" "}
            <strong>{profile.id}</strong>. Add your name to label your
            history, or optionally use your own free Groq API key (leave blank
            to use the built-in server key).
          </p>

          <div className="profile-form-grid">
            <div className="contact-field">
              <label htmlFor="studentName">Student Name / Roll No (Optional)</label>
              <input
                id="studentName"
                type="text"
                placeholder="e.g., Ramesh Prajapat"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="customGroqKey">
                Personal Groq API Key (Optional — gsk_...)
              </label>
              <input
                id="customGroqKey"
                type="password"
                placeholder="Leave blank to use default CodeMentor key"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
              />
            </div>
          </div>

          <div className="editor-actions">
            <button type="submit" className="btn btn-primary feedback-trigger-btn">
              Save Profile Settings
            </button>
            {profileSavedMsg && (
              <span className="profile-saved-note">{profileSavedMsg}</span>
            )}
          </div>
        </form>
      )}

      {/* Persistent 6-Month Student Progress & History Panel */}
      {showHistory && (
        <div className="learning-feedback-panel">
          <h3>
            Saved Practice History{" "}
            {profile.name ? `— ${profile.name}` : `(${profile.id})`}
          </h3>
          {isLoadingHistory ? (
            <p>Loading your saved history...</p>
          ) : (
            <>
              <p>
                <strong>Solved Problems ({solvedSet.size}):</strong>{" "}
                {historyData.solvedProblems.length > 0
                  ? historyData.solvedProblems
                      .map(
                        (p) =>
                          `${p.problemTitle} (${p.language.toUpperCase()})`
                      )
                      .join(" · ")
                  : "None solved yet — pass a test case using Run Code!"}
              </p>

              {Object.keys(historyData.repeatedErrors || {}).length > 0 && (
                <p>
                  <strong>Past Mistake Patterns:</strong>{" "}
                  {Object.entries(historyData.repeatedErrors)
                    .map(([k, v]) => `${k.replaceAll("_", " ")} (${v}x)`)
                    .join(", ")}
                </p>
              )}

              <div className="history-list">
                {historyData.recentActivity.length === 0 ? (
                  <p>No recorded attempts yet. Start coding below!</p>
                ) : (
                  historyData.recentActivity.slice(0, 12).map((item, idx) => (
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
                  ))
                )}
              </div>
            </>
          )}
        </div>
      )}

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

        {/* Right Column: Code Editor, Output Console & Indirect AI Mentor */}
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
              className="btn btn-run"
              onClick={handleRunCode}
              disabled={isRunningCode}
            >
              {isRunningCode ? "Running..." : "Run Code ▶"}
            </button>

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

          {/* Real Code Execution & Expected vs Actual Output Console */}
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