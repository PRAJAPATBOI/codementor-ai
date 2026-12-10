let pyodideInstance = null;
let pyodideLoadingPromise = null;

const STUDENT_ID_KEY = "codementor_student_id";
const STUDENT_NAME_KEY = "codementor_student_name";
const CUSTOM_GROQ_KEY = "codementor_custom_groq_key";
const LOCAL_HISTORY_KEY = "codementor_history_v1";

// 1. Permanent Student Identity across browser reloads (6+ months)
export function getStudentProfile() {
  let id = localStorage.getItem(STUDENT_ID_KEY);
  if (!id) {
    id = `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    localStorage.setItem(STUDENT_ID_KEY, id);
  }
  const name = localStorage.getItem(STUDENT_NAME_KEY) || "";
  const customApiKey = localStorage.getItem(CUSTOM_GROQ_KEY) || "";
  return { id, name, customApiKey };
}

export function saveStudentProfile({ name, customApiKey }) {
  if (typeof name === "string") {
    localStorage.setItem(STUDENT_NAME_KEY, name.trim());
  }
  if (typeof customApiKey === "string") {
    const cleanKey = customApiKey.trim();
    if (cleanKey) {
      localStorage.setItem(CUSTOM_GROQ_KEY, cleanKey);
    } else {
      localStorage.removeItem(CUSTOM_GROQ_KEY);
    }
  }
}

// 2. Local backup history mirror (works alongside backend DB)
export function recordLocalAttempt(entry) {
  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || "[]");
    const updated = [
      {
        ...entry,
        timestamp: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, 200);
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalHistory() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

// 3. Zero-Token Browser Python Runtime (Pyodide WebAssembly)
async function loadPyodideRuntime() {
  if (pyodideInstance) return pyodideInstance;
  if (pyodideLoadingPromise) return pyodideLoadingPromise;

  pyodideLoadingPromise = new Promise((resolve, reject) => {
    const init = async () => {
      try {
        // eslint-disable-next-line no-undef
        const py = await window.loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
        });
        pyodideInstance = py;
        resolve(py);
      } catch (err) {
        pyodideLoadingPromise = null;
        reject(err);
      }
    };

    if (window.loadPyodide) {
      init();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
    script.async = true;
    script.onload = init;
    script.onerror = () => {
      pyodideLoadingPromise = null;
      reject(new Error("Could not load browser Python runtime. Please check your internet connection."));
    };
    document.body.appendChild(script);
  });

  return pyodideLoadingPromise;
}

function normalizeOutput(text) {
  return String(text ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export async function runPythonInBrowser(code, sampleInput = "", expectedOutput = "") {
  const py = await loadPyodideRuntime();

  py.globals.set("USER_CODE", code);
  py.globals.set("USER_STDIN", String(sampleInput ?? ""));

  const runnerScript = `
import sys, io, traceback

_stdin_lines = USER_STDIN.splitlines()
_stdin_idx = 0

def _custom_input(prompt=""):
    global _stdin_idx
    if _stdin_idx < len(_stdin_lines):
        val = _stdin_lines[_stdin_idx]
        _stdin_idx += 1
        return val
    return ""

_stdout = io.StringIO()
_stderr = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
_old_input = __builtins__.input if hasattr(__builtins__, "input") else __builtins__["input"]

sys.stdout = _stdout
sys.stderr = _stderr
if hasattr(__builtins__, "input"):
    __builtins__.input = _custom_input
else:
    __builtins__["input"] = _custom_input

_runtime_error = ""
try:
    exec(USER_CODE, {"__name__": "__main__"})
except Exception:
    _runtime_error = traceback.format_exc()
finally:
    sys.stdout = _old_out
    sys.stderr = _old_err
    if hasattr(__builtins__, "input"):
        __builtins__.input = _old_input
    else:
        __builtins__["input"] = _old_input

(_stdout.getvalue(), _stderr.getvalue(), _runtime_error)
`;

  const result = await py.runPythonAsync(runnerScript);
  const [stdout, stderr, runtimeError] = result.toJs();
  result.destroy();

  const cleanOut = normalizeOutput(stdout);
  const cleanExpected = normalizeOutput(expectedOutput);
  const hasError = Boolean(runtimeError || stderr);
  const passed = !hasError && cleanExpected.length > 0 && cleanOut === cleanExpected;

  return {
    output: cleanOut || (hasError ? "" : "(No output printed)"),
    expected: cleanExpected,
    error: runtimeError || stderr || "",
    passed,
    runtime: "Browser Python (0 API Tokens)",
  };
}