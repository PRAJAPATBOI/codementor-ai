import hashlib
import json
import os
import random
import re
import secrets
import smtplib
import sqlite3
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
except ImportError:
    psycopg2 = None
    RealDictCursor = None

load_dotenv()

app = Flask(__name__)
CORS(app)

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
DEFAULT_GROQ_KEY = os.getenv("GROQ_API_KEY", "").strip()
MODEL_CHAIN = [
    os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip(),
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
]

SMTP_EMAIL = os.getenv("SMTP_EMAIL", "").strip()
SMTP_APP_PASSWORD = os.getenv("SMTP_APP_PASSWORD", "").strip()
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

DB_PATH = os.path.join(os.path.dirname(__file__), "codementor.db")

RESPONSE_CACHE = {}
MAX_CACHE_ENTRIES = 250


class DBConnectionWrapper:
    """Unified wrapper supporting both PostgreSQL (cloud) and SQLite (local)."""

    def __init__(self, conn, is_postgres=False):
        self.conn = conn
        self.is_postgres = is_postgres

    def _adapt_sql(self, query):
        if not self.is_postgres:
            return query
        # Convert SQLite '?' placeholders to PostgreSQL '%s'
        return query.replace("?", "%s")

    def execute(self, query, params=()):
        adapted = self._adapt_sql(query)
        if self.is_postgres:
            cur = self.conn.cursor(cursor_factory=RealDictCursor)
            cur.execute(adapted, params)
            return cur
        return self.conn.execute(adapted, params)

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()


def get_db():
    if DATABASE_URL and psycopg2 is not None:
        pg_url = DATABASE_URL
        if pg_url.startswith("postgres://"):
            pg_url = pg_url.replace("postgres://", "postgresql://", 1)
        conn = psycopg2.connect(pg_url, sslmode="require")
        return DBConnectionWrapper(conn, is_postgres=True)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return DBConnectionWrapper(conn, is_postgres=False)


def init_db():
    db = get_db()
    if db.is_postgres:
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                email TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                last_login_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS otp_codes (
                email TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL DEFAULT '',
                otp_hash TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                attempts INTEGER DEFAULT 0
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS interactions (
                id SERIAL PRIMARY KEY,
                session_id TEXT NOT NULL,
                language TEXT NOT NULL,
                problem_id TEXT NOT NULL,
                problem_title TEXT NOT NULL,
                action_type TEXT NOT NULL,
                hints_enabled INTEGER NOT NULL,
                error_category TEXT,
                passed INTEGER DEFAULT 0,
                prompt_tokens INTEGER DEFAULT 0,
                completion_tokens INTEGER DEFAULT 0,
                total_tokens INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS session_metrics (
                session_id TEXT PRIMARY KEY,
                student_name TEXT DEFAULT '',
                hints_on_seconds INTEGER DEFAULT 0,
                hints_off_seconds INTEGER DEFAULT 0,
                updated_at TEXT NOT NULL
            )
            """
        )
    else:
        db.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                email TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                last_login_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS otp_codes (
                email TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL DEFAULT '',
                otp_hash TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                attempts INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS interactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                language TEXT NOT NULL,
                problem_id TEXT NOT NULL,
                problem_title TEXT NOT NULL,
                action_type TEXT NOT NULL,
                hints_enabled INTEGER NOT NULL,
                error_category TEXT,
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

    db.commit()
    db.close()


init_db()


def is_valid_email(email):
    return bool(re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email))


def hash_otp(email, otp):
    return hashlib.sha256(f"{email.lower()}:{otp}".encode("utf-8")).hexdigest()


def send_otp_email(recipient_email: str, otp_code: str) -> bool:
    brevo_key = os.getenv("BREVO_API_KEY", "").strip()
    sender_email = os.getenv("SMTP_EMAIL", "prajapatramesh520@gmail.com").strip()

    if brevo_key:
        payload = json.dumps({
            "sender": {"name": "CodeMentor AI", "email": sender_email},
            "to": [{"email": recipient_email}],
            "subject": "Your CodeMentor AI Verification Code",
            "textContent": (
                f"Your CodeMentor AI verification code is: {otp_code}\n\n"
                "This code expires in 10 minutes."
            ),
        }).encode("utf-8")

        req = urllib.request.Request(
            "https://api.brevo.com/v3/smtp/email",
            data=payload,
            headers={
                "accept": "application/json",
                "api-key": brevo_key,
                "content-type": "application/json",
                "User-Agent": "Mozilla/5.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                if resp.status not in (200, 201, 202):
                    raise RuntimeError("Brevo email API failed.")
            return True
        except urllib.error.HTTPError as exc:
            error_body = exc.read().decode("utf-8", errors="ignore")
            print(f"Brevo API error {exc.code}: {error_body}", flush=True)
            raise RuntimeError(f"Email API error ({exc.code}): {error_body}")

    # Local fallback using Gmail SMTP
    smtp_password = os.getenv("SMTP_APP_PASSWORD", "").strip()
    if not sender_email or not smtp_password:
        return False

    msg = EmailMessage()
    msg["Subject"] = "Your CodeMentor AI Verification Code"
    msg["From"] = f"CodeMentor AI <{sender_email}>"
    msg["To"] = recipient_email
    msg.set_content(
        f"Your CodeMentor AI verification code is: {otp_code}\n\n"
        "This code expires in 10 minutes."
    )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=15) as server:
        server.login(sender_email, smtp_password)
        server.send_message(msg)
    return True


def get_active_key(custom_key):
    cleaned = (custom_key or "").strip()
    return cleaned if cleaned.startswith("gsk_") else DEFAULT_GROQ_KEY


def call_groq_with_fallback(messages, api_key, max_tokens=420, temperature=0.35):
    if not api_key:
        return None, {"prompt": 0, "completion": 0, "total": 0}, "no_key"

    last_error = "unknown"
    for model_name in dict.fromkeys(MODEL_CHAIN):
        payload = json.dumps(
            {
                "model": model_name,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": max_tokens,
            }
        ).encode("utf-8")

        req = urllib.request.Request(
            GROQ_API_URL,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
                "User-Agent": "CodeMentorAI/2.0",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=22) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                text = data["choices"][0]["message"]["content"].strip()
                usage = data.get("usage", {})
                tokens = {
                    "prompt": int(usage.get("prompt_tokens", 0)),
                    "completion": int(usage.get("completion_tokens", 0)),
                    "total": int(usage.get("total_tokens", 0)),
                }
                return text, tokens, model_name
        except urllib.error.HTTPError as e:
            last_error = f"http_{e.code}"
            continue
        except Exception as e:
            last_error = str(e)
            continue

    return None, {"prompt": 0, "completion": 0, "total": 0}, last_error


def build_offline_hint(language, code, action_type):
    stripped = (code or "").strip()
    if not stripped:
        return (
            "Your editor is empty. Start by reading the required input and printing a simple test value first.",
            "empty_submission",
        )
    if language == "c":
        if "scanf" in stripped and "&" not in stripped:
            return (
                "Check how scanf() stores values in memory—variables usually require the address-of (&) operator.",
                "pointer_address_error",
            )
        if stripped.count("{") != stripped.count("}"):
            return (
                "Count your opening '{' and closing '}' braces carefully to ensure every block closes properly.",
                "syntax_brace_mismatch",
            )
    else:
        if "input(" in stripped and "int(" not in stripped and "float(" not in stripped:
            return (
                "Remember that input() always returns text (str). Consider whether your logic needs numeric conversion.",
                "type_conversion_error",
            )
        if ":" not in stripped and ("if " in stripped or "for " in stripped or "while " in stripped):
            return (
                "In Python, conditional and loop headers must end with a colon ':' followed by an indented block.",
                "syntax_colon_missing",
            )

    if action_type == "hint":
        return (
            "Break the problem into 3 steps: (1) read input cleanly, (2) apply the core condition or loop, (3) match the exact output format.",
            "logic_breakdown",
        )
    return (
        "Run your code using the Run Code button to compare your actual output against the expected output line by line.",
        "general_check",
    )


def classify_error_category(feedback_text, code, language):
    lower = (feedback_text or "").lower()
    if "semicolon" in lower or "syntax" in lower or "indent" in lower or "colon" in lower:
        return "syntax_error"
    if "type" in lower or "int(" in lower or "scanf" in lower or "format specifier" in lower:
        return "input_type_error"
    if "loop" in lower or "infinite" in lower or "boundary" in lower or "off-by-one" in lower:
        return "loop_boundary_error"
    if "condition" in lower or "logic" in lower or "modulo" in lower or "%" in lower:
        return "logic_error"
    if "output" in lower or "print" in lower or "spacing" in lower:
        return "output_format_error"
    if not (code or "").strip():
        return "empty_submission"
    return "none"


# ========================
# HEALTH & AUTH ENDPOINTS
# ========================


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify(
        {
            "status": "ok",
            "database": "postgresql" if (DATABASE_URL and psycopg2 is not None) else "sqlite",
            "hasDefaultKey": bool(DEFAULT_GROQ_KEY),
            "smtpConfigured": bool(SMTP_EMAIL and SMTP_APP_PASSWORD),
            "model": MODEL_CHAIN[0],
        }
    )


@app.route("/api/auth/register-otp", methods=["POST"])
def register_request_otp():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")

    if not is_valid_email(email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long."}), 400

    conn = get_db()
    existing = conn.execute(
        "SELECT email, password_hash FROM users WHERE email = ?", (email,)
    ).fetchone()
    if existing and existing["password_hash"]:
        conn.close()
        return (
            jsonify(
                {
                    "error": "This email is already registered. Please switch to Sign In."
                }
            ),
            409,
        )

    otp_code = f"{random.SystemRandom().randint(100000, 999999)}"
    otp_digest = hash_otp(email, otp_code)
    pwd_digest = generate_password_hash(password)
    expires_at = (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()

    conn.execute(
        """
        INSERT INTO otp_codes (email, password_hash, otp_hash, expires_at, attempts)
        VALUES (?, ?, ?, ?, 0)
        ON CONFLICT(email) DO UPDATE SET
            password_hash = excluded.password_hash,
            otp_hash = excluded.otp_hash,
            expires_at = excluded.expires_at,
            attempts = 0
        """,
        (email, pwd_digest, otp_digest, expires_at),
    )
    conn.commit()
    conn.close()

    emailed = send_otp_email(email, otp_code)
    if not emailed:
        return (
            jsonify(
                {
                    "error": "Could not send OTP email. Check SMTP_EMAIL and SMTP_APP_PASSWORD in backend/.env."
                }
            ),
            500,
        )

    return jsonify(
        {
            "ok": True,
            "email": email,
            "message": f"A 6-digit verification OTP has been sent to {email}. Check your inbox (and spam folder).",
        }
    )


@app.route("/api/auth/verify-otp", methods=["POST"])
def verify_otp():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email") or "").strip().lower()
    otp_input = re.sub(r"\D", "", str(data.get("otp") or ""))

    if not is_valid_email(email) or len(otp_input) != 6:
        return jsonify({"error": "Enter your email and the 6-digit OTP."}), 400

    conn = get_db()
    row = conn.execute(
        "SELECT password_hash, otp_hash, expires_at, attempts FROM otp_codes WHERE email = ?",
        (email,),
    ).fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "No active OTP found. Please request a new OTP."}), 400

    if row["attempts"] >= 5:
        conn.execute("DELETE FROM otp_codes WHERE email = ?", (email,))
        conn.commit()
        conn.close()
        return jsonify({"error": "Too many wrong attempts. Please register again."}), 429

    expires_dt = datetime.fromisoformat(row["expires_at"])
    if datetime.now(timezone.utc) > expires_dt:
        conn.execute("DELETE FROM otp_codes WHERE email = ?", (email,))
        conn.commit()
        conn.close()
        return jsonify({"error": "This OTP has expired. Please request a fresh OTP."}), 400

    if not secrets.compare_digest(row["otp_hash"], hash_otp(email, otp_input)):
        conn.execute(
            "UPDATE otp_codes SET attempts = attempts + 1 WHERE email = ?",
            (email,),
        )
        conn.commit()
        conn.close()
        return jsonify({"error": "Incorrect OTP. Please check your email and try again."}), 401

    now_iso = datetime.now(timezone.utc).isoformat()
    conn.execute(
        """
        INSERT INTO users (email, password_hash, created_at, last_login_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET
            password_hash = excluded.password_hash,
            last_login_at = excluded.last_login_at
        """,
        (email, row["password_hash"], now_iso, now_iso),
    )
    conn.execute("DELETE FROM otp_codes WHERE email = ?", (email,))
    conn.commit()
    conn.close()

    return jsonify(
        {
            "ok": True,
            "user": {
                "email": email,
                "sessionId": email,
                "loggedInAt": now_iso,
            },
        }
    )


@app.route("/api/auth/login", methods=["POST"])
def login_user():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")

    if not is_valid_email(email) or not password:
        return jsonify({"error": "Please enter both your email and password."}), 400

    conn = get_db()
    user = conn.execute(
        "SELECT email, password_hash FROM users WHERE email = ?", (email,)
    ).fetchone()

    if not user or not user["password_hash"]:
        conn.close()
        return (
            jsonify(
                {
                    "error": "Account not found in our database. Kindly register first."
                }
            ),
            404,
        )

    if not check_password_hash(user["password_hash"], password):
        conn.close()
        return jsonify({"error": "Incorrect password. Please try again."}), 401

    now_iso = datetime.now(timezone.utc).isoformat()
    conn.execute(
        "UPDATE users SET last_login_at = ? WHERE email = ?",
        (now_iso, email),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "ok": True,
            "user": {
                "email": email,
                "sessionId": email,
                "loggedInAt": now_iso,
            },
        }
    )


# ========================
# CODE EXECUTION ENDPOINTS
# ========================


@app.route("/api/run-python", methods=["POST"])
def run_python_code():
    data = request.get_json(silent=True) or {}
    code = str(data.get("code") or "").strip()
    sample_input = str(data.get("sampleInput") or "")
    expected_output = str(data.get("expectedOutput") or "").strip()
    session_id = str(data.get("sessionId") or "anonymous").strip().lower()
    problem_id = str(data.get("problemId") or "")
    problem_title = str(data.get("problemTitle") or "")

    if not code:
        return (
            jsonify(
                {
                    "output": "",
                    "expected": expected_output,
                    "error": "Code editor is empty.",
                    "passed": False,
                    "runtime": "Python 3 Runtime",
                }
            ),
            400,
        )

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
        (
            session_id,
            problem_id,
            problem_title,
            "none" if passed else "run_failed",
            1 if passed else 0,
            now_iso,
        ),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "output": clean_actual or ("(No output printed)" if not error_msg else ""),
            "expected": clean_expected,
            "error": error_msg,
            "passed": passed,
            "runtime": "Python 3 Runtime",
        }
    )


@app.route("/api/run-c", methods=["POST"])
def run_c_code():
    data = request.get_json(silent=True) or {}
    code = str(data.get("code") or "").strip()
    sample_input = str(data.get("sampleInput") or "")
    expected_output = str(data.get("expectedOutput") or "").strip()
    session_id = str(data.get("sessionId") or "anonymous").strip().lower()
    problem_id = str(data.get("problemId") or "")
    problem_title = str(data.get("problemTitle") or "")
    custom_key = data.get("customApiKey", "")

    if not code:
        return (
            jsonify(
                {
                    "output": "",
                    "expected": expected_output,
                    "error": "Code editor is empty.",
                    "passed": False,
                    "runtime": "Empty Editor",
                }
            ),
            400,
        )

    actual_output = ""
    error_msg = ""
    runtime_used = "GCC Compiler"

    with tempfile.TemporaryDirectory() as tmpdir:
        src_path = os.path.join(tmpdir, "solution.c")
        exe_path = os.path.join(tmpdir, "solution.exe" if os.name == "nt" else "solution")
        with open(src_path, "w", encoding="utf-8") as f:
            f.write(code)

        try:
            compile_res = subprocess.run(
                ["gcc", src_path, "-o", exe_path],
                capture_output=True,
                text=True,
                timeout=6,
            )
            if compile_res.returncode != 0:
                error_msg = compile_res.stderr.strip() or "C compilation error."
            else:
                run_res = subprocess.run(
                    [exe_path],
                    input=sample_input,
                    capture_output=True,
                    text=True,
                    timeout=4,
                )
                actual_output = run_res.stdout.strip()
                if run_res.returncode != 0:
                    error_msg = run_res.stderr.strip() or f"Exited with status {run_res.returncode}"
        except FileNotFoundError:
            runtime_used = "C Execution Engine"
            cache_key = hashlib.sha256(
                f"run-c:{code}:{sample_input}".encode("utf-8")
            ).hexdigest()
            if cache_key in RESPONSE_CACHE:
                cached = RESPONSE_CACHE[cache_key]
                actual_output = cached["output"]
                error_msg = cached["error"]
            else:
                active_key = get_active_key(custom_key)
                sim_messages = [
                    {
                        "role": "system",
                        "content": (
                            "You are a strict ANSI C compiler and runtime simulator. "
                            "Given C source code and stdin input, return ONLY valid JSON with keys: "
                            '{"stdout": "<exact stdout>", "error": "<compiler/runtime error or empty string>"}. '
                            "Do not include markdown fences or explanations."
                        ),
                    },
                    {
                        "role": "user",
                        "content": f"C Code:\n{code}\n\nStdin Input:\n{sample_input}",
                    },
                ]
                raw, _, _ = call_groq_with_fallback(
                    sim_messages, active_key, max_tokens=260, temperature=0.0
                )
                if raw:
                    cleaned_raw = re.sub(r"^```(?:json)?|```$", "", raw.strip()).strip()
                    try:
                        parsed = json.loads(cleaned_raw)
                        actual_output = str(parsed.get("stdout", "")).strip()
                        error_msg = str(parsed.get("error", "")).strip()
                        if len(RESPONSE_CACHE) >= MAX_CACHE_ENTRIES:
                            RESPONSE_CACHE.clear()
                        RESPONSE_CACHE[cache_key] = {
                            "output": actual_output,
                            "error": error_msg,
                        }
                    except json.JSONDecodeError:
                        actual_output = cleaned_raw
                else:
                    error_msg = "GCC compiler not found locally and AI simulator is offline."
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
        VALUES (?, 'c', ?, ?, 'run', 0, ?, ?, 0, 0, 0, ?)
        """,
        (
            session_id,
            problem_id,
            problem_title,
            "none" if passed else "run_failed",
            1 if passed else 0,
            now_iso,
        ),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "output": clean_actual or ("(No output printed)" if not error_msg else ""),
            "expected": clean_expected,
            "error": error_msg,
            "passed": passed,
            "runtime": runtime_used,
        }
    )


# ========================
# AI MENTOR & TELEMETRY
# ========================


@app.route("/api/mentor", methods=["POST"])
def mentor():
    data = request.get_json(silent=True) or {}
    session_id = str(data.get("sessionId") or "anonymous").strip().lower()
    language = str(data.get("language") or "python").lower()
    problem_id = str(data.get("problemId") or data.get("questionId") or "")
    problem_title = str(data.get("problemTitle") or data.get("questionTitle") or "")
    problem_description = str(
        data.get("problemDescription") or data.get("questionDescription") or ""
    )
    concept_tag = str(data.get("conceptTag") or "")
    code = str(data.get("code") or "")
    action_type = str(data.get("actionType") or "hint")
    hints_enabled = bool(data.get("hintsEnabled", True))
    hints_on_seconds = int(data.get("hintsOnSeconds", data.get("secondsWithHintsOn", 0)))
    hints_off_seconds = int(data.get("hintsOffSeconds", data.get("secondsWithHintsOff", 0)))
    custom_key = data.get("customApiKey", "")

    if action_type == "hint" and not hints_enabled:
        return jsonify(
            {
                "feedback": "Hints are currently turned OFF. Enable Hints above if you want concept guidance.",
                "mentorMessage": "Hints are currently turned OFF. Enable Hints above if you want concept guidance.",
                "errorCategory": "none",
                "tokens": {"prompt": 0, "completion": 0, "total": 0},
            }
        )

    cache_digest = hashlib.sha256(
        f"{language}:{problem_id}:{action_type}:{code.strip()}".encode("utf-8")
    ).hexdigest()

    if cache_digest in RESPONSE_CACHE:
        cached_item = RESPONSE_CACHE[cache_digest]
        feedback_text = cached_item["feedback"]
        error_category = cached_item["errorCategory"]
        tokens = {"prompt": 0, "completion": 0, "total": 0}
    else:
        active_key = get_active_key(custom_key)
        system_prompt = (
            "You are CodeMentor AI, an educational programming mentor for first-year B.Tech students learning C and Python. "
            "STRICT PEDAGOGICAL RULE: NEVER write the complete solution code or provide copy-pasteable code blocks. "
            "Give concise, encouraging, indirect guidance (2-4 sentences) pointing out the concept, edge case, or line logic to inspect."
        )
        user_prompt = (
            f"Language: {language.upper()}\n"
            f"Problem: {problem_title} (Concept: {concept_tag})\n"
            f"Description: {problem_description}\n"
            f"Student Action: {'Give an indirect conceptual hint' if action_type == 'hint' else 'Check syntax and logic without giving the answer'}\n"
            f"Student Code:\n{code}"
        )

        reply, tokens, _ = call_groq_with_fallback(
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            active_key,
            max_tokens=260,
            temperature=0.35,
        )

        if reply:
            feedback_text = reply
            error_category = classify_error_category(reply, code, language)
            if len(RESPONSE_CACHE) >= MAX_CACHE_ENTRIES:
                RESPONSE_CACHE.clear()
            RESPONSE_CACHE[cache_digest] = {
                "feedback": feedback_text,
                "errorCategory": error_category,
            }
        else:
            feedback_text, error_category = build_offline_hint(language, code, action_type)
            tokens = {"prompt": 0, "completion": 0, "total": 0}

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
            1 if hints_enabled else 0,
            error_category,
            tokens["prompt"],
            tokens["completion"],
            tokens["total"],
            now_iso,
        ),
    )
    conn.execute(
        """
        INSERT INTO session_metrics (session_id, hints_on_seconds, hints_off_seconds, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(session_id) DO UPDATE SET
            hints_on_seconds = GREATEST(session_metrics.hints_on_seconds, excluded.hints_on_seconds)
            , hints_off_seconds = GREATEST(session_metrics.hints_off_seconds, excluded.hints_off_seconds)
            , updated_at = excluded.updated_at
        """
        if conn.is_postgres
        else """
        INSERT INTO session_metrics (session_id, hints_on_seconds, hints_off_seconds, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(session_id) DO UPDATE SET
            hints_on_seconds = MAX(session_metrics.hints_on_seconds, excluded.hints_on_seconds),
            hints_off_seconds = MAX(session_metrics.hints_off_seconds, excluded.hints_off_seconds),
            updated_at = excluded.updated_at
        """,
        (session_id, hints_on_seconds, hints_off_seconds, now_iso),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "feedback": feedback_text,
            "mentorMessage": feedback_text,
            "errorCategory": error_category,
            "tokens": tokens,
            "usage": {"totalTokens": tokens["total"]},
        }
    )


