import hashlib
import json
import os
import sys
import shutil
import sqlite3
import subprocess
import tempfile
from datetime import datetime, timezone
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from groq import Groq

load_dotenv()

app = Flask(__name__)
CORS(app)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
PRIMARY_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip()
FALLBACK_MODELS = [
    PRIMARY_MODEL,
    "qwen/qwen3-32b",
    "llama-3.1-8b-instant",
]
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "codementor.db")

default_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

# In-memory cache to avoid duplicate token usage when students click repeatedly without editing
RESPONSE_CACHE = {}


def get_groq_client(custom_key=""):
    clean_custom = (custom_key or "").strip()
    if clean_custom:
        return Groq(api_key=clean_custom)
    return default_client


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS interactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            language TEXT NOT NULL,
            problem_id TEXT NOT NULL,
            problem_title TEXT NOT NULL,
            action_type TEXT NOT NULL,
            hints_enabled INTEGER DEFAULT 1,
            error_category TEXT DEFAULT 'none',
            passed INTEGER DEFAULT 0,
            prompt_tokens INTEGER DEFAULT 0,
            completion_tokens INTEGER DEFAULT 0,
            total_tokens INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS session_metrics (
            session_id TEXT PRIMARY KEY,
            student_name TEXT DEFAULT '',
            hints_on_seconds INTEGER DEFAULT 0,
            hints_off_seconds INTEGER DEFAULT 0,
            updated_at TEXT NOT NULL
        );
        """
    )
    # Safe migration for existing codementor.db files
    cols_inter = [r[1] for r in conn.execute("PRAGMA table_info(interactions)").fetchall()]
    if "passed" not in cols_inter:
        conn.execute("ALTER TABLE interactions ADD COLUMN passed INTEGER DEFAULT 0")

    cols_sess = [r[1] for r in conn.execute("PRAGMA table_info(session_metrics)").fetchall()]
    if "student_name" not in cols_sess:
        conn.execute("ALTER TABLE session_metrics ADD COLUMN student_name TEXT DEFAULT ''")

    conn.commit()
    conn.close()


init_db()


def call_llm_with_fallback(active_client, messages, max_tokens=320, temperature=0.4):
    if not active_client:
        return None, None, "no_api_key"

    last_err = ""
    seen = set()
    for model_name in FALLBACK_MODELS:
        if not model_name or model_name in seen:
            continue
        seen.add(model_name)
        try:
            completion = active_client.chat.completions.create(
                model=model_name,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
            )
            return completion, model_name, ""
        except Exception as exc:
            last_err = str(exc)
            continue
    return None, None, last_err


def build_rule_based_fallback(language, code, concept_tag, action_type):
    tips = []
    if not code.strip():
        tips.append("Your editor is currently empty. Start by reading the required input and breaking the logic into small steps.")
    elif language == "c":
        if "scanf" in code and "&" not in code:
            tips.append("Check your `scanf` call—remember that `scanf` requires the memory address (`&`) of non-array variables.")
        if ";" not in code:
            tips.append("Make sure every C statement ends with a semicolon (`;`).")
        if "printf" not in code:
            tips.append("You haven't printed the final result yet—use `printf` matching the exact expected output format.")
    elif language == "python":
        if "input(" not in code:
            tips.append("Check how your program reads input—use `input()` (and `int(...)` if numeric input is expected).")
        if "print(" not in code:
            tips.append("Make sure you display the final answer using `print(...)` matching the expected format.")

    if not tips:
        tips.append(
            f"Focus on the core concept for this problem ({concept_tag or 'control flow & edge cases'}). "
            "Trace your variables step-by-step with the sample input to verify each condition."
        )

    prefix = "Indirect Hint" if action_type == "hint" else "Logic & Syntax Check"
    return f"[{prefix} — Offline Mentor Mode] " + " ".join(tips)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": PRIMARY_MODEL, "hasDefaultKey": bool(GROQ_API_KEY)})


@app.route("/api/mentor", methods=["POST"])
def mentor():
    data = request.get_json(silent=True) or {}
    session_id = str(data.get("sessionId") or "anonymous")
    student_name = str(data.get("studentName") or "").strip()
    custom_key = str(data.get("customApiKey") or "").strip()
    language = str(data.get("language") or "c").lower()
    problem_id = str(data.get("problemId") or "")
    problem_title = str(data.get("problemTitle") or "")
    problem_desc = str(data.get("problemDescription") or "")
    concept_tag = str(data.get("conceptTag") or "")
    code = str(data.get("code") or "")
    action_type = str(data.get("actionType") or "check")
    hints_enabled = 1 if data.get("hintsEnabled", True) else 0
    hints_on_seconds = int(data.get("hintsOnSeconds") or 0)
    hints_off_seconds = int(data.get("hintsOffSeconds") or 0)

    cache_raw = f"{language}|{problem_id}|{action_type}|{code.strip()}"
    cache_key = hashlib.sha256(cache_raw.encode("utf-8")).hexdigest()

    if cache_key in RESPONSE_CACHE:
        cached = RESPONSE_CACHE[cache_key]
        feedback_text = cached["feedback"]
        error_category = cached["errorCategory"]
        prompt_tokens = 0
        completion_tokens = 0
        total_tokens = 0
        model_used = f"{cached['model']} (cached)"
    else:
        system_prompt = (
            "You are CodeMentor AI, a supportive programming tutor for first-year B.Tech students learning C and Python. "
            "STRICT RULE: NEVER write full solution code, NEVER give away fixed lines of code directly, and NEVER output complete code blocks. "
            "Guide the student indirectly by pointing out conceptual gaps, syntax habits, edge cases, or logical steps in 3 to 5 clear sentences. "
            'Return ONLY valid JSON with two keys: {"feedback": "<your indirect mentoring response>", "errorCategory": "<short_snake_case_category_like_scanf_address_error_or_logic_incomplete_or_none>"}.'
        )
        user_prompt = (
            f"Language: {language.upper()}\n"
            f"Problem: {problem_title} ({concept_tag})\n"
            f"Description: {problem_desc}\n"
            f"Student Request Mode: {'Give an indirect conceptual hint' if action_type == 'hint' else 'Check logic and syntax without giving code'}\n"
            f"Student Code:\n{code}"
        )

        active_client = get_groq_client(custom_key)
        completion, used_model, err_detail = call_llm_with_fallback(
            active_client,
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            max_tokens=320,
            temperature=0.35,
        )

        if completion:
            raw_reply = (completion.choices[0].message.content or "").strip()
            usage = getattr(completion, "usage", None)
            prompt_tokens = getattr(usage, "prompt_tokens", 0) or 0
            completion_tokens = getattr(usage, "completion_tokens", 0) or 0
            total_tokens = getattr(usage, "total_tokens", 0) or (prompt_tokens + completion_tokens)
            model_used = used_model

            try:
                start = raw_reply.find("{")
                end = raw_reply.rfind("}") + 1
                parsed = json.loads(raw_reply[start:end])
                feedback_text = str(parsed.get("feedback") or raw_reply).strip()
                error_category = str(parsed.get("errorCategory") or "general_guidance").strip()
            except Exception:
                feedback_text = raw_reply
                error_category = "general_guidance"

            RESPONSE_CACHE[cache_key] = {
                "feedback": feedback_text,
                "errorCategory": error_category,
                "model": model_used,
            }
        else:
            # Zero-downtime fallback if quota finishes or offline
            feedback_text = build_rule_based_fallback(language, code, concept_tag, action_type)
            error_category = "offline_rule_guidance"
            prompt_tokens = 0
            completion_tokens = 0
            total_tokens = 0
            model_used = "rule-based-fallback"

    now_iso = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    conn.execute(
        """
        INSERT INTO interactions (session_id, language, problem_id, problem_title, action_type, hints_enabled, error_category, passed, prompt_tokens, completion_tokens, total_tokens, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
        """,
        (
            session_id,
            language,
            problem_id,
            problem_title,
            action_type,
            hints_enabled,
            error_category,
            prompt_tokens,
            completion_tokens,
            total_tokens,
            now_iso,
        ),
    )
    conn.execute(
        """
        INSERT INTO session_metrics (session_id, student_name, hints_on_seconds, hints_off_seconds, updated_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(session_id) DO UPDATE SET
            student_name = CASE WHEN excluded.student_name != '' THEN excluded.student_name ELSE session_metrics.student_name END,
            hints_on_seconds = MAX(session_metrics.hints_on_seconds, excluded.hints_on_seconds),
            hints_off_seconds = MAX(session_metrics.hints_off_seconds, excluded.hints_off_seconds),
            updated_at = excluded.updated_at
        """,
        (session_id, student_name, hints_on_seconds, hints_off_seconds, now_iso),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "feedback": feedback_text,
            "errorCategory": error_category,
            "model": model_used,
            "tokens": {
                "prompt": prompt_tokens,
                "completion": completion_tokens,
                "total": total_tokens,
            },
        }
    )




@app.route("/api/run-python", methods=["POST"])
def run_python_code():
    data = request.get_json(silent=True) or {}
    code = str(data.get("code") or "").strip()
    sample_input = str(data.get("sampleInput") or "")
    expected_output = str(data.get("expectedOutput") or "").strip()
    session_id = str(data.get("sessionId") or "anonymous")
    student_name = str(data.get("studentName") or "").strip()
    problem_id = str(data.get("problemId") or "")
    problem_title = str(data.get("problemTitle") or "")

    if not code:
        return jsonify({"output": "", "expected": expected_output, "error": "Code editor is empty.", "passed": False, "runtime": "Python 3 Runtime"}), 400

    actual_output = ""
    error_msg = ""

    with tempfile.TemporaryDirectory() as tmpdir:
        src_path = os.path.join(tmpdir, "solution.py")
        with open(src_path, "w", encoding="utf-8") as f:
            f.write(code)
        try:
            res = subprocess.run(
                [sys.executable, src_path],
                input=sample_input,
                capture_output=True,
                text=True,
                timeout=4,
            )
            actual_output = res.stdout.strip()
            if res.returncode != 0 or res.stderr:
                error_msg = (res.stderr or "Runtime error.").strip()
        except subprocess.TimeoutExpired:
            error_msg = "Time Limit Exceeded (4s — check for infinite loops)."

    clean_expected = expected_output.replace("\r\n", "\n").strip()
    clean_actual = actual_output.replace("\r\n", "\n").strip()
    passed = (not error_msg) and bool(clean_expected) and (clean_actual == clean_expected)

    now_iso = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    conn.execute(
        """
        INSERT INTO interactions (session_id, language, problem_id, problem_title, action_type, hints_enabled, error_category, passed, prompt_tokens, completion_tokens, total_tokens, created_at)
        VALUES (?, 'python', ?, ?, 'run', 0, ?, ?, 0, 0, 0, ?)
        """,
        (session_id, problem_id, problem_title, "none" if passed else "run_failed", 1 if passed else 0, now_iso),
    )
    conn.execute(
        """
        INSERT INTO session_metrics (session_id, student_name, hints_on_seconds, hints_off_seconds, updated_at)
        VALUES (?, ?, 0, 0, ?)
        ON CONFLICT(session_id) DO UPDATE SET
            student_name = CASE WHEN excluded.student_name != '' THEN excluded.student_name ELSE session_metrics.student_name END,
            updated_at = excluded.updated_at
        """,
        (session_id, student_name, now_iso),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "output": clean_actual or ("(No output printed)" if not error_msg else ""),
            "expected": clean_expected,
            "error": error_msg,
            "passed": passed,
            "runtime": "Python 3 Runtime (0 API Tokens)",
        }
    )

@app.route("/api/run-c", methods=["POST"])
def run_c_code():
    data = request.get_json(silent=True) or {}
    code = str(data.get("code") or "").strip()
    sample_input = str(data.get("sampleInput") or "")
    expected_output = str(data.get("expectedOutput") or "").strip()
    session_id = str(data.get("sessionId") or "anonymous")
    student_name = str(data.get("studentName") or "").strip()
    custom_key = str(data.get("customApiKey") or "").strip()
    problem_id = str(data.get("problemId") or "")
    problem_title = str(data.get("problemTitle") or "")

    if not code:
        return jsonify({"output": "", "expected": expected_output, "error": "Code editor is empty.", "passed": False, "runtime": "C Runner"}), 400

    actual_output = ""
    error_msg = ""
    runtime_label = "C Compiler (gcc)"

    if shutil.which("gcc"):
        with tempfile.TemporaryDirectory() as tmpdir:
            src_path = os.path.join(tmpdir, "solution.c")
            exe_name = "solution.exe" if os.name == "nt" else "solution"
            exe_path = os.path.join(tmpdir, exe_name)
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(code)

            comp = subprocess.run(["gcc", src_path, "-o", exe_path], capture_output=True, text=True, timeout=5)
            if comp.returncode != 0:
                error_msg = comp.stderr.strip() or "Compilation failed."
            else:
                try:
                    run_res = subprocess.run(
                        [exe_path],
                        input=sample_input,
                        capture_output=True,
                        text=True,
                        timeout=4,
                    )
                    actual_output = run_res.stdout.strip()
                    if run_res.returncode != 0 and run_res.stderr:
                        error_msg = run_res.stderr.strip()
                except subprocess.TimeoutExpired:
                    error_msg = "Time Limit Exceeded (possible infinite loop)."
    else:
        runtime_label = "C Execution Simulator"
        run_cache_key = hashlib.sha256(f"c_run|{code}|{sample_input}".encode("utf-8")).hexdigest()
        if run_cache_key in RESPONSE_CACHE:
            cached = RESPONSE_CACHE[run_cache_key]
            actual_output = cached["output"]
            error_msg = cached["error"]
        else:
            active_client = get_groq_client(custom_key)
            sim_prompt = (
                "You are a strict C11 compiler and runtime simulator. "
                "Given C source code and stdin input, return ONLY valid JSON: "
                '{"output": "<exact stdout>", "error": "<compiler/runtime error if code fails or has missing & in scanf, else empty string>"}. '
                "Do NOT fix bugs; simulate exact C behavior."
            )
            completion, _, err_detail = call_llm_with_fallback(
                active_client,
                [
                    {"role": "system", "content": sim_prompt},
                    {"role": "user", "content": f"C Code:\n{code}\n\nStdin Input:\n{sample_input}"},
                ],
                max_tokens=260,
                temperature=0,
            )
            if completion:
                raw = (completion.choices[0].message.content or "").strip()
                try:
                    start = raw.find("{")
                    end = raw.rfind("}") + 1
                    parsed = json.loads(raw[start:end])
                    actual_output = str(parsed.get("output", "")).strip()
                    error_msg = str(parsed.get("error", "")).strip()
                except Exception:
                    actual_output = raw
                RESPONSE_CACHE[run_cache_key] = {"output": actual_output, "error": error_msg}
            else:
                error_msg = "C runner is temporarily busy. Please try again in a moment."

    clean_expected = expected_output.replace("\r\n", "\n").strip()
    clean_actual = actual_output.replace("\r\n", "\n").strip()
    passed = (not error_msg) and bool(clean_expected) and (clean_actual == clean_expected)

    now_iso = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    conn.execute(
        """
        INSERT INTO interactions (session_id, language, problem_id, problem_title, action_type, hints_enabled, error_category, passed, prompt_tokens, completion_tokens, total_tokens, created_at)
        VALUES (?, 'c', ?, ?, 'run', 0, ?, ?, 0, 0, 0, ?)
        """,
        (session_id, problem_id, problem_title, "none" if passed else "run_failed", 1 if passed else 0, now_iso),
    )
    conn.execute(
        """
        INSERT INTO session_metrics (session_id, student_name, hints_on_seconds, hints_off_seconds, updated_at)
        VALUES (?, ?, 0, 0, ?)
        ON CONFLICT(session_id) DO UPDATE SET
            student_name = CASE WHEN excluded.student_name != '' THEN excluded.student_name ELSE session_metrics.student_name END,
            updated_at = excluded.updated_at
        """,
        (session_id, student_name, now_iso),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "output": clean_actual or ("(No output printed)" if not error_msg else ""),
            "expected": clean_expected,
            "error": error_msg,
            "passed": passed,
            "runtime": runtime_label,
        }
    )


@app.route("/api/log-run", methods=["POST"])
def log_browser_run():
    data = request.get_json(silent=True) or {}
    session_id = str(data.get("sessionId") or "anonymous")
    student_name = str(data.get("studentName") or "").strip()
    language = str(data.get("language") or "python").lower()
    problem_id = str(data.get("problemId") or "")
    problem_title = str(data.get("problemTitle") or "")
    passed = 1 if data.get("passed") else 0
    now_iso = datetime.now(timezone.utc).isoformat()

    conn = get_db()
    conn.execute(
        """
        INSERT INTO interactions (session_id, language, problem_id, problem_title, action_type, hints_enabled, error_category, passed, prompt_tokens, completion_tokens, total_tokens, created_at)
        VALUES (?, ?, ?, ?, 'run', 0, ?, ?, 0, 0, 0, ?)
        """,
        (session_id, language, problem_id, problem_title, "none" if passed else "run_failed", passed, now_iso),
    )
    conn.execute(
        """
        INSERT INTO session_metrics (session_id, student_name, hints_on_seconds, hints_off_seconds, updated_at)
        VALUES (?, ?, 0, 0, ?)
        ON CONFLICT(session_id) DO UPDATE SET
            student_name = CASE WHEN excluded.student_name != '' THEN excluded.student_name ELSE session_metrics.student_name END,
            updated_at = excluded.updated_at
        """,
        (session_id, student_name, now_iso),
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "logged"})


@app.route("/api/feedback", methods=["POST"])
def learning_feedback():
    data = request.get_json(silent=True) or {}
    session_id = str(data.get("sessionId") or "anonymous")
    custom_key = str(data.get("customApiKey") or "").strip()
    hints_on_seconds = int(data.get("hintsOnSeconds") or 0)
    hints_off_seconds = int(data.get("hintsOffSeconds") or 0)

    conn = get_db()
    rows = conn.execute(
        "SELECT language, problem_title, action_type, error_category, passed, total_tokens, created_at FROM interactions WHERE session_id = ? ORDER BY id DESC LIMIT 40",
        (session_id,),
    ).fetchall()
    conn.close()

    total_hints = sum(1 for r in rows if r["action_type"] == "hint")
    total_checks = sum(1 for r in rows if r["action_type"] == "check")
    total_runs = sum(1 for r in rows if r["action_type"] == "run")
    passed_runs = sum(1 for r in rows if r["action_type"] == "run" and r["passed"] == 1)
    total_tokens = sum(r["total_tokens"] for r in rows)

    error_counts = {}
    for r in rows:
        cat = r["error_category"]
        if cat and cat not in ("none", "general_guidance", "offline_rule_guidance"):
            error_counts[cat] = error_counts.get(cat, 0) + 1

    metrics_summary = {
        "hintsOnSeconds": hints_on_seconds,
        "hintsOffSeconds": hints_off_seconds,
        "totalHintsRequested": total_hints,
        "totalCodeChecks": total_checks,
        "totalCodeRuns": total_runs,
        "passedRuns": passed_runs,
        "totalTokensUsed": total_tokens,
        "repeatedErrorCategories": error_counts,
    }

    active_client = get_groq_client(custom_key)
    prompt = (
        "Analyze this first-year programming student's practice telemetry and write a concise, encouraging 3-part study report "
        "(1. Strengths & Independence, 2. Repeated Mistakes to Fix, 3. Next Practice Focus) in under 140 words:\n"
        f"{json.dumps(metrics_summary)}"
    )
    completion, used_model, _ = call_llm_with_fallback(
        active_client,
        [{"role": "user", "content": prompt}],
        max_tokens=280,
        temperature=0.4,
    )

    if completion:
        report = (completion.choices[0].message.content or "").strip()
    else:
        top_err = max(error_counts, key=error_counts.get) if error_counts else "none"
        report = (
            f"1. Strengths & Independence: You spent {hints_off_seconds}s coding independently with Hints OFF and passed {passed_runs}/{total_runs} test runs.\n"
            f"2. Repeated Mistakes to Fix: Most frequent pattern noted is '{top_err}'. Double-check syntax and edge cases before running.\n"
            "3. Next Practice Focus: Try solving the next problem with Hints OFF first, then verify output against sample cases."
        )

    return jsonify({"report": report, "metrics": metrics_summary, "model": used_model or "offline-summary"})


@app.route("/api/history/<student_id>", methods=["GET"])
def get_student_history(student_id):
    conn = get_db()
    sess = conn.execute(
        "SELECT student_name, hints_on_seconds, hints_off_seconds, updated_at FROM session_metrics WHERE session_id = ?",
        (student_id,),
    ).fetchone()
    rows = conn.execute(
        "SELECT id, language, problem_id, problem_title, action_type, error_category, passed, total_tokens, created_at FROM interactions WHERE session_id = ? ORDER BY id DESC LIMIT 100",
        (student_id,),
    ).fetchall()
    conn.close()

    solved_map = {}
    error_counts = {}
    for r in rows:
        if r["action_type"] == "run" and r["passed"] == 1:
            key = f"{r['language']}:{r['problem_id']}"
            if key not in solved_map:
                solved_map[key] = {
                    "language": r["language"],
                    "problemId": r["problem_id"],
                    "problemTitle": r["problem_title"],
                    "solvedAt": r["created_at"],
                }
        cat = r["error_category"]
        if cat and cat not in ("none", "general_guidance", "offline_rule_guidance", "run_failed"):
            error_counts[cat] = error_counts.get(cat, 0) + 1

    return jsonify(
        {
            "studentId": student_id,
            "studentName": sess["student_name"] if sess else "",
            "hintsOnSeconds": sess["hints_on_seconds"] if sess else 0,
            "hintsOffSeconds": sess["hints_off_seconds"] if sess else 0,
            "solvedProblems": list(solved_map.values()),
            "repeatedErrors": error_counts,
            "recentActivity": [dict(r) for r in rows[:25]],
        }
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)