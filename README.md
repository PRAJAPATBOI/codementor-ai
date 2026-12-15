# CodeMentor AI

**CodeMentor AI** is an interactive, full-stack coding practice and AI mentorship platform built for first-year Computer Science and Engineering (CSE) students learning **C** and **Python**. Unlike standard AI tools that hand out complete copy-pasteable solutions, CodeMentor AI acts as a pedagogical tutor—analyzing student code in real time and providing indirect, conceptual hints that build genuine problem-solving skills.

**Live Frontend:** `https://codementor-ai-zeta.vercel.app`  
**Backend API:** `https://codementor-ai-xhg8.onrender.com`

---

## Key Features

- **60 Curated Practice Problems (30 C + 30 Python):** Structured across Beginner, Intermediate, and Advanced difficulty levels covering input/output, conditionals, loops, arrays/lists, strings, functions, recursion, and pointers.
- **Pedagogical AI Mentor (Groq LLM):** Powered by `openai/gpt-oss-120b` via Groq API with strict prompt guardrails that never reveal full solution code—instead offering 2–4 sentence conceptual hints, syntax nudges, and edge-case reminders.
- **Multi-Model Fallback & BYOK (Bring Your Own Key):** Supports a server-side default Groq API key with automatic model fallback, plus an in-app **"+ Add Groq Key"** option stored locally in the browser.
- **Live Code Execution Engine:**
  - **Python 3 Runtime:** Executes student Python code with custom `stdin` input, 4-second infinite-loop timeout protection, and exact output comparison.
  - **C Compiler & Sandbox:** Compiles and runs C code via `gcc` (with automatic cloud execution fallback when `gcc` is unavailable in serverless environments).
- **Email OTP Authentication:** Secure user registration and login using 6-digit SHA-256 hashed OTP verification delivered via Brevo Transactional Email API (with Gmail SMTP fallback).
- **Student Telemetry & Progress Dashboard:** Tracks Hints ON vs. Hints OFF practice time, error categories (syntax, type conversion, loop boundary, logic), solved problems, and generates AI-powered personalized learning feedback reports.
- **Responsive UI:** Desktop split-pane workspace with scrollable problem sidebar and mobile-friendly dropdown problem selector.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, HTML5, CSS3, JavaScript (ES6+) |
| **Backend** | Python 3, Flask, Flask-CORS, Werkzeug Security |
| **AI & LLM** | Groq Cloud API (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`) |
| **Database** | PostgreSQL (Production via Supabase/Render), SQLite (Local Development) |
| **Email Service** | Brevo SMTP/Transactional API, Gmail SMTP (`smtplib`) |
| **Deployment** | Vercel (Frontend), Render (Backend Web Service) |

---

## Project Structure

```text
react-app/
├── backend/
│   ├── app.py                # Flask REST API (Auth, C/Python Runners, AI Mentor, Telemetry)
│   ├── requirements.txt      # Python dependencies
│   ├── Dockerfile            # Container setup with Python & GCC support
│   └── .env                  # Backend environment variables (not committed)
├── public/                   # Static assets
├── src/
│   ├── data/
│   │   └── questions.js      # 60 structured C & Python problems with starter code & hints
│   ├── pages/
│   │   ├── Home.jsx          # Landing page & platform overview
│   │   ├── Auth.jsx          # OTP registration & password login
│   │   ├── Practice.jsx      # Code editor, stdin/stdout runner & Ask AI Mentor panel
│   │   ├── Dashboard.jsx     # Student analytics, solved problems & AI feedback report
│   │   ├── About.jsx         # Pedagogical methodology & architecture details
│   │   └── Contact.jsx       # Support & project contact page
│   ├── App.jsx               # Client-side routing & navigation layout
│   └── App.css               # Responsive dark-theme styling
├── vercel.json               # Vercel SPA rewrite rules
├── package.json              # Frontend dependencies & scripts
└── README.md
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** (v18 or higher) & **npm**
- **Python** (v3.10 or higher)
- **GCC Compiler** (optional, for native local C execution)
- **Groq API Key** from [console.groq.com](https://console.groq.com/keys)

### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/codementor-ai.git](https://github.com/your-username/codementor-ai.git)
cd codementor-ai
```

### 2. Backend Setup (Flask)
```bash
cd backend
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate
# Activate virtual environment (macOS/Linux)
# source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file inside the `backend/` directory:
```env
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
BREVO_API_KEY=xkeysib_your_brevo_api_key_here
SMTP_EMAIL=your_verified_sender@gmail.com
SMTP_APP_PASSWORD=your_gmail_app_password
DATABASE_URL=
```
*(Leave `DATABASE_URL` empty locally to automatically use SQLite `codementor.db`.)*

Start the Flask server:
```bash
python app.py
```
The backend will run at `http://127.0.0.1:5000`.

### 3. Frontend Setup (React + Vite)
Open a new terminal in the project root directory:
```bash
npm install
npm run dev
```
The frontend will run at `http://localhost:5173`.

---

## Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks server status, active database, and configured Groq model |
| `POST` | `/api/auth/register-otp` | Validates registration details and sends a 6-digit OTP via email |
| `POST` | `/api/auth/verify-otp` | Verifies OTP digest and creates the user account |
| `POST` | `/api/auth/login` | Authenticates existing users and initializes a session |
| `POST` | `/api/run-python` | Executes Python code against `stdin` and validates expected output |
| `POST` | `/api/run-c` | Compiles and executes C code with test case verification |
| `POST` | `/api/mentor` | Sends student code & problem context to Groq LLM for conceptual hints |
| `POST` | `/api/feedback` | Generates a personalized 3-bullet AI progress report from session logs |
| `GET` | `/api/history/<student_id>` | Fetches solved problems, repeated error categories, and practice metrics |

---

## Deployment

- **Frontend (Vercel):** Connect the GitHub repository to Vercel, set `VITE_API_BASE_URL` to your Render backend URL, and deploy using `npm run build` (`dist/` output directory).
- **Backend (Render):** Deploy `backend/` as a Python Web Service (or Docker service for native `gcc` support) with `GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-120b`, `BREVO_API_KEY`, `SMTP_EMAIL`, and `DATABASE_URL` configured in Render's **Environment** settings.

---

## Contributors

- **Ramesh Prajapat** — Full-Stack Development, AI Mentor Integration & Deployment
- **Sanjay Bhati** — Co-Developer & System Design

---

## License

This project was developed for academic and educational purposes.
