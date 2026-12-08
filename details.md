# THOZHIL — Complete Project Reference (`details.md`)

> **Repository:** `intern-vlt`  
> **Product:** THOZHIL — Unified Enterprise Talent Acquisition & Assessment Platform  
> **Type:** Full-stack monorepo (React SPA + Node/Express + NestJS + Python FastAPI + Docker sandbox)  
> **Default branch:** `main`  
> **Document purpose:** Everything a new developer needs — what THOZHIL is, why it exists, every folder and file in the repo, the tech stack, how each piece is used, how to run it, and what is still in progress.

---

## Table of Contents

1. [What is THOZHIL?](#1-what-is-thozhil)
2. [Why THOZHIL Exists](#2-why-thozhil-exists)
3. [Core Concepts & Roles](#3-core-concepts--roles)
4. [Platform Modules](#4-platform-modules)
5. [High-Level Architecture](#5-high-level-architecture)
6. [Tech Stack (and how each technology is used)](#6-tech-stack-and-how-each-technology-is-used)
7. [Complete Directory Structure](#7-complete-directory-structure)
8. [File-by-File Inventory](#8-file-by-file-inventory)
9. [Port Map](#9-port-map)
10. [Data Models & Storage](#10-data-models--storage)
11. [API Surface Summary](#11-api-surface-summary)
12. [Local Development & Run Guide](#12-local-development--run-guide)
13. [Environment Variables Reference](#13-environment-variables-reference)
14. [Testing](#14-testing)
15. [Security Model](#15-security-model)
16. [Current Status, Known Limitations & Conflicts](#16-current-status-known-limitations--conflicts)
17. [Documentation Index](#17-documentation-index)
18. [Troubleshooting](#18-troubleshooting)
19. [License & Credits](#19-license--credits)

---

## 1. What is THOZHIL?

**THOZHIL** (Tamil for "work" / "employment") is an **enterprise talent acquisition and assessment ecosystem**. It unifies several previously independent AI-powered hiring tools into one coherent platform with a single entry point, one front-end experience, and shared navigation.

The platform is built around **four core evaluation modules** plus a **Job Portal**:

| # | Module | Product name | What it evaluates |
|---|--------|--------------|-------------------|
| 1 | **AI Video Interviewer** | InterviewX | Live/async AI voice & video interviews, communication, proctoring |
| 2 | **AI Resume Screener** | Resume Screener | Resume parsing + job-fit scoring (LLM or local TF-IDF NLP) |
| 3 | **AI Project Analyser** | LogLense / Project Analysis | Intern work logs, attached code, AI code review, risk summaries |
| 4 | **AI Coding Interviewer** | Coding Assessments | Multi-language coding exams, Docker sandbox execution, static analysis, AI review |
| 5 | **Job Portal** | THOZHIL Job Portal | Employer vacancies and candidate applications |

On top of these, the repo adds an **integration layer**:

- a **Unified React frontend** (the main platform UI),
- an **Express Gateway** (single browser origin / reverse proxy),
- four **microservice adapters** that normalise the four apps behind one contract,
- an **Orchestrator** that runs a candidate through a gated evaluation pipeline,
- a **NestJS enterprise core** and a **unified Python FastAPI backend** that provide shared auth, assessments, AI review, static analysis, sandbox execution, and authority review.

In short: **THOZHIL is a hiring operating system** — one place for employers/authorities to post work, screen resumes, interview candidates, assign coding tests, review intern code, and make hiring decisions; and one place for candidates/interns to apply, take assessments, and track outcomes.

---

## 2. Why THOZHIL Exists

The four modules originally existed as **four separate applications**, each with its own:

- front-end technology (React JSX, TSX, Vue 3, vanilla HTML),
- backend framework (Express, NestJS, FastAPI),
- database (Supabase Postgres, SQLite, MongoDB, Redis),
- authentication scheme (custom bearer tokens, role toggles, JWT + access codes, none),
- port assignment and dev workflow.

That fragmentation caused:

- **Port collisions** (everything wanted 5000 / 8000 / 5173),
- **Duplicate identity & auth** implementations,
- **Scattered candidate data** across databases,
- **No single hiring workflow** — recruiters had to hop between four tools,
- **Inconsistent UI/UX**.

THOZHIL solves this by adopting a **"shell over apps" integration strategy**:

> Preserve each application's existing functionality completely. The original apps remain independently runnable. The integration layer is a **shell** — not a rewrite.

Guiding rules baked into the design docs:

- Do **not** merge databases (initially),
- Do **not** merge authentication systems (initially),
- Do **not** rewrite frontends,
- Do **not** copy application code into the shell,
- Change only **ports / env vars / Vite proxies** where necessary.

The long-term roadmap (documented in `backend/THOZHIL_INTEGRATION/`) converges toward:

- one **PostgreSQL/Supabase** database,
- one **JWT + refresh-token identity** baseline (with access-code support),
- one **React 19 + TypeScript** frontend standard,
- one **Node/Express primary API** plus a **Python FastAPI AI microservice**,
- one **WebSocket gateway** for live interviews and proctoring,
- centralized **file storage** (Supabase Storage with local fallback).

This repo represents that convergence in progress: some modules are still the original standalone apps (wrapped by adapters), while others have been folded into the unified frontend/backend.

---

## 3. Core Concepts & Roles

### Two sides of the platform

| Side | Roles | Typical actions |
|------|-------|-----------------|
| **Employer / Authority** | Recruiter, Recruiter Admin, Authority, Manager, Evaluator | Create jobs/vacancies, screen resumes, schedule and review interviews, publish coding assignments, inspect intern logs, approve/reject candidates |
| **Candidate / Intern** | Candidate, Applicant, Intern, Contributor | Apply to jobs, take device checks, attend live/async interviews, submit coding tests, submit daily work logs, view AI feedback and results |

### Identity & access mechanisms present in the codebase

- **JWT access + refresh tokens** (NestJS core, Passport JWT, `Session` table with hashed refresh tokens) — the target unified baseline.
- **6-character access codes** (`accessCode`) — candidate entry into published coding assessments (`src/assessments/access-code.util.ts`).
- **Bearer tokens stored in `localStorage`** — InterviewX client session (`interviewx_auth_session`) with backend `Authorization: Bearer` middleware.
- **Role toggle / identity headers** — the original project-analysis app selected `authority` vs `intern` client-side and passed `authorityId`.
- **Project E job-portal tokens** — random, time-limited bearer tokens stored only as SHA-256 hashes, with server-side role checks.
- **Synthetic sessions** in the gateway/login flows — a known limitation (see [Status](#16-current-status-known-limitations--conflicts)).

### Pipeline states (Orchestrator)

```
CREATED
  → RESUME_SUBMITTED
  → RESUME_PASSED | RESUME_REJECTED
  → PROJECT_ANALYZED | PROJECT_PASSED | PROJECT_REJECTED
  → CODING_COMPLETED | CODING_PASSED | CODING_REJECTED
  → VIDEO_COMPLETED | VIDEO_PASSED | VIDEO_REJECTED
  → EVALUATION_REPORT | FAILED
```

Each stage has a configurable minimum score (default **60.0**) that gates progress to the next stage.

---

## 4. Platform Modules

### 4.1 Unified React Frontend (`frontend/`)

The primary product UI. A Vite + React 19 SPA that mounts:

- the **public landing page & login**,
- the **Employer/Recruiter portal**,
- the **Candidate workspace**,
- the **Intern/Authority (LogLense) portal**,
- the **Job Portal** SPA at `/job-portal`.

Key route groups (from `frontend/src/App.jsx`):

| Route prefix | Purpose |
|--------------|---------|
| `/` | Unified landing page |
| `/login` | Dual-role login |
| `/job-portal/*` | Job Portal SPA |
| `/recruiter`, `/recruiter/interviews`, `/recruiter/candidates`, `/recruiter/templates`, `/recruiter/questions`, `/recruiter/analytics`, `/recruiter/settings` | Recruiter dashboard & management |
| `/recruiter/resume-screener`, `/recruiter/intern-logs`, `/recruiter/coding-assessments` | Integrated module pages |
| `/candidate`, `/candidate/device-check`, `/candidate/practice`, `/candidate/interviews/:id`, `/candidate/interviews/:id/room`, `/candidate/interviews/:id/live`, `/candidate/coding-workspace`, `/candidate/resume-check` | Candidate journey |
| `/intern`, `/authority`, `/history`, `/interns`, `/interns/:id` | Intern/Authority portal |

Legacy employer aliases (`/employer/*`) redirect to `/recruiter/*`.

Performance & design notes: 30+ dashboard/room pages are `React.lazy()`-split; initial `index` gzip payload is ~176 KB (`vite build`). The UI uses an iOS-inspired frosted Liquid Glass theme over a soft sky-blue architectural depth mesh (`--brand: #2f80ed`, translucent `.glass`/`.glass-card`/`.glass-topbar`/`.glass-overlay`/`.glass-pill` with specular highlights and a persisted **Reduce transparency** toggle in Settings, bundled `Fjalla One` display weight `400` + `Plus Jakarta Sans` UI + `JetBrains Mono`, TypeScript `Interactive3D.tsx` pointer-tracked glare/magnetic buttons/global blueish `CursorGlassField`, uniform `AnimatedEmoji.tsx` vector motion icons, an animated sliding-pill topbar `ServicesDropdown` ("Our Services"), and Lenis smooth scroll on public routes).

### 4.2 InterviewX — AI Video Interviewer (`backend/apps/interview/`)

- **Frontend:** React 19 + Vite (`apps/interview/frontend/`), Tailwind, Framer Motion, Recharts, Lucide.
- **Backend:** Node.js ESM + Express 4 (`apps/interview/server/`), WebSockets (`ws`), Multer, Mammoth, PDF-Parse, Joi, Helmet, CORS, Supabase JS.
- **Database:** Supabase PostgreSQL (`jobs`, `candidates`, `interviews`, `questions`, `answers`, `resumes`, `reports`) with a local JSON fallback (`server/src/config/localDatabaseStore.js`).
- **Features:**
  - Live & async AI video/voice interviews over `ws://<host>:5000/ws/live`.
  - Multilingual STT/TTS via **Sarvam AI**.
  - Proctoring events (tab switching, focus loss, face alerts).
  - Automated report cards (Technical, Communication, Problem Solving, Confidence).
  - Resume upload/parsing (PDF/DOCX) and screening.
- **Notable APIs:** `/api/health`, `/api/candidates`, `/api/jobs`, `/api/interviews`, `/api/interviews/:id/live/init|turn|complete`, `/api/interviews/:id/evaluate`, `/api/interviews/:id/recordings`, `/api/interviews/:id/proctoring-events`, `/api/resumes`, `/api/reports`, `/api/voice/transcribe`, `/api/voice/synthesize`.

### 4.3 Resume Screener (`backend/apps/resume/` + `backend/python_backend/`)

- **Backend:** Python FastAPI (`apps/resume/backend/app.py`) with `ai_screener_engine.py`.
- **Frontend:** vanilla HTML/CSS/JS (`apps/resume/frontend/`).
- **Storage:** SQLite (`database.db`), local uploads.
- **Screening engines:** Google Gemini LLM **or** a local TF‑IDF + taxonomy NLP fallback.
- **Features:** batch PDF/DOCX upload (≤5 MB), asynchronous background screening, dynamic PDF resume generation (ReportLab), in-browser DOCX→PDF preview, per-job analytics/funnel/skill match.
- **APIs (legacy app):** `/api/jobs`, `/api/jobs/{job}/candidates`, `/api/jobs/{job}/analytics`, `/api/jobs/{job}/upload`, `/api/jobs/{job}/screen`, `/api/candidates/{id}/...`.
- **Unified exposure:** `python_backend/app/routers/resume_screener.py` exposes `/api/v1/resume/*`; adapter `services/resume-service` (port 8001) wraps it for the orchestrator.

### 4.4 LogLense — AI Project Analyser (`backend/apps/project-analysis/`)

Nested "intern" app containing:

- **Node.js backend** (`intern/backend/server.js`) — database proxy / work-log API on port 3000 (legacy).
- **Python FastAPI AI service** (`intern/ai-service/app.py`) — code review microservice on port 8000 (legacy).
- **React 19 + TypeScript frontend** (`intern/frontend/`) — Authority/Intern dashboards (port 5173 / 5032 planned).
- **Prisma schema** (`intern/prisma/schema.prisma`) with Supabase; offline `mock_db.json` fallback.
- **Features:** intern daily work logs with attached code, AI code review + risk level, manager growth suggestions, Web Speech API text-to-speech feedback, multi-provider LLM (Gemini / OpenAI / Ollama / Sarvam).
- **Models:** `WorkDescription`, `Log`, `Review`.
- **In the unified platform:** the authority/intern UI has been ported into `frontend/src/intern/`; adapter `services/project-service` (port 8002) wraps it; gateway routes `/api/logs/*`.

### 4.5 Coding Assessments (`backend/assessment-platform/` + Python sandbox)

- **`assessment-backend`** — Node/Express + MongoDB (Mongoose) + Socket.IO + Redis, compiler integration, scoring, proctoring, bulk import, reports (port 5000).
- **`assessment-admin`** — Vue 3 admin dashboard (exams, question bank, candidates, progress, exports).
- **`assessment-frontend`** — Vue 3 candidate exam app (timed, proctored).
- **`user-frontend`** — React 19 + TypeScript unified authority/intern workspace (Monaco, execution services).
- **Enterprise core** (`backend/src/`) — NestJS 10 + Prisma + Passport JWT + Swagger (assignments, questions, access codes; port 3001).
- **Python sandbox** (`backend/python_backend/app/sandbox/`) — Docker-based multi-language execution.
- **Static analysis** (`backend/static_analysis/`) — AST analysis for 12 languages.
- **AI review** (`backend/ai_review/`) — Gemini-powered code review.
- **Authority review** (`backend/authority_review/`) — aggregates AI review + static analysis + execution results into a decision.
- **Features:** Docker verdicts (`ACCEPTED`, `WRONG_ANSWER`, `COMPILE_ERROR`, `RUNTIME_ERROR`, `TIME_LIMIT_EXCEEDED`, `INTERNAL_ERROR`), Monaco IDE, hidden test cases, autosave/countdown, webcam/screen proctoring, CSV/XLSX/JSON bulk import, Excel/PDF reports, manual grading, per-question pass-rate analytics, Socket.IO live progress.

### 4.6 Job Portal — Project E (`backend/apps/job-portal/api/` + `frontend/src/job-portal/`)

- **Backend:** Python FastAPI + SQLite (`api/main.py`), port **5050**.
- **Frontend:** React screens inside the unified app at `/job-portal` (`frontend/src/job-portal/`).
- **Features:**
  - Sign-up as **Employer** or **Job seeker**; PBKDF2-HMAC-SHA256 passwords; SHA-256-hashed bearer tokens with expiry & revocation.
  - Employers: company profile, draft/publish/deactivate vacancies, review applicants, set statuses.
  - Seekers: search/filter jobs, maintain profile, upload PDF/DOCX resume, apply, track/withdraw.
  - Unique `(job_id, candidate_id)` prevents duplicates; resume download access restricted to owner or an employer with a related application.
- **APIs:** `/api/job-portal/auth/*`, `/employer/*`, `/candidate/*`, `/jobs`, `/jobs/{id}`, `/health`.

### 4.7 Integration Layer

| Component | Path | Role |
|-----------|------|------|
| **Unified Frontend** | `frontend/` | Single browser app; role-based portals |
| **Gateway** | `backend/packages/gateway/server.js` | Express reverse proxy on **8080**; routes `/`, `/resume`, `/interview`, `/project-analysis`, `/coding`, `/api/*`, `/job-portal/*`; also hosts canonical in-memory intern decision data |
| **Microservice Adapters** | `backend/services/*` | Normalise the four apps into `POST /screen`-style contracts + `/health` (ports 8001–8004) |
| **Orchestrator** | `backend/orchestrator/` | FastAPI pipeline engine (port 8000) with state machine, gating scores, candidate reports |
| **Admin Shell** | `backend/apps/admin-shell/` | Lightweight React/Vite navigation hub (port 3000) that links to the four modules |
| **NestJS Core** | `backend/src/` | Enterprise auth/assignments/questions API (port 3001) |
| **Unified FastAPI** | `backend/python_backend/` | Shared API for auth, interns, assignments, screeners, editor, sandbox, static analysis, authority review (port 8000) |

### 4.8 AI Review, Static Analysis, Authority Review

- **`ai_review/`** — Gemini provider + mock provider, prompt builder, score calculator, validator, repository, retry handler; produces structured review metrics tied to a submission.
- **`static_analysis/`** — analyzer factory + 12 language analyzers: C, C++, C#, Go, Java, JavaScript, Kotlin, PHP, Python, Rust, Swift, TypeScript; duplicate-submission guard; metrics persisted with status.
- **`authority_review/`** — fetches/creates a review for a submission, aggregates AI review + static analysis + Docker execution, stores reviewer decision (`UNDER_REVIEW`, approval/rejection), audit logs, in-memory event publisher.

---

## 5. High-Level Architecture

```
                                ┌─────────────────────────────┐
                                │      Browser (SPA)          │
                                └──────────────┬──────────────┘
                                               │
                                ┌──────────────▼──────────────┐
                                │  Vite Unified Frontend      │
                                │  React 19 · :5173           │
                                └──────┬───────────┬──────────┘
                                       │           │
                    ┌──────────────────▼──┐   ┌────▼──────────────────┐
                    │ Gateway :8080       │   │ Vite dev proxy        │
                    │ Express reverse     │   │ /api → :5000          │
                    │ proxy + routing     │   │ /api/screener → :8000 │
                    └───┬───────┬─────────┘   └───────────────────────┘
                        │       │
      ┌─────────────────▼─┐   ┌─▼────────────────────┐
      │ Node Core API     │   │ Python FastAPI       │
      │ Express :5000     │   │ :8000                │
      │ InterviewX + WS   │   │ screeners, sandbox,  │
      │                   │   │ static analysis,     │
      │                   │   │ authority review     │
      └───────┬───────────┘   └─────────┬────────────┘
              │                         │
      ┌───────▼──────────┐     ┌────────▼─────────────┐
      │ Supabase Postgres│     │ SQLAlchemy/Postgres  │
      │ Supabase Storage │     │ Redis · Docker       │
      └──────────────────┘     └──────────────────────┘

      Evaluation pipeline:
      Adapters :8001–8004  →  Orchestrator :8000
      (resume, project, coding, video)   state machine + 60-score gates

      Separate module backends still runnable:
      Project B FastAPI :5020 · Project C Node :5030 / AI :5031
      Project D Express :5040 / NestJS :3001 / Mongo · Job Portal :5050
      Admin Shell :3000
```

Design principle: **the gateway is the single browser-facing origin**, while each module can still be started independently for development or isolation.

---

## 6. Tech Stack (and how each technology is used)

### 6.1 Frontend

| Technology | Version | Where / Why used |
|------------|---------|------------------|
| **React** | 19 | Unified frontend, InterviewX frontend, user-frontend |
| **React DOM** | 19 | Browser rendering |
| **Vite** | 8 | Dev server, HMR, production bundling, lazy chunk splitting |
| **React Router DOM** | 7 | SPA routing for all role portals |
| **Tailwind CSS** | 3 | Utility-first styling across the unified UI |
| **Framer Motion** | 13 | Tactile 3D surfaces, `LayoutGroup` sliding nav pills, modals, and animated uniform icons |
| **GSAP** | 3.15 | `ScrollTrigger` synced with Lenis in `SmoothScrollProvider` |
| **Lenis** | 1.3 | Fast smooth inertia scrolling (`lerp: 0.24`, `duration: 0.55`) on public routes (disabled in dashboard/room workspaces) |
| **Lucide React** | 1.30 | Uniform stroke icon system wrapped by `AnimatedEmoji.tsx` |
| **Recharts** | 3.10 | Analytics/dashboard charts (lazy-loaded) |
| **Axios** | 1.19 | HTTP client in service modules |
| **React Hook Form** | 7.85 | Forms and validation |
| **Oxlint** | 1.75 | Fast linter (`npm run lint`) |
| **Vue 3** | — | Assessment admin & candidate exam apps |
| **Vuetify** | — | Assessment admin UI components |
| **Monaco Editor** | — | Coding IDE inside assessment workspaces |
| **Socket.IO client** | — | Live exam-progress / proctoring events |

### 6.2 Node.js backends

| Technology | Version | Where / Why used |
|------------|---------|------------------|
| **Node.js** | 20+/24 | Runtime for all JS services |
| **Express** | 4 | InterviewX API, assessment backend, gateway |
| **ws (WebSocket)** | 8 | Live interview turn loop (`/ws/live`) |
| **Socket.IO** | 4 | Assessment real-time proctoring/progress |
| **NestJS** | 10 | Enterprise core (auth, assignments, questions, access codes) |
| **Prisma** | 5 | ORM + migrations for PostgreSQL/Supabase |
| **Passport JWT** | — | Auth strategy in NestJS core |
| **bcrypt / bcryptjs** | — | Password hashing |
| **Joi** | — | Request validation |
| **Helmet** | 7 | HTTP security headers |
| **CORS** | — | Cross-origin policy |
| **Multer** | — | File uploads (resumes, recordings, answer files) |
| **Mammoth / PDF-Parse** | — | DOCX/PDF resume text extraction |
| **Mongoose** | 8 | MongoDB models for assessment backend |
| **ioredis** | — | Redis client (queue/cache) |
| **jsonwebtoken** | — | JWT signing/verification |
| **xlsx / pdfkit** | — | Excel/PDF report generation |
| **Nx** | 23 | Monorepo task orchestration (`nx dev admin-shell`, project.json targets) |

### 6.3 Python backends

| Technology | Where / Why used |
|------------|------------------|
| **Python 3.11/3.12** | All AI services, orchestrator, sandbox |
| **FastAPI** | Unified backend, screeners, sandbox API, orchestrator, adapters |
| **Uvicorn** | ASGI server |
| **SQLAlchemy** | ORM for unified backend / reviews / static analysis |
| **Pydantic v2** | Request/response schemas & validation |
| **python-jose** | JWT handling |
| **passlib[bcrypt]** | Password hashing |
| **pypdf / python-docx / reportlab** | Resume parsing & PDF generation |
| **google-genai / google.generativeai** | Gemini AI screening & review |
| **Docker SDK** | Spawning isolated execution containers |
| **Redis** | Sandbox job queue + result store; optional report cache |
| **pytest / httpx** | Test suites |
| **Sarvam AI (HTTP)** | Speech-to-text / text-to-speech |

### 6.4 Data, storage & infrastructure

| Technology | Use |
|------------|-----|
| **Supabase PostgreSQL** | Primary cloud DB for InterviewX/LogLense; storage buckets for resumes/recordings |
| **PostgreSQL (Prisma)** | Enterprise core schema (users, roles, authorities, interns, sessions, assignments, submissions, question banks, test cases, audit logs) |
| **SQLite** | Resume Screener DB, Job Portal DB, Orchestrator state (`orchestrator.db`), local Prisma fallback (`prisma/dev.db`) |
| **MongoDB** | Assessment platform exams/questions/submissions/recordings |
| **Redis** | Sandbox queue `sandbox:jobs`, cached reports, optional assessment caching |
| **Supabase Storage** | Resume/interview recording buckets |
| **Local disk** | Uploads/recordings fallback (`uploads/`, `src/uploads/recordings/`) |
| **Docker** | Per-execution sandbox containers; `docker-compose.yml` runs adapters + orchestrator |
| **Docker Compose** | resume-service, project-service, coding-service, video-service, orchestrator, bridge network |
| **Nx** | Monorepo project graph & scripts |
| **GitHub Actions** | `assessment-platform/.github/workflows/deploy.yml` |

### 6.5 AI providers

| Provider | Used for |
|----------|----------|
| **Google Gemini** | Resume screening, code review, evaluation (`gemini_provider.py`, `geminiReviewService.js`, `ai_screener_engine.py`) |
| **Sarvam AI** | Interview voice STT/TTS + adaptive interviewer |
| **OpenAI** | Optional LogLense review provider |
| **Ollama** | Optional local LLM provider |
| **Local TF-IDF + taxonomy NLP** | Offline resume screening fallback |
| **Mock provider** | Deterministic AI review tests (`mock_provider.py`) |

---

## 7. Complete Directory Structure

> The tree below is **complete at directory level** and lists every important file. Generated artifact folders (`node_modules/`, `.git/`, `dist/`, `__pycache__/`, `.venv/`) are excluded. The repo contains **1,055 tracked files** (excluding those folders).

```
thozhil/
├── .gitignore
├── changes.md                         ← frontend redesign plan, tokens & living changelog
├── details.md                         ← this document
├── frontend/                          # Unified React/Vite platform UI
│   ├── index.html                     # <title>THOZHIL — Unified Enterprise ...</title>
│   ├── package.json                   # thozhil-unified-platform scripts
│   ├── package-lock.json
│   ├── vite.config.js                 # dev proxy: /api → :5000, /api/screener → :8000 ...
│   ├── tailwind.config.js
│   ├── .oxlintrc.json
│   ├── README.md
│   ├── public/
│   │   ├── fonts/
│   │   │   └── FjallaOne-Regular.ttf  # bundled editorial display font
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                    # all routes, global MotionConfig & CursorGlassField
│       ├── App.css
│       ├── index.css
│       ├── assets/                    # hero, logo, brand images
│       ├── components/
│       │   ├── auth/                  # AuthFormCard.jsx, WelcomeLoginModal.jsx, ProtectedRoute.jsx
│       │   ├── BrandLogo.jsx
│       │   ├── common/                # AI avatar, camera, coding IDE (light), command palette, timers, voice waveform
│       │   ├── illustrations/         # ModuleArt.jsx (5 flat-3D SVG service illustrations for landing)
│       │   ├── interview/EditInterviewModal.jsx
│       │   ├── layout/                # Dashboard / Landing / Candidate / ThozhilPlatform layouts (glass rails + sliding nav pills)
│       │   ├── motion/                # Reveal, SplitText, StatCounter, AnimatedEmoji.tsx, Interactive3D.tsx (CursorGlassField, glare tilt, 3D icons/buttons)
│       │   ├── navigation/            # ModelsDropdown.tsx (exports ServicesDropdown — topbar "Our Services" menu across shells)
│       │   ├── proctoring/ProctorShield.jsx
│       │   ├── ui/                    # 21 reusable primitives (Button, Card, GlassSelect.tsx with INDIA_JOB_LOCATIONS, Modal, Table, Switch ...)
│       │   ├── vlt/                   # Restyled iOS glass landing primitives (Badge, Button, Card, Navbar, Section, Footer)
│       │   └── voice/VoiceLabModal.jsx
│       ├── config/                    # motion.js, models.ts (THOZHIL_SERVICES), templates.js
│       ├── context/                   # App, Auth, ThozhilAuth, SmoothScroll, useLenis
│       ├── hooks/                     # recording, live session, proctoring observer
│       ├── intern/                    # Ported LogLense authority/intern portal
│       │   ├── components/            # AIReportModal, AIReviewCard, DashboardLayout, PremiumComponents
│       │   ├── context/InternContext.tsx
│       │   └── pages/                 # AuthorityDashboard, InternDashboard, History, InternsList, InternDetail, Landing
│       ├── job-portal/                # Project E React SPA (iOS glass panels, sliding topbar, GlassSelect filters)
│       │   ├── JobPortalApp.jsx
│       │   ├── api.js
│       │   └── job-portal.css
│       ├── pages/                     # 29 route pages (see inventory)
│       ├── services/                  # API clients per domain
│       └── utils/mediaUtils.js
│
├── backend/
│   ├── .gitignore
│   ├── package.json                   # NestJS core scripts + shared deps
│   ├── package-lock.json
│   ├── server.js                      # chdir → apps/interview/server/src/server.js
│   ├── tsconfig.json
│   ├── nest-cli.json
│   ├── nx.json / nx-graph.json        # Nx monorepo config
│   ├── docker-compose.yml             # adapters 8001-8004 + orchestrator 8000
│   ├── Dockerfile.backend
│   ├── Dockerfile.sandbox-worker
│   ├── implementation_plan.md
│   ├── PROJECT_STATUS.md              # sandbox + access-code system status
│   ├── repo.json
│   ├── orchestrator.db                # SQLite pipeline state
│   │
│   ├── apps/
│   │   ├── admin-shell/               # React+Vite navigation hub (port 3000)
│   │   │   ├── index.html, package.json, project.json, tsconfig.json, vite.config.ts
│   │   │   └── src/ (App.tsx, components/*, pages/*)
│   │   ├── interview/                 # InterviewX — AI Video Interviewer
│   │   │   ├── package.json, index.html, vite.config.js, tailwind.config.js
│   │   │   ├── frontend/              # React 19 app (components, pages, services, hooks)
│   │   │   ├── server/                # Express API + WebSocket gateway
│   │   │   │   ├── .env.example
│   │   │   │   ├── src/ (app.js, server.js, config, controllers, middleware,
│   │   │   │   │        realtime, routes, services, utils)
│   │   │   │   ├── scripts/           # audit/E2E puppeteer scripts
│   │   │   │   ├── tests/
│   │   │   │   └── data/local_db.json
│   │   │   ├── database/              # schema.md + initial migration
│   │   │   ├── docs/                  # API_REFERENCE, ARCHITECTURE, UI_UX_BACKEND_ISSUES
│   │   │   ├── design-system/interviewx-ai/MASTER.md
│   │   │   ├── supabase/migrations/001_initial_schema.sql
│   │   │   └── .agents/skills/        # imported design/brand/UI-UX skill assets (tooling, not runtime)
│   │   ├── job-portal/                # Project E API
│   │   │   ├── README.md
│   │   │   ├── project.json
│   │   │   └── api/ (main.py, requirements.txt, tests/, .gitignore)
│   │   ├── project-analysis/          # LogLense
│   │   │   ├── DESIGN.md
│   │   │   ├── project.json, package-lock.json
│   │   │   └── intern/
│   │   │       ├── backend/ (server.js, db.js, reviewer.js, seed.js, mock_db.json)
│   │   │       ├── ai-service/ (app.py, ai_provider.py, parser.py, prompt_builder.py,
│   │   │       │                rate_limit.py, tts.py, routes.py, models.py, docs/, tests/)
│   │   │       ├── frontend/ (React TS dashboard + Vite)
│   │   │       ├── prisma/schema.prisma
│   │   │       └── package.json, mock_db.json, status_report.md
│   │   └── resume/                    # Resume Screener legacy app
│   │       ├── project.json
│   │       ├── backend/ (app.py, ai_screener_engine.py, uploads/)
│   │       ├── frontend/ (index.html, index.css, brand images)
│   │       ├── integration/ (test_api.py, generate_test_resumes.py, thozhil_core/)
│   │       └── test_dataset/sample_resumes/ (9 sample PDFs)
│   │
│   ├── assessment-platform/           # Project D — coding assessment suite
│   │   ├── README.md, SETUP_AND_USAGE.md
│   │   ├── .github/workflows/deploy.yml
│   │   ├── assessment-backend/        # Express + Mongo + Socket.IO + Redis
│   │   │   ├── package.json, ecosystem.config.js, README.md
│   │   │   ├── sample-data/questions-import-template.csv
│   │   │   └── src/ (app.js, config, controllers, jobs, middleware,
│   │   │             models, realtime, routes, services, utils, uploads)
│   │   ├── assessment-admin/          # Vue 3 admin dashboard
│   │   │   └── src/ (App.vue, components, plugins, router, views, api)
│   │   ├── assessment-frontend/       # Vue 3 candidate exam app
│   │   │   └── src/ (App.vue, components, composables, views, api, assets)
│   │   └── user-frontend/             # React 19 TS authority/intern workspace
│   │       └── src/ (App.tsx, components, contexts, layouts, pages, router, services, types)
│   │
│   ├── services/                      # Microservice adapters (FastAPI)
│   │   ├── README.md
│   │   ├── resume-service/  (adapter/main.py, Dockerfile, README)
│   │   ├── project-service/ (adapter/main.py, Dockerfile, README)
│   │   ├── coding-service/  (adapter/main.py, Dockerfile, README)
│   │   └── video-service/   (adapter/main.py, Dockerfile, README)
│   │
│   ├── orchestrator/                  # Pipeline orchestration (FastAPI)
│   │   ├── Dockerfile, requirements.txt, README.md
│   │   ├── app/ (main.py, config.py, models.py, pipeline.py, state.py,
│   │   │         clients/{base,resume,project,coding,video}.py,
│   │   │         routes/{candidates,pipeline,reports}.py)
│   │   └── tests/ (test_adapters.py, test_orchestrator.py)
│   │
│   ├── packages/
│   │   ├── gateway/ (server.js on :8080, package.json, project.json)
│   │   ├── auth/ (.gitkeep, project.json — placeholder)
│   │   ├── shared-config/ (placeholder)
│   │   └── shared-types/ (placeholder)
│   │
│   ├── prisma/                        # Enterprise core database layer
│   │   ├── schema.prisma              # PostgreSQL/Supabase schema
│   │   ├── migrations/                # add_submissions_module + lock
│   │   ├── seed.ts
│   │   ├── supabase_schema.sql
│   │   ├── prisma.config.ts / prisma.config.cjs
│   │   └── dev.db                     # local SQLite dev DB
│   │
│   ├── python_backend/                # Unified FastAPI backend (:8000)
│   │   ├── main.py                    # mounts all routers
│   │   ├── requirements.txt
│   │   ├── ai_screener/ai_screener_engine.py
│   │   └── app/
│   │       ├── config.py, dependencies.py
│   │       ├── db/ (base_class, session)
│   │       ├── routers/ (auth, users, roles, authorities, interns, assignments,
│   │       │              dashboard, audit, submissions, resume_screener,
│   │       │              interview_screener, project_screener)
│   │       ├── editor/ (router, schemas, service)
│   │       ├── execution/ (models, router, schemas)
│   │       └── sandbox/ (config, executor, harness, languages, queue, router,
│   │                     schemas, worker)
│   │
│   ├── src/                           # NestJS 10 enterprise core (:3001)
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── prisma/ (prisma.module.ts, prisma.service.ts)
│   │   └── assessments/ (access-code.util.ts, controller, service, module)
│   │
│   ├── ai_review/                     # Gemini AI code review
│   │   ├── api/router.py, config.py
│   │   ├── interfaces/ (ai_provider, rate_limiter)
│   │   ├── models/ai_review.py
│   │   ├── providers/ (base, factory, gemini, mock)
│   │   ├── repositories/ai_review_repository.py
│   │   ├── schemas/ai_review.py
│   │   ├── services/ (ai_review_service, prompt_builder, score_calculator, validator)
│   │   └── utils/ (logger, retry_handler)
│   │
│   ├── static_analysis/               # 12-language AST analysis
│   │   ├── analyzers/ (c, cpp, csharp, go, java, javascript, kotlin, php,
│   │   │               python, rust, swift, typescript)
│   │   ├── api/router.py, exceptions.py
│   │   ├── factory/analyzer_factory.py
│   │   ├── interfaces/analyzer_interface.py
│   │   ├── models/static_analysis.py
│   │   ├── repositories/static_analysis_repository.py
│   │   ├── schemas/static_analysis.py
│   │   └── services/static_analysis_service.py
│   │
│   ├── authority_review/              # Human-in-the-loop decision layer
│   │   ├── api/router.py
│   │   ├── exceptions/exceptions.py
│   │   ├── interfaces/event_publisher_interface.py
│   │   ├── models/authority_review.py
│   │   ├── repositories/authority_review_repository.py
│   │   ├── schemas/authority_review.py
│   │   ├── services/authority_review_service.py
│   │   └── utils/ (audit_logger, event_publisher)
│   │
│   ├── tests/
│   │   ├── ai_review/ (service, gemini provider, prompt builder, retry, score, validator)
│   │   ├── assessments/ (JS + TS tests)
│   │   ├── authority_review/ (API, permissions, repository, service)
│   │   ├── sandbox/ (api, executor, harness, languages, queue, schemas)
│   │   └── static_analysis/ (factory, API, service)
│   │
│   └── THOZHIL_INTEGRATION/           # Integration design & reports
│       ├── ARCHITECTURE_AUDIT.md
│       ├── NEW_ARCHITECTURE.md
│       ├── INTEGRATION_PLAN.md
│       ├── DECISIONS.md
│       ├── PORTS.md
│       ├── GATEWAY.md
│       ├── ADMIN_SHELL.md
│       ├── AUTH_BRIDGE.md
│       ├── INTERN_IDENTITY.md
│       ├── MICROSERVICES_ARCHITECTURE.md
│       ├── MICROSERVICES_IMPLEMENTATION_REPORT.md
│       ├── NX_MIGRATION.md
│       ├── PROJECT_REPORT.md
│       ├── PROJECT_STATUS.md
│       ├── IMPORT_STATUS.md
│       ├── FRONTEND_MOUNTING_ANALYSIS.md
│       ├── FRONTEND_ORCHESTRATOR_REPORT.md
│       ├── FINAL_FRONTEND_ARCHITECTURE_REPORT.md
│       ├── FRONTEND_INTEGRATION_VERIFICATION_REPORT.md
│       ├── AUTOMATED_INTEGRATION_VERIFICATION_REPORT.md
│       ├── PRE_MANUAL_VERIFICATION_REPORT.md
│       ├── REAL_SERVICE_E2E_REPORT.md
│       ├── RECOVERY_ANALYSIS.md
│       └── SESSION_CHECKPOINT.md
│
├── docs/                              # UI/UX reference documents
│   ├── design-spec.md                 # VLT-inspired visual language, tokens, typography, motion
│   ├── scroll-spec.md                 # Lenis + GSAP scroll physics, parallax, pinning
│   └── qa-report.md                   # performance/QA audit (bundle splitting, defects)
│
└── reff/
    └── Screenshot 2026-12-08 172655.png   # reference screenshot
```

---

## 8. File-by-File Inventory

### 8.1 `frontend/src/pages/` (29 files)

| File | Purpose |
|------|---------|
| `UnifiedLandingPage.jsx` | Public landing (`Open Roles` first, `Our Services`, `Workspaces`, `GlassSelect` search filters, `WelcomeLoginModal`) |
| `Login.jsx` | Dual-role login reusing shared frosted glass `AuthFormCard.jsx` |
| `Landing.jsx` | Classic landing page (`/classic-landing`) |
| `NotFound.jsx` | 404 page |
| `RecruiterDashboard.jsx` | Employer command center |
| `InterviewList.jsx` | Recruiter interview list |
| `CreateInterview.jsx` | Interview builder |
| `InterviewDetails.jsx` | Interview configuration/details |
| `CandidateList.jsx` | Candidate management |
| `Report.jsx` | Evaluation report card |
| `InterviewTemplates.jsx` | Template management |
| `QuestionBank.jsx` | Question bank |
| `Analytics.jsx` | Recruiter analytics (Recharts) |
| `Settings.jsx` | Recruiter settings |
| `ResumeScreenerPage.jsx` | Integrated resume screener |
| `InternLogsPage.jsx` | Integrated LogLense |
| `CodingAssessmentsPage.jsx` | Integrated coding assessments (candidate mode supported) |
| `CandidateDashboard.jsx` | Candidate home |
| `CandidateDeviceCheck.jsx` | Camera/mic/network device check |
| `CandidateInterviewDetails.jsx` | Candidate interview overview |
| `CandidatePracticeSandbox.jsx` | Practice hub |
| `CandidatePracticeRoom.jsx` | Practice interview room |
| `InterviewRoom.jsx` | Async interview room (media + WebSocket) |
| `LiveInterview.jsx` | Live interview room |
| `CandidateCompleted.jsx` | Completion screen |
| `AsyncInterview.jsx` | Async interview flow |
| `ThozhilLandingPage.jsx` | Branded landing variant |
| `ThozhilEmployerPlatform.jsx` | Employer platform variant |
| `ThozhilCandidatePlatform.jsx` | Candidate platform variant |

### 8.2 `frontend/src/services/`

- `apiClient.js` — shared Axios instance/interceptors
- `authService.js`, `candidateService.js`, `interviewService.js`, `questionService.js`, `answerService.js`, `reportService.js`, `resumeService.js`, `voiceService.js`

### 8.3 `backend/apps/interview/server/src/`

| Folder | Files |
|--------|-------|
| root | `server.js`, `app.js` |
| `config/` | `env.js`, `supabase.js`, `localDatabaseStore.js` |
| `controllers/` | answer, candidate, interview, job, question, report, resume, voice |
| `middleware/` | `authGuard.js`, `authMiddleware.js`, `errorMiddleware.js`, `notFoundMiddleware.js`, `uploadMiddleware.js`, `validateMiddleware.js`, `validateObjectId.js` |
| `realtime/` | `liveSessionManager.js`, `liveWebSocketGateway.js` |
| `routes/` | candidate, interview, job, report, resume, voice |
| `services/` | answer, candidate, interview, job, proctoring, question, recording, report, resume, resumeTextExtraction |
| `services/ai/` | `aiProvider.js`, `answerEvaluationService.js`, `answerEvaluationValidator.js`, `interviewEvaluationService.js`, `liveInterviewService.js`, `resumeScreeningService.js`, `resumeScreeningValidator.js`, `sarvamProvider.js` |
| `services/voice/` | `sarvamService.js` |
| `utils/` | `ApiError.js`, `asyncHandler.js` |

### 8.4 `backend/assessment-platform/assessment-backend/src/`

- `config/`: `db.js`, `env.js`, `prisma.js`, `redis.js`
- `controllers/`: admin, auth, bulkImport, candidateExam, exam, interview, projectLog, question, recording, report, resume, submission
- `middleware/`: `auth.js`, `candidateAuth.js`, `errorHandler.js`, `uploadAnswer.js`, `uploadImport.js`, `uploadMedia.js`, `uploadRecording.js`
- `models/`: `Candidate.js`, `Exam.js`, `Question.js`, `QuestionBank.js`, `Recording.js`, `Submission.js`, `User.js`
- `realtime/`: `socket.js`
- `routes/`: admin, auth, candidateExam, compiler, exam, internAuth, interview, projectLog, questionBank, question, recording, resume
- `services/`: `bulkImportService.js`, `compilerService.js`, `geminiReviewService.js`, `judgeService.js`, `reportCache.js`, `reportService.js`
- `utils/`: `seedAdmin.js`, `seedQuestionBanks.js`

### 8.5 `backend/assessment-platform/assessment-admin/src/`

- `views/`: `AssignmentsManagement.vue`, `BulkImport.vue`, `CodingInterviewerModule.vue`, `Dashboard.vue`, `ExamCandidates.vue`, `ExamEditor.vue`, `InternHistory.vue`, `InternsManagement.vue`, `Login.vue`, `ProjectAnalysisModule.vue`, `QuestionBank.vue`, `QuestionEditor.vue`, `ReportsManagement.vue`, `ResumeScreenerModule.vue`, `UnifiedReport.vue`, `VideoInterviewModule.vue`
- `components/AdminShell.vue`, `plugins/vuetify.js`, `router/index.js`, `api/{client,index,socket}.js`

### 8.6 `backend/assessment-platform/assessment-frontend/src/`

- `views/`: `EmailGate.vue`, `ExamView.vue`, `ProctoringGate.vue`, `SubmittedView.vue`, `TokenEntry.vue`
- `components/`: `CodingQuestion.vue`, `FileUploadQuestion.vue`, `McqQuestion.vue`, `QuestionNavigator.vue`, `RecordingIndicator.vue`, `SubjectiveQuestion.vue`, `TimerChip.vue`, `ViolationBanner.vue`
- `composables/`: `useCountdown.js`, `useProctoring.js`
- `api/`: `examApi.js`, `proctoringApi.js`

### 8.7 `backend/assessment-platform/user-frontend/src/`

- `pages/authority/`: Dashboard, Candidates, CreateInterview, Interviews, QuestionBank, QuestionBankDetails, ReviewInterview, Submissions
- `pages/intern/`: Completed, InterviewOverview, Workspace
- `pages/auth/Login.tsx`
- `services/`: api, assessments, auth, candidates, editor, execution, questionBanks, submissions, supabase
- `layouts/`: `AuthorityLayout.tsx`, `InternLayout.tsx`

### 8.8 `backend/python_backend/app/routers/`

`auth.py`, `users.py`, `roles.py`, `authorities.py`, `interns.py`, `assignments.py`, `dashboard.py`, `audit.py`, `submissions.py`, `resume_screener.py`, `interview_screener.py`, `project_screener.py`

All are mounted in `python_backend/main.py` under prefixes such as `/auth`, `/users`, `/interns`, `/api/v1/resume`, `/static-analysis`, `/authority-review`.

---

## 9. Port Map

Authoritative target from `backend/THOZHIL_INTEGRATION/PORTS.md`:

| Service | Port | Type | Start command (reference) |
|---------|------|------|---------------------------|
| **Thozhil Gateway** | `8080` | Express proxy | `cd backend/packages/gateway && node server.js` |
| **Admin Shell** | `3000` | React/Vite | `cd backend && npx nx dev admin-shell` |
| **Project A Backend (InterviewX)** | `5010` (dev default `5000`) | Node Express + WS | `node backend/server.js` or `apps/interview/server` |
| **Project A Frontend** | `5011` (dev default `5173`) | React 19/Vite | `apps/interview/frontend` |
| **Project B App (Resume)** | `5020` | Python FastAPI | `uvicorn app:app --port 5020` |
| **Project C Node API** | `5030` | Node Express | `apps/project-analysis/intern/backend` |
| **Project C Python AI** | `5031` | Python FastAPI | `apps/project-analysis/intern/ai-service` |
| **Project C Frontend** | `5032` | React 19 TS/Vite | `apps/project-analysis/intern/frontend` |
| **Project D Express API** | `5040` | Node Express | `assessment-platform/assessment-backend` |
| **Project D Admin UI** | `5041` | Vue 3/Vite | assessment-admin |
| **Project D Candidate UI** | `5042` | Vue 3/Vite | assessment-frontend |
| **Project D NestJS Core** | `3001` | NestJS | `cd backend && npm run start:dev` |
| **Project E Job Portal API** | `5050` | FastAPI | `uvicorn main:app --port 5050` |
| **Unified React Frontend** | `5173` | React/Vite | `cd frontend && npm run dev` |
| **Unified FastAPI** | `8000` | FastAPI | `cd backend/python_backend && uvicorn main:app --port 8000` |
| **Resume Adapter** | `8001` | FastAPI adapter | `uvicorn app.main:app` |
| **Project Adapter** | `8002` | FastAPI adapter | |
| **Coding Adapter** | `8003` | FastAPI adapter | |
| **Video Adapter** | `8004` | FastAPI adapter | |
| **Orchestrator** | `8000` (compose maps `8000:8000`) | FastAPI | `docker compose up` |
| **Redis** | `6379` | Redis | |
| **MongoDB** | `27017` | MongoDB | |

> ⚠️ **Port conflicts are expected** when running every original app simultaneously; the gateway/adapters exist to resolve this. In particular, `5000`, `8000`, `5173`, and `3000` are claimned by multiple legacy apps.

---

## 10. Data Models & Storage

### 10.1 Prisma schema (enterprise core — PostgreSQL)

Models defined in `backend/prisma/schema.prisma`:

| Model | Notes |
|-------|-------|
| `User` | UUID, unique email, bcrypt hash, role relation, audit/assignments/questions relations |
| `Role` | `AUTHORITY`, `INTERN`, permissions JSON/CSV |
| `Authority` | Department, designation; manages interns |
| `Intern` | Institution, start/end dates; optional authority; assignments |
| `Session` | Refresh-token hash, expiry, IP/user-agent, revocation |
| `ProgrammingLanguage` | Name + slug |
| `Assignment` | Created by authority, difficulty/status, access code (unique) |
| `Submission` | Per intern/assignment, verdict, score |
| `QuestionBank` / `Question` / `TestCase` | Assessment authoring |
| `AuditLog` | Actor/action trails |

Migrations: `backend/prisma/migrations/20260804095348_add_submissions_module/migration.sql`.  
Seed: `backend/prisma/seed.ts`. SQL snapshot: `backend/prisma/supabase_schema.sql`.

### 10.2 Supabase tables (InterviewX / LogLense)

`jobs`, `candidates`, `interviews`, `questions`, `answers`, `resumes`, `reports` — defined in `backend/apps/interview/supabase/migrations/001_initial_schema.sql` (also mirrored under `apps/interview/database/migrations`).

LogLense models: `WorkDescription`, `Log`, `Review`.

### 10.3 MongoDB collections (assessment platform)

`Candidate`, `Exam`, `Question`, `QuestionBank`, `Recording`, `Submission`, `User` (Mongoose models under `assessment-backend/src/models/`).

### 10.4 SQLite databases

| File | Owner |
|------|-------|
| `backend/apps/resume/backend/database.db` (created at runtime) | Resume Screener |
| `backend/apps/job-portal/api/data/job_portal.db` (created at runtime) | Job Portal |
| `backend/orchestrator.db` | Orchestrator pipeline state |
| `backend/prisma/dev.db` | Local Prisma dev fallback |

### 10.5 Redis keys

- `sandbox:jobs` — execution queue.
- Result store with TTL for async sandbox jobs.
- Optional report cache (`REDIS_URL`).

---

## 11. API Surface Summary

### Unified FastAPI (`backend/python_backend`)

- `/auth/*` — register/login/refresh
- `/users/*`, `/roles/*`, `/authorities/*`, `/interns/*`, `/assignments/*`, `/dashboard/*`, `/audit-logs/*`, `/submissions/*`
- `/api/v1/resume/*`, `/api/v1/interview/*`, `/api/v1/project/*`
- `/api/v1/editor/*`, `/api/v1/execution/*`
- `/api/v1/sandbox/languages`, `/api/v1/sandbox/execution/run`, `/api/v1/sandbox/execution/jobs/{job_id}`
- `/static-analysis/*`, `/authority-review/*`
- `/health`, `/api/docs` (Swagger UI), `/api/openapi.json`

### NestJS core (`backend/src`)

- `/auth/login`, `/auth/refresh`
- `/assignments`, `/questions`
- Access-code publish/join/lookup for assessments

### InterviewX (`backend/apps/interview/server`)

- `/api/health`
- `/api/candidates`, `/api/jobs`, `/api/interviews`, `/api/questions`, `/api/answers`
- `/api/interviews/:id/live/init`, `/turn`, `/complete`
- `/api/interviews/:id/evaluate`, `/evaluation`
- `/api/interviews/:id/recordings`, `/proctoring-events`
- `/api/resumes`, `/api/resumes/:id/process`, `/screen`
- `/api/reports`, `/api/reports/analytics`
- `/api/voice/transcribe`, `/api/voice/synthesize`
- WebSocket: `/ws/live`

### Orchestrator (`backend/orchestrator`)

- `GET /health`
- `POST /candidates`, `GET /candidates/{id}`, `GET /candidates/{id}/state`
- `POST /candidates/{id}/pipeline/start`, `/pipeline/resume`
- `GET /candidates/{id}/report`

### Adapters (`backend/services/*`)

- `GET /health`
- `POST /screen` — normalised evaluation response (delegates to the wrapped app)

### Job Portal (`backend/apps/job-portal/api`)

- Auth: `/api/job-portal/auth/register`, `/login`, `/me`, `/logout`
- Employer: `/employer/company`, `/employer/jobs`, `/employer/jobs/{id}/applications`, `/employer/applications/{id}/status`
- Candidate: `/candidate/profile`, `/candidate/profile/resume`, `/candidate/applications`
- Public: `/jobs`, `/jobs/{id}`, `/health`

### Gateway routing (`backend/packages/gateway/server.js`)

| Path | Target |
|------|--------|
| `/` | Admin shell `:3000` |
| `/resume/*` | Resume app `:5020` |
| `/interview/*` | Interview app `:5011` |
| `/project-analysis/*` | Project analyser `:5032` |
| `/coding/*` | Coding admin `:5041` |
| `/api/resumes/*` | `:5020` |
| `/api/interviews/*` | `:5010` |
| `/api/logs/*` | `:5030` |
| `/api/exams/*` | `:5040` |
| `/api/job-portal/*` | `:5050` |
| `/job-portal/*` | Unified frontend `:5173` |

---

## 12. Local Development & Run Guide

### 12.1 Prerequisites

- **Node.js 20+** (repo developed on Node 24) and **npm 10/11**
- **Python 3.11+** (3.12 recommended)
- **Docker Desktop** (sandbox + compose)
- Optional: **Redis**, **MongoDB**, **PostgreSQL/Supabase**, **Nx CLI**

### 12.2 Unified frontend (main UI)

```powershell
cd frontend
npm install
npm run dev            # → http://localhost:5173
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

### 12.3 Node core (InterviewX API via root server)

```powershell
cd backend
npm install
npm start              # node server.js → boots apps/interview/server
```

This serves the InterviewX Express API (default port `5000`) with WebSocket `/ws/live`.

### 12.4 InterviewX standalone frontend

```powershell
cd backend/apps/interview/frontend
npm install
npm run dev            # default :5173 (use --port 5011 to avoid conflicts)
```

### 12.5 Resume Screener

```powershell
cd backend/apps/resume/backend
pip install -r ../../python_backend/requirements.txt   # or see app requirements
uvicorn app:app --port 5020 --reload
# UI: open backend/apps/resume/frontend/index.html (or serve statically)
```

### 12.6 LogLense / Project Analysis

```powershell
# Node API
cd backend/apps/project-analysis/intern/backend
npm install
node server.js          # default :3000

# Python AI service
cd ../ai-service
pip install -r requirements.txt
uvicorn app:app --port 5031 --reload

# React frontend
cd ../frontend
npm install
npm run dev -- --port 5032
```

### 12.7 Coding assessment platform

```powershell
cd backend/assessment-platform/assessment-backend
npm install
cp .env.example .env    # set MONGO_URI, JWT_SECRET, COMPILER_BASE_URL, COMPILER_API_KEY
npm run seed:admin -- "Admin" admin@example.com "StrongPassword123!"
npm run dev             # → :5000

cd ../assessment-admin
npm install
npm run dev -- --port 5174

cd ../assessment-frontend
npm install
npm run dev             # candidate exam app
```

### 12.8 Job Portal

```powershell
cd backend/apps/job-portal/api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 5050 --reload
```

Then open `http://localhost:5173/job-portal` (unified frontend running).

### 12.9 Unified FastAPI backend (screeners, sandbox, static analysis, authority review)

```powershell
cd backend/python_backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
# Swagger: http://localhost:8000/api/docs
```

### 12.10 NestJS enterprise core

```powershell
cd backend
npm install
npx prisma generate
npm run start:dev      # Nest → :3001
```

### 12.11 Gateway

```powershell
cd backend/packages/gateway
node server.js         # :8080
```

### 12.12 Adapters + Orchestrator (Docker)

```powershell
cd backend
docker compose up --build
```

Brings up `resume-service :8001`, `project-service :8002`, `coding-service :8003`, `video-service :8004`, and `orchestrator :8000` on `thozhil-network`.

### 12.13 Admin shell

```powershell
cd backend
npx nx dev admin-shell   # :3000
```

### 12.14 Full-stack quick start (minimum to see the product)

1. `cd frontend && npm install && npm run dev`
2. In another terminal: `cd backend && npm install && npm start` (InterviewX API + WS)
3. Open `http://localhost:5173` — the landing page and recruiter/candidate portals render; API-backed screens need the relevant backends running.

---

## 13. Environment Variables Reference

> Names only — never commit real secrets. Create `.env` files per service.

### InterviewX (`backend/apps/interview/server/.env`)

```
PORT=5000
NODE_ENV=development
SUPABASE_URL=
SUPABASE_SECRET_KEY=
SARVAM_API_KEY=
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
MAX_FILE_SIZE=5242880
RATE_LIMIT_MAX=
```

### Unified FastAPI / Python services

```
PORT=
DATABASE_URL=
DIRECT_URL=
SECRET_KEY=
GEMINI_API_KEY=
OPENAI_API_KEY=
SARVAM_API_KEY=
OLLAMA_BASE_URL=
AI_PROVIDER=
REDIS_URL=
DOCKER_HOST=
```

### Orchestrator

```
RESUME_SERVICE_URL=http://localhost:8001
PROJECT_SERVICE_URL=http://localhost:8002
CODING_SERVICE_URL=http://localhost:8003
VIDEO_SERVICE_URL=http://localhost:8004
RESUME_MIN_SCORE=60.0
PROJECT_MIN_SCORE=60.0
CODING_MIN_SCORE=60.0
VIDEO_MIN_SCORE=60.0
ORCHESTRATOR_PORT=8000
```

### Assessment backend

```
PORT=
MONGO_URI=
JWT_SECRET=
COMPILER_BASE_URL=
COMPILER_API_KEY=
REDIS_URL=
```

### Job Portal

```
JOB_PORTAL_DATABASE_PATH=
JOB_PORTAL_RESUMES_PATH=
JOB_PORTAL_ALLOWED_ORIGINS=
```

### Gateway

```
PORT=8080
SUPABASE_URL=
SUPABASE_ANON_KEY=
UNIFIED_FRONTEND_URL=http://localhost:5173
BACKEND_CORE_URL=http://localhost:5000
JOB_PORTAL_API_URL=http://localhost:5050
PROJECT_C_API_URL=http://localhost:5030
RESUME_SCREENER_URL=http://localhost:8000
```

---

## 14. Testing

| Area | Command |
|------|---------|
| Frontend lint | `cd frontend && npm run lint` |
| AI review (pytest) | `cd backend && python -m pytest tests/ai_review -v` |
| Static analysis | `cd backend && python -m pytest tests/static_analysis -v` |
| Authority review | `cd backend && python -m pytest tests/authority_review -v` |
| Sandbox unit tests | `python -m pytest tests/sandbox/test_schemas.py tests/sandbox/test_languages.py tests/sandbox/test_harness.py -v` |
| Sandbox full (needs Docker + Redis) | `python -m pytest tests/sandbox -v` |
| Assessment JS/TS tests | `cd backend && npm test` (see `tests/assessments`) |
| InterviewX E2E | `cd backend/apps/interview/server && npm run test:all` |
| InterviewX single sprint | `npm run test:sprint9` … `test:sprint13` |
| Job Portal | `cd backend && python -m pytest apps/job-portal/api/tests -q` |
| Orchestrator | `cd backend && python -m pytest orchestrator/tests -v` |

---

## 15. Security Model

### Docker sandbox hardening (`backend/PROJECT_STATUS.md`)

Every code execution runs in a transient container with:

| Control | Implementation |
|---------|----------------|
| Network isolation | `network_mode="none"` |
| Privilege drop | `user="nobody"` |
| Capability drop | `cap_drop=["ALL"]` |
| No privilege escalation | `security_opt=["no-new-privileges:true"]` |
| Memory cap | `mem_limit=256m`, `memswap_limit=256m` |
| CPU quota | 1 core (100000/100000) |
| Timeout | 10 s, SIGKILL |
| Cleanup | Ephemeral volumes, container removal |
| Image whitelist | Server-controlled `languages.py` |
| Hidden tests | `expected_output` never returned to client |

Supported runtimes: Python 3.12, Node 20, GCC 13 (C++17), OpenJDK 17.

### Application security

- Helmet security headers, CORS allow-lists, express-rate-limit.
- JWT access/refresh with hashed refresh tokens; revoked-session support.
- bcrypt password hashing; PBKDF2 for the job portal.
- Server-only Supabase service-role key (never ship to client).
- File upload size/type validation (resumes, recordings, answer files).
- Role guards on employer/authority endpoints; candidate token scoping.

---

## 16. Current Status, Known Limitations & Conflicts

### Integration status

- The platform is a **work in progress**: each module still has its original codebase preserved, while the unified frontend and FastAPI/NestJS layers progressively absorb functionality.
- Some module UIs are **ported** into `frontend/src` (LogLense intern portal), others are **embedded/redirected** (assessment Vue apps).
- `backend/THOZHIL_INTEGRATION/PROJECT_STATUS.md` and `SESSION_CHECKPOINT.md` track the latest state.

### Known conflicts

| Conflict | Detail | Mitigation |
|----------|--------|------------|
| Port collisions | 5000/8000/3000/5173 claimed by multiple legacy apps | Use assigned ports in `PORTS.md`; gateway routes by path |
| Duplicate identity | Custom bearer tokens, role toggles, JWT, access codes | Converge on JWT + refresh + access codes |
| Multiple databases | Supabase, SQLite, MongoDB, Redis | Long-term single PostgreSQL target |
| Duplicate table names | `jobs`, `candidates` in several schemas | Namespacing/migration planned |
| Synthetic sessions | Gateway/login use mock sessions for some flows | Replace with real auth bridge (`AUTH_BRIDGE.md`) |
| In-memory intern data | Gateway holds `CANONICAL_INTERNS` decisions in memory | Move to persistent store |
| Frontend framework mix | React JSX, TSX, Vue 3, vanilla HTML | Standardise on React + TS |
| Mock AI fallbacks | `mock_provider.py`, local JSON DB, TF-IDF fallback | Replace with production providers as configured |

### Runtime fallbacks that exist by design

- InterviewX local JSON database when Supabase is unavailable.
- LogLense `mock_db.json` offline fallback.
- Resume screener TF-IDF engine when Gemini is unavailable.
- AI review mock provider for tests.
- Redis optional for assessment report caching.

---

## 17. Documentation Index

| Document | Contents |
|----------|----------|
| `frontend/README.md` | Platform architecture, routes, run instructions, Vite proxies |
| `backend/THOZHIL_INTEGRATION/PROJECT_REPORT.md` | Deep technical reference for all four modules (tech, APIs, models, conflicts) |
| `backend/THOZHIL_INTEGRATION/ARCHITECTURE_AUDIT.md` | Original architecture audit |
| `backend/THOZHIL_INTEGRATION/NEW_ARCHITECTURE.md` | Integration strategy & phases |
| `backend/THOZHIL_INTEGRATION/INTEGRATION_PLAN.md` | Step-by-step integration plan |
| `backend/THOZHIL_INTEGRATION/PORTS.md` | Canonical port map & gateway routing |
| `backend/THOZHIL_INTEGRATION/GATEWAY.md` | Gateway behaviour and endpoints |
| `backend/THOZHIL_INTEGRATION/AUTH_BRIDGE.md` | Planned auth unification |
| `backend/THOZHIL_INTEGRATION/MICROSERVICES_ARCHITECTURE.md` | Adapter/orchestrator contract |
| `backend/THOZHIL_INTEGRATION/DECISIONS.md` | Architecture decision record |
| `backend/THOZHIL_INTEGRATION/NX_MIGRATION.md` | Nx monorepo setup |
| `backend/THOZHIL_INTEGRATION/*_REPORT.md` | Verification and status reports |
| `backend/PROJECT_STATUS.md` | Sandbox + access-code implementation status |
| `backend/apps/interview/server/README.md` | InterviewX server setup & API |
| `backend/apps/interview/docs/` | API reference, architecture, UX issues |
| `backend/apps/job-portal/README.md` | Job Portal workflows, roles, API |
| `backend/apps/project-analysis/intern/ai-service/docs/` | AI service contract/architecture/workflow |
| `backend/assessment-platform/README.md` | How the three assessment projects fit together |
| `backend/assessment-platform/SETUP_AND_USAGE.md` | Setup details |
| `backend/orchestrator/README.md` | Pipeline endpoints & state machine |
| `backend/services/*/README.md` | Adapter contracts |
| `changes.md` | Frontend redesign spec, design tokens, glass system, and living changelog (authoritative over `scroll-spec.md`) |
| `docs/design-spec.md` | Original VLT-inspired visual design reference (motion section superseded by `changes.md`) |
| `docs/scroll-spec.md` | Legacy Lenis/GSAP scroll choreography spec (superseded by `changes.md`) |
| `docs/qa-report.md` | Performance audit & defects fixed |

---

## 18. Troubleshooting

### `Vite proxy error: ECONNREFUSED 127.0.0.1:5000`

The frontend proxies `/api` to the core backend on port 5000, which is not running. Start `cd backend && npm start` (or the relevant module).

### Port `5173` already in use

Another project or module is using 5173. Start with a different port:

```powershell
npm run dev -- --host 127.0.0.1 --port 5180 --strictPort
```

### PowerShell / `pwsh` access denied on Windows

If OpenCode (or another tool) fails with `failed to spawn ...WindowsApps\pwsh.exe: Access is denied`, enable the PowerShell app execution alias (Settings → Apps → Advanced app settings → App execution aliases) or point the tool's shell setting to `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`.

### Sandbox jobs stuck / Docker errors

- Ensure Docker Desktop is running and the daemon is reachable.
- Ensure Redis is running (`docker compose up redis`) for async mode.
- Check `DOCKER_HOST` and socket permissions.

### Prisma schema mismatch

```powershell
cd backend
npx prisma generate
npx prisma migrate dev
```

### Assessment backend cannot connect to MongoDB / compiler

Verify `MONGO_URI`, `COMPILER_BASE_URL`, and `COMPILER_API_KEY` in `assessment-backend/.env`.

### Supabase errors in InterviewX

The server falls back to a local JSON store when Supabase is unreachable — check `SUPABASE_URL` / `SUPABASE_SECRET_KEY` and bucket `resumes`.

---

## 19. License & Credits

- **License:** none declared in the repository (treat as private/proprietary unless the owner adds one).
- **Repository owner:** `Aaqi25` (`intern-vlt`).
- **Design system:** `changes.md` assessment-hall design system (ruled-grid `#f7fbff` paper, `#2f80ed` sky blue, blue-tinted glass with persisted **Reduce transparency** toggle, Manrope + JetBrains Mono), evolved from the earlier VLT reference (`docs/design-spec.md`).
- **Product name:** THOZHIL — Tamil for "work"/"employment".

---

*Generated as a complete project reference for the THOZHIL monorepo. If code changes, keep this file in sync — especially the directory tree, port map, and tech-stack sections.*
