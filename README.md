# 🎓 ExamPlatform — AI-Powered Quiz & Examination System

A production-ready, full-stack online examination platform built with the **MERN stack**. Features AI-powered exam generation via Google Gemini, advanced real-time proctoring, comprehensive analytics, gamification with badges and leaderboards, and a polished dark-themed UI.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-61dafb)
![MongoDB](https://img.shields.io/badge/mongoose-8.0-green)
![Vite](https://img.shields.io/badge/vite-5.0-646cff)

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Database Models](#-database-models)
- [Proctoring System](#-proctoring-system)
- [Badge System](#-badge-system)
- [AI Exam Generation](#-ai-exam-generation)
- [User Roles & Permissions](#-user-roles--permissions)
- [Design System](#-design-system)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [License](#-license)

---

## ✨ Features

### 🤖 AI-Powered Exam Generation
- Generate complete MCQ exams on **any topic** using **Google Gemini AI** (free tier supported)
- Fallback to **OpenAI** if Gemini is unavailable; automatic mock generation if neither is configured
- Customize topic, difficulty (easy / medium / hard / expert), and number of questions (1–50)
- **AI Practice Mode** — students can instantly generate a personalized practice exam without admin involvement
- Auto-calculated marks per question based on total marks and question count

### 🔒 Advanced Exam Proctoring
- **Fullscreen Enforcement** — exam auto-locks if fullscreen is exited
- **Tab Switch Detection** — tracks and counts every tab/window switch
- **Window Blur Detection** — detects when the exam window loses focus
- **Copy/Paste & Right-Click Prevention** — disabled during active exam
- **Violation Threshold System** — warning on 1st/2nd violation; auto-submission on 3rd
- **Auto-save Progress** — every answer saved to the backend in real time
- **Auto-submit on Timeout** — timer expiry triggers automatic submission
- Configurable limits (`MAX_TAB_SWITCHES`, `MAX_FULLSCREEN_EXITS`) via environment variables

### 👨‍💼 Admin Panel
- Create, edit, and delete exams with full settings control
- Add questions one by one or via **bulk import**
- **Publish / Unpublish** exams with a single toggle
- Per-exam analytics: score distributions, pass rates, average scores, attempt counts
- View all users and their individual performance history
- AI-assisted exam creation directly from the admin panel

### 🎯 Student Dashboard
- Personalized stats: total exams, pass rate, average score, highest score
- **Score trend graph** (Recharts) showing last 10 completed attempts
- **Category-wise performance** breakdown
- Upcoming exams list with scheduled start times
- In-progress attempt tracking
- Recent exam history with pass/fail status indicators

### 🏆 Gamification & Leaderboard
- **Badge Engine** — automatically awards badges after every submission based on configurable conditions
- **Global Leaderboard** — ranked list with gold/silver/bronze medal icons and personal rank highlighted
- Progress indicators showing how close a user is to earning the next badge tier

### 🛡️ Security & Performance
- **Helmet** HTTP security headers
- **express-rate-limit** — configurable rate limiting (separate dev/prod limits)
- **CORS** with strict allowed-origins whitelist
- **Joi** schema validation on all incoming request bodies
- **Winston** structured logging (pretty in dev, JSON combined in prod)
- **ErrorBoundary** component on the frontend for graceful error handling
- Async code-splitting with `AsyncComponent` utility for optimized bundle loading
- Environment variable validation at startup via `envValidator`

---

## 🛠️ Tech Stack

### Frontend

| Package | Version | Purpose |
|---|---|---|
| React | 18.2.0 | UI library |
| Vite | 5.0.x | Build tool & dev server |
| Tailwind CSS | 3.4.x | Utility-first styling |
| Framer Motion | 11.x | Animations & transitions |
| Zustand | 4.5.x | Lightweight state management |
| React Router DOM | 6.21.x | Client-side routing |
| Recharts | 2.10.x | Charts & data visualization |
| Axios | 1.6.x | HTTP client with auth interceptors |
| Clerk React | 4.30.x | Authentication & user management |
| Lucide React | 0.311.x | Icon library |
| date-fns | 4.x | Date formatting utilities |

### Backend

| Package | Version | Purpose |
|---|---|---|
| Node.js | ≥ 18.0.0 | Runtime |
| Express | 4.18.x | Web framework |
| Mongoose | 8.0.x | MongoDB ODM |
| Clerk SDK (Node) | 4.13.x | Auth token verification |
| @google/generative-ai | 0.24.x | Google Gemini AI integration |
| OpenAI | 4.20.x | OpenAI fallback AI integration |
| Joi | 17.x | Request validation |
| Helmet | 7.x | Security headers |
| express-rate-limit | 7.x | Rate limiting |
| Morgan | 1.10.x | HTTP request logging |
| Winston | 3.11.x | Structured application logging |
| dotenv | 16.x | Environment variable loading |

---

## 📂 Project Structure

```
examplatform/
├── README.md
│
├── backend/
│   ├── package.json
│   └── src/
│       ├── server.js                ← HTTP server entry point
│       ├── app.js                   ← Express app factory (middleware, routes)
│       ├── config/
│       │   ├── clerk.js             ← Clerk client initialization
│       │   ├── constants.js         ← App-wide constants (rate limits, HTTP codes)
│       │   └── db.js                ← MongoDB connection
│       ├── controllers/
│       │   ├── admin.controller.js  ← Exam/question/user management
│       │   ├── ai.controller.js     ← Gemini & OpenAI exam generation
│       │   ├── attempt.controller.js← Start, answer, submit, violations
│       │   ├── dashboard.controller.js ← Dashboard stats & analytics
│       │   ├── exam.controller.js   ← Public exam listing & details
│       │   └── user.controller.js   ← User profile & role selection
│       ├── middlewares/
│       │   ├── requireAuth.js       ← Clerk token verification
│       │   ├── requireAdmin.js      ← Admin role guard
│       │   ├── examSecurity.js      ← Proctoring enforcement
│       │   └── validate.js          ← Joi schema validation
│       ├── models/
│       │   ├── User.js              ← User profile, stats, badges
│       │   ├── Exam.js              ← Exam schema with settings
│       │   ├── Question.js          ← MCQ question schema
│       │   ├── ExamAttempt.js       ← Attempt with answers & violations
│       │   └── Badge.js             ← Badge definitions
│       ├── routes/
│       │   ├── admin.routes.js
│       │   ├── ai.routes.js
│       │   ├── attempt.routes.js
│       │   ├── dashboard.routes.js
│       │   ├── exam.routes.js
│       │   └── user.routes.js
│       └── utils/
│           ├── badgeEngine.js       ← Auto badge awarding logic
│           ├── scoreCalculator.js   ← Score & rank computation
│           ├── pagination.js        ← Offset pagination helper
│           ├── errors.js            ← Custom AppError class
│           ├── envValidator.js      ← Startup env validation
│           └── logger.js            ← Winston logger setup
│
└── frontend/
    ├── index.html
    ├── vite.config.js               ← Path aliases & proxy config
    ├── tailwind.config.js           ← Dark-mode design system
    ├── postcss.config.js
    ├── package.json
    └── src/
        ├── main.jsx                 ← React entry point
        ├── App.jsx                  ← ClerkProvider root
        ├── router.jsx               ← Route definitions
        ├── index.css
        ├── assets/
        │   ├── branding/
        │   ├── icons/
        │   └── illustrations/
        ├── components/
        │   ├── common/
        │   │   ├── Navbar.jsx       ← Navigation with Clerk user menu
        │   │   ├── Footer.jsx
        │   │   ├── Loader.jsx       ← Full-screen & inline loaders
        │   │   ├── ProtectedRoute.jsx ← Role-based route guard
        │   │   ├── Notification.jsx ← Toast notification system
        │   │   └── ErrorBoundary.jsx← Graceful error fallback UI
        │   ├── dashboard/
        │   │   ├── StatCard.jsx
        │   │   ├── ScoreGraph.jsx   ← Recharts line graph
        │   │   ├── RecentExams.jsx
        │   │   └── BadgeGrid.jsx
        │   ├── exam/
        │   │   ├── ExamCard.jsx
        │   │   ├── Question.jsx     ← MCQ display component
        │   │   ├── Timer.jsx        ← Countdown with color warnings
        │   │   ├── WarningModal.jsx ← Proctoring violation alert
        │   │   └── SubmitModal.jsx  ← Confirm submission dialog
        │   └── admin/
        │       ├── CreateExamForm.jsx ← Multi-step exam creation wizard
        │       ├── QuestionEditor.jsx
        │       └── ExamAnalytics.jsx ← Charts & metrics
        ├── pages/
        │   ├── Home.jsx             ← Public landing page
        │   ├── Login.jsx            ← Clerk SignIn
        │   ├── Register.jsx         ← Clerk SignUp
        │   ├── RoleSelection.jsx    ← Post-signup role picker
        │   ├── Dashboard.jsx        ← Student dashboard
        │   ├── Exams.jsx            ← Exam browser with filters
        │   ├── ExamAttempt.jsx      ← Full proctored exam interface
        │   ├── Result.jsx           ← Detailed score & answer review
        │   ├── AIPractice.jsx       ← Student AI exam generator
        │   ├── Leaderboard.jsx      ← Global rankings
        │   ├── AdminPanel.jsx       ← Admin dashboard
        │   └── NotFound.jsx         ← 404 page
        ├── services/
        │   ├── api.js               ← Axios instance + Clerk token interceptor
        │   ├── exam.service.js
        │   ├── attempt.service.js
        │   ├── dashboard.service.js
        │   ├── ai.service.js
        │   └── admin.service.js
        ├── hooks/
        │   ├── useAuthRole.js       ← Role checking hook
        │   ├── useFullscreen.js     ← Fullscreen enforcement
        │   ├── useTabSwitch.js      ← Tab/window switch detection
        │   ├── useTimer.js          ← Exam countdown timer
        │   ├── useExamSecurity.js   ← Copy/paste & right-click blocking
        │   └── usePerformance.js    ← Performance metrics hook
        ├── store/
        │   ├── examStore.js         ← Exam state (Zustand)
        │   └── uiStore.js           ← UI notifications (Zustand)
        ├── config/
        │   └── constants.js
        ├── styles/
        │   └── theme.js             ← Color system & design tokens
        └── utils/
            └── AsyncComponent.jsx   ← Lazy-load wrapper for code splitting
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm** 9+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Clerk** account → [clerk.com](https://clerk.com)
- **Google Gemini API key** (free) → [ai.google.dev](https://ai.google.dev)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd examplatform
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Configure Environment Variables

Create `backend/.env` and `frontend/.env` — see the [Environment Variables](#-environment-variables) section below.

### 5. Start Development Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Starts on http://localhost:5173
```

---

## 🔑 Environment Variables

### `backend/.env`

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/examplatform
# Atlas: mongodb+srv://<user>:<pass>@cluster.mongodb.net/examplatform

# Clerk Authentication
CLERK_PUBLISHABLE_KEY=pk_test_your_key
CLERK_SECRET_KEY=sk_test_your_key

# AI Providers (Gemini used first — it's free; OpenAI is the fallback)
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=sk-your_openai_key        # optional

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Proctoring
ENABLE_PROCTORING=true
MAX_TAB_SWITCHES=2
MAX_FULLSCREEN_EXITS=2
```

### `frontend/.env`

```env
# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key

# Backend API
VITE_API_URL=http://localhost:5000

# App Config (optional)
VITE_APP_NAME=ExamPlatform
VITE_APP_URL=http://localhost:5173
```

---

## 📡 API Reference

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API info |
| GET | `/health` | Health check |

### Exams — `/api/exams` *(auth required)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List published exams (filters & pagination) |
| GET | `/categories` | Get all available categories |
| GET | `/:examId` | Get exam details |

### Attempts — `/api/attempts` *(auth required)*

| Method | Endpoint | Description |
|---|---|---|
| POST | `/start/:examId` | Start an exam attempt |
| PUT | `/:attemptId/answer` | Auto-save a single answer |
| POST | `/:attemptId/submit` | Submit exam |
| POST | `/violation` | Log a proctoring violation |
| GET | `/:attemptId/result` | Get attempt result & answer review |
| GET | `/history` | Get user's attempt history |

### Dashboard — `/api/dashboard` *(auth required)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Full dashboard (stats, recent exams, upcoming) |
| GET | `/stats` | Detailed performance statistics |
| GET | `/badges` | User badges & progress toward next tier |
| GET | `/leaderboard` | Global leaderboard with user's rank |

### Admin — `/api/admin` *(admin role required)*

| Method | Endpoint | Description |
|---|---|---|
| POST | `/exams` | Create exam |
| PUT | `/exams/:examId` | Update exam |
| DELETE | `/exams/:examId` | Delete exam |
| PATCH | `/exams/:examId/publish` | Toggle publish status |
| POST | `/exams/:examId/questions` | Add a single question |
| POST | `/exams/:examId/questions/bulk` | Bulk add questions |
| PUT | `/questions/:questionId` | Update question |
| DELETE | `/questions/:questionId` | Delete question |
| GET | `/exams/:examId/analytics` | Exam analytics |
| GET | `/users` | List all users |
| GET | `/users/:userId/performance` | User performance details |

### AI — `/api/ai` *(admin role required)*

| Method | Endpoint | Description |
|---|---|---|
| POST | `/generate-exam` | Generate a full exam with AI |
| POST | `/generate-practice` | Generate student practice questions |
| POST | `/analyze-question` | Analyze a question's difficulty |

### Users — `/api/users` *(auth required)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/me` | Get own profile |
| PATCH | `/me/role` | Set role after registration |

---

## 🗄️ Database Models

### User
- `clerkId`, `name`, `email`, `role` (`admin` | `user`)
- `stats`: `totalExams`, `passedExams`, `averageScore`, `highestScore`, `totalPoints`
- `badges`: array of Badge references

### Exam
- `title`, `description`, `category`, `difficulty`
- `duration` (minutes), `totalMarks`, `passingMarks`
- `startTime`, `endTime`, `isPublished`
- `negativeMarking`: `{ enabled, marksPerWrong }`
- `settings`: `shuffleQuestions`, `shuffleOptions`, `showResultImmediately`, `allowReview`, `requireFullscreen`, `preventTabSwitch`, `preventCopyPaste`, `maxAttempts`

### Question
- `examId` (reference), `questionText`
- `options`: `{ A, B, C, D }`
- `correctOption`, `explanation`, `marks`, `difficulty`

### ExamAttempt
- `userId`, `examId` (references)
- `answers`: array of `{ questionId, selectedOption, isCorrect }`
- `score`, `percentage`, `rank`, `isPassed`
- `violations`: array of `{ type, timestamp, message }`
- `status`: `in-progress` | `completed` | `auto-submitted`
- `startedAt`, `submittedAt`

### Badge
- `name`, `description`, `icon`, `rarity`, `points`
- `condition`: `{ type, threshold }`
- `isActive`

---

## 🎮 Proctoring System

### Violation Types

| Type | Trigger |
|---|---|
| `tab-switch` | User switches to another tab or window |
| `fullscreen-exit` | User exits fullscreen mode |
| `copy-paste` | User attempts to copy or paste |
| `window-blur` | Exam window loses focus |

### Violation Flow

1. Frontend hook (`useTabSwitch`, `useFullscreen`, `useExamSecurity`) detects the event
2. `POST /api/attempts/violation` is called with the attempt ID and violation type
3. Backend increments the violation counter on the attempt document
4. **1st violation** → warning modal shown, exam continues
5. **2nd violation** → final warning shown
6. **3rd violation** → exam is **auto-submitted** immediately

### Exam Security Settings (per-exam)

```json
{
  "settings": {
    "requireFullscreen": true,
    "preventTabSwitch": true,
    "preventCopyPaste": true,
    "shuffleQuestions": true,
    "shuffleOptions": true,
    "showResultImmediately": true,
    "allowReview": true,
    "maxAttempts": 1
  }
}
```

---

## 🏆 Badge System

Badges are checked and awarded automatically after every exam submission via the `badgeEngine`.

| Badge | Condition |
|---|---|
| **First Step** | Complete 1 exam |
| **Novice Scholar** | Complete 5 exams |
| **Dedicated Learner** | Complete 20 exams |
| **High Achiever** | Average score ≥ 80% |
| **Perfect Score** | Score 100% on any exam |
| **Perfectionist** | Score 100% on 5 exams |
| **Consistent Performer** | Pass 10 exams |
| **Week Warrior** | Maintain a 7-day exam streak |

Badge conditions are stored in the `Badge` MongoDB collection — fully configurable without code changes.

---

## 🤖 AI Exam Generation

The AI controller uses a tiered fallback strategy:

```
1. Google Gemini API (free)  →  used if GEMINI_API_KEY is set
2. OpenAI API                →  used if OPENAI_API_KEY is set
3. Mock question templates   →  always available as final fallback
```

### Admin: Generate an Exam

```bash
POST /api/ai/generate-exam
Authorization: Bearer <clerk-token>
Content-Type: application/json

{
  "topic": "JavaScript Closures",
  "category": "programming",
  "difficulty": "medium",
  "numberOfQuestions": 10,
  "totalMarks": 100,
  "passingMarks": 40
}
```

### Students: AI Practice Mode

Students navigate to **AI Practice** (`/ai-practice`), enter any topic, pick a difficulty and question count, and a practice exam is instantly generated and started — no admin action required.

---

## 👤 User Roles & Permissions

Roles are stored in Clerk public metadata (`publicMetadata.role`).

| Permission | Student (`user`) | Admin (`admin`) |
|---|---|---|
| Browse & attempt exams | ✅ | ✅ |
| View own results | ✅ | ✅ |
| Use AI Practice mode | ✅ | ✅ |
| View leaderboard | ✅ | ✅ |
| Create / edit exams | ❌ | ✅ |
| Manage questions | ❌ | ✅ |
| Generate AI exams | ❌ | ✅ |
| View all user analytics | ❌ | ✅ |

### Setting a Role in Clerk

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/) → **Users**
2. Select a user → **Metadata** tab
3. Set **Public Metadata**:
   ```json
   { "role": "admin" }
   ```
   Use `"user"` or omit the field for students.

---

## 🎨 Design System

| Token | Value |
|---|---|
| Primary | Indigo `#6366f1` |
| Background (deep) | `#020617` |
| Background (surface) | `#0f172a` |
| Surface card | `#1e293b` |
| Success | Green `#22c55e` |
| Warning | Yellow `#eab308` |
| Error | Red `#ef4444` |
| Font | Inter (sans-serif) |
| Monospace | JetBrains Mono |

Dark mode is the default. Tailwind's `dark:` variant is used throughout.

---

## 🚀 Deployment

### Backend

Recommended: **Railway**, **Render**, **Heroku**, **DigitalOcean**

Key production env values:
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...   # Atlas URI
ALLOWED_ORIGINS=https://yourdomain.com
# Use Clerk production keys
```

### Frontend

Recommended: **Vercel**, **Netlify**

```bash
npm run build   # outputs to dist/
```

Set all `VITE_*` environment variables in the platform dashboard.

### Production Checklist

- [ ] All `.env` values updated to production keys
- [ ] Clerk production domain configured
- [ ] HTTPS enabled on both frontend and backend
- [ ] CORS `ALLOWED_ORIGINS` updated to production domain
- [ ] MongoDB Atlas IP whitelist / network access configured
- [ ] Proctoring tested on Chrome/Edge (best Fullscreen API support)
- [ ] Rate limits tuned for expected traffic

---

## 🐛 Troubleshooting

| Problem | Solution |
|---|---|
| MongoDB connection fails | Verify `MONGODB_URI`; ensure `mongod` is running or Atlas cluster is reachable |
| Clerk auth errors | Check `CLERK_SECRET_KEY` (backend) and `VITE_CLERK_PUBLISHABLE_KEY` (frontend); confirm test vs production keys |
| CORS errors in browser | Add the frontend origin to `ALLOWED_ORIGINS` in `backend/.env` |
| AI generation fails | Verify `GEMINI_API_KEY`; the system auto-falls back to mock questions |
| Fullscreen not working | Use Chrome or Edge; Safari has limited Fullscreen API support |
| Rate limit `429` errors | Increase `RATE_LIMIT_MAX_REQUESTS` in `backend/.env` |
| Exam auto-submits unexpectedly | Check `MAX_TAB_SWITCHES` / `MAX_FULLSCREEN_EXITS` settings and browser focus behavior |

---

## 🤝 Contributing

Contributions are welcome. Please open an issue first to discuss what you would like to change, then submit a Pull Request.

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 🙏 Acknowledgments

- [Clerk](https://clerk.com) — Authentication made simple
- [Google Gemini AI](https://ai.google.dev) — Free tier AI capabilities
- [MongoDB Atlas](https://www.mongodb.com/atlas) — Managed cloud database
- [Tailwind CSS](https://tailwindcss.com) — Utility-first CSS framework
- [Recharts](https://recharts.org) — Composable React chart library

---

*Built with ❤️ for modern education*