@app.route("/api/feedback", methods=["POST"])
def learning_feedback():
    data = request.get_json(silent=True) or {}
    session_id = str(data.get("sessionId") or "anonymous").strip().lower()
    hints_on = int(data.get("hintsOnSeconds", data.get("secondsWithHintsOn", 0)))
    hints_off = int(data.get("hintsOffSeconds", data.get("secondsWithHintsOff", 0)))
    custom_key = data.get("customApiKey", "")

    conn = get_db()
    rows = conn.execute(
        "SELECT language, problem_title, action_type, error_category, passed, total_tokens FROM interactions WHERE session_id = ? ORDER BY id DESC LIMIT 60",
        (session_id,),
    ).fetchall()
    conn.close()

    total_hints = sum(1 for r in rows if r["action_type"] == "hint")
    total_checks = sum(1 for r in rows if r["action_type"] == "check")
    total_passed = sum(1 for r in rows if r["passed"] == 1)
    total_tokens = sum(int(r["total_tokens"] or 0) for r in rows)

    err_counts = {}
    for r in rows:
        cat = r["error_category"]
        if cat and cat not in ("none", "run_failed", "general_check"):
            err_counts[cat] = err_counts.get(cat, 0) + 1

    active_key = get_active_key(custom_key)
    summary_prompt = (
        f"Student Email: {session_id}\n"
        f"Time with Hints ON: {hints_on}s | Time with Hints OFF: {hints_off}s\n"
        f"Hints Requested: {total_hints} | Logic Checks: {total_checks} | Passed Runs: {total_passed}\n"
        f"Error Categories: {json.dumps(err_counts)}\n"
        "Write a concise, supportive 3-bullet personalized learning feedback report for this first-year programming student."
    )

    report_text, tokens, _ = call_groq_with_fallback(
        [
            {
                "role": "system",
                "content": "You are an encouraging computer science teaching assistant writing a concise progress summary.",
            },
            {"role": "user", "content": summary_prompt},
        ],
        active_key,
        max_tokens=260,
        temperature=0.4,
    )

    if not report_text:
        report_text = (
            f"• Practice Balance: You spent {hints_on}s with Hints ON and {hints_off}s solving independently.\n"
            f"• Problem Progress: {total_passed} test case runs passed across {len(rows)} recorded actions.\n"
            "• Next Focus: Try solving your next problem with Hints OFF first, then verify edge cases with Run Code."
        )

    return jsonify(
        {
            "report": report_text,
            "metrics": {
                "totalTokensUsed": total_tokens + tokens["total"],
            },
        }
    )


@app.route("/api/history/<path:student_id>", methods=["GET"])
def get_history(student_id):
    clean_id = student_id.strip().lower()
    conn = get_db()
    rows = conn.execute(
        """
        SELECT id, language, problem_id, problem_title, action_type, error_category, passed, created_at
        FROM interactions
        WHERE session_id = ?
        ORDER BY id DESC
        LIMIT 100
        """,
        (clean_id,),
    ).fetchall()

    metrics_row = conn.execute(
        "SELECT hints_on_seconds, hints_off_seconds FROM session_metrics WHERE session_id = ?",
        (clean_id,),
    ).fetchone()
    conn.close()

    solved_map = {}
    repeated_errors = {}
    for r in rows:
        if r["passed"] == 1 and r["problem_id"]:
            key = f"{r['language']}:{r['problem_id']}"
            if key not in solved_map:
                solved_map[key] = {
                    "language": r["language"],
                    "problemId": r["problem_id"],
                    "problemTitle": r["problem_title"],
                }
        cat = r["error_category"]
        if cat and cat not in ("none", "run_failed", "general_check"):
            repeated_errors[cat] = repeated_errors.get(cat, 0) + 1

    return jsonify(
        {
            "solvedProblems": list(solved_map.values()),
            "repeatedErrors": repeated_errors,
            "recentActivity": [dict(r) for r in rows[:50]],
            "hintsOnSeconds": metrics_row["hints_on_seconds"] if metrics_row else 0,
            "hintsOffSeconds": metrics_row["hints_off_seconds"] if metrics_row else 0,
        }
    )


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)