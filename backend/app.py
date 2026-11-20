import json
import os
import sqlite3
from datetime import datetime, timezone
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from groq import Groq

load_dotenv()

app = Flask(__name__)
CORS(app)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "codementor.db")

client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS interaction_logs ("
            "id INTEGER PRIMARY KEY AUTOINCREMENT, "
            "session_id TEXT NOT NULL, "
            "language TEXT NOT NULL, "
            "question_id TEXT NOT NULL, "
            "question_title TEXT NOT NULL, "
            "action_type TEXT NOT NULL, "
            "hints_enabled INTEGER NOT NULL, "
            "seconds_with_hints_on INTEGER NOT NULL, "
            "seconds_with_hints_off INTEGER NOT NULL, "
            "error_category TEXT, "
            "prompt_tokens INTEGER DEFAULT 0, "
            "completion_tokens INTEGER DEFAULT 0, "
            "total_tokens INTEGER DEFAULT 0, "
            "created_at TEXT NOT NULL)"
        )


init_db()

SYSTEM_PROMPT = (
    "You are CodeMentor AI, a friendly, patient programming mentor sitting beside "
    "a first-year B.Tech student learning C and Python.\n"
    "STRICT RULES:\n"
    "1. NEVER provide the complete solution code or exact replacement lines of code.\n"
    "2. NEVER write out the corrected code snippet for the student.\n"
    "3. Guide the student INDIRECTLY by explaining the underlying concept, asking a "
    "guiding question, or pointing out common beginner mistakes conceptually.\n"
    "4. Keep responses concise (3 to 5 sentences max) and encouraging.\n"
    "5. Respond ONLY in valid JSON with keys 'mentor_message' and 'error_category' "
    "(e.g. 'none', 'incomplete_attempt', 'syntax_error', 'scanf_address_error', "
    "'assignment_in_condition', 'loop_boundary_error', 'indentation_error', 'logic_error')."
)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "model": GROQ_MODEL,
            "api_key_configured": bool(GROQ_API_KEY),
        }
    )


@app.route("/api/mentor", methods=["POST"])
def mentor():
    if not client:
        return jsonify({"error": "GROQ_API_KEY is missing in backend/.env"}), 500

    data = request.get_json(force=True)
    session_id = data.get("sessionId", "default-session")
    language = data.get("language", "c")
    question_id = data.get("questionId", "")
    question_title = data.get("questionTitle", "")
    question_description = data.get("questionDescription", "")
    sample_input = data.get("sampleInput", "")
    sample_output = data.get("sampleOutput", "")
    student_code = data.get("code", "")
    action_type = data.get("actionType", "hint")
    hints_enabled = bool(data.get("hintsEnabled", True))
    seconds_hints_on = int(data.get("secondsWithHintsOn", 0))
    seconds_hints_off = int(data.get("secondsWithHintsOff", 0))

    action_label = (
        "Requested an indirect conceptual hint"
        if action_type == "hint"
        else "Requested a syntax and logic check"
    )

    user_prompt = (
        f"Language: {language.upper()}\n"
        f"Problem: {question_title}\n"
        f"Description: {question_description}\n"
        f"Sample Input: {sample_input}\n"
        f"Expected Output: {sample_output}\n"
        f"Student Action: {action_label}\n\n"
        f"Student's Current Code:\n{student_code}\n\n"
        "Remember: Do NOT write corrected code or give the exact line to write. "
        "Give an indirect hint or conceptual explanation only."
    )

    try:
        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.4,
            max_tokens=300,
            response_format={"type": "json_object"},
        )

        raw_content = completion.choices[0].message.content
        parsed = json.loads(raw_content)
        mentor_message = parsed.get(
            "mentor_message",
            "Break the problem into Input, Processing, and Output, and trace your variables step by step.",
        )
        error_category = parsed.get("error_category", "none")
        if error_category in ("none", "", None):
            error_category = None

        usage = completion.usage
        prompt_tokens = getattr(usage, "prompt_tokens", 0) or 0
        completion_tokens = getattr(usage, "completion_tokens", 0) or 0
        total_tokens = getattr(usage, "total_tokens", 0) or 0

        with get_db() as conn:
            conn.execute(
                "INSERT INTO interaction_logs ("
                "session_id, language, question_id, question_title, "
                "action_type, hints_enabled, seconds_with_hints_on, "
                "seconds_with_hints_off, error_category, "
                "prompt_tokens, completion_tokens, total_tokens, created_at"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    session_id,
                    language,
                    question_id,
                    question_title,
                    action_type,
                    1 if hints_enabled else 0,
                    seconds_hints_on,
                    seconds_hints_off,
                    error_category,
                    prompt_tokens,
                    completion_tokens,
                    total_tokens,
                    datetime.now(timezone.utc).isoformat(),
                ),
            )

        return jsonify(
            {
                "mentorMessage": mentor_message,
                "errorCategory": error_category,
                "usage": {
                    "promptTokens": prompt_tokens,
                    "completionTokens": completion_tokens,
                    "totalTokens": total_tokens,
                },
            }
        )

    except Exception as exc:
        return jsonify({"error": f"LLM request failed: {str(exc)}"}), 500


@app.route("/api/feedback", methods=["POST"])
def learning_feedback():
    if not client:
        return jsonify({"error": "GROQ_API_KEY is missing in backend/.env"}), 500

    data = request.get_json(force=True)
    session_id = data.get("sessionId", "default-session")
    seconds_hints_on = int(data.get("secondsWithHintsOn", 0))
    seconds_hints_off = int(data.get("secondsWithHintsOff", 0))

    with get_db() as conn:
        rows = conn.execute(
            "SELECT language, question_title, action_type, hints_enabled, "
            "error_category, prompt_tokens, completion_tokens, total_tokens "
            "FROM interaction_logs WHERE session_id = ? ORDER BY id ASC",
            (session_id,),
        ).fetchall()

    total_hints = sum(1 for r in rows if r["action_type"] == "hint")
    total_checks = sum(1 for r in rows if r["action_type"] == "check")
    total_tokens = sum(r["total_tokens"] for r in rows)

    error_counts = {}
    for r in rows:
        cat = r["error_category"]
        if cat:
            error_counts[cat] = error_counts.get(cat, 0) + 1

    repeated_errors = {k: v for k, v in error_counts.items() if v > 1}
    questions_attempted = sorted({r["question_title"] for r in rows if r["question_title"]})

    feedback_prompt = (
        "You are CodeMentor AI evaluating a first-year B.Tech student's coding practice session.\n"
        "Based on the telemetry below, provide a supportive, actionable 3-part learning report "
        "(1. Practice Habits & Independence, 2. Mistake Patterns to Watch, 3. Next Study Recommendation). "
        "Keep it under 160 words.\n\n"
        f"Questions Attempted: {questions_attempted or ['Current practice problem']}\n"
        f"Time with Hints ON: {seconds_hints_on} seconds\n"
        f"Time with Hints OFF (independent coding): {seconds_hints_off} seconds\n"
        f"Indirect Hints Requested: {total_hints}\n"
        f"Code Checks Run: {total_checks}\n"
        f"Error Categories Encountered: {error_counts or 'None yet'}\n"
        f"Repeated Errors (>1 occurrence): {repeated_errors or 'None'}\n"
        f"Total LLM Tokens Consumed: {total_tokens}"
    )

    try:
        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": "You are a supportive academic programming mentor. Give concise, constructive feedback based on student practice telemetry.",
                },
                {"role": "user", "content": feedback_prompt},
            ],
            temperature=0.5,
            max_tokens=300,
        )

        report_text = completion.choices[0].message.content.strip()
        usage = completion.usage

        return jsonify(
            {
                "report": report_text,
                "summary": {
                    "totalHints": total_hints,
                    "totalChecks": total_checks,
                    "totalTokens": total_tokens + (getattr(usage, "total_tokens", 0) or 0),
                    "errorCounts": error_counts,
                    "repeatedErrors": repeated_errors,
                },
            }
        )
    except Exception as exc:
        return jsonify({"error": f"Feedback generation failed: {str(exc)}"}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)