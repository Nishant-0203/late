# 🎓 ExamPlatform - Next-Gen AI Examination System

Welcome to **ExamPlatform**, a production-ready, highly secure, and gamified online assessment platform built for modern education. Powered by **Google Gemini** (with OpenAI fallbacks), it brings intelligent test generation directly to your browser—all within a sleek, lightning-fast MERN stack architecture.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/react-18.2.0-61dafb)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![MongoDB](https://img.shields.io/badge/mongoose-8.0-green)
![Vite](https://img.shields.io/badge/vite-5.0-646cff)

---

## ✨ Key Features

We didn't just build another quiz app. We created an environment that is **fair**, **engaging**, and **smart**.

### 🤖 AI-Powered Autopilot
- **Instant Generation**: Generate up to 50 MCQ questions on *any topic* in seconds using Google Gemini API.
- **Dynamic Difficulty**: Tailor questions from easy to expert levels.
- **Self-Serve Practice**: Students can generate personalized mock exams on-demand without admin intervention.

### 🛡️ Iron-Clad Proctoring System
Our built-in security ensures academic integrity without requiring intrusive third-party software:
- **Focus & Fullscreen Tracking**: Detects when the exam window loses focus or exits fullscreen.
- **Tab Switch Detection**: Counts and restricts how many times a user switches tabs.
- **Anti-Cheat Measures**: Disables copy/paste and right-clicking. Auto-submits on repeated violations.

### 🏆 Gamified Learning
Keep students motivated and coming back for more:
- **Badge Engine**: Automatically awards merit badges (e.g., *Perfect Score*, *Week Warrior*) based on performance.
- **Global Leaderboards**: Real-time rankings with bronze, silver, and gold tiers.
- **Analytics Dashboard**: Beautiful trend graphs and category breakdowns to track improvement over time.

### 👨‍💼 Powerful Admin Tooling
- Effortlessly build out exams, bulk-import questions, or let AI do the heavy lifting.
- Oversee individual student performance histories, pass rates, and platform analytics at a glance.

---

## 🛠️ Tech Stack Ecosystem

### Client-Side
- **Framework:** React 18 & Vite
- **Styling & UI:** Tailwind CSS, Framer Motion, Lucide Icons
- **State Management & Data:** Zustand, Recharts, Axios
- **Routing:** React Router DOM

### Server-Side
- **Runtime & Framework:** Node.js, Express
- **Database:** MongoDB via Mongoose 8
- **Security:** Joi (Validation), Helmet, Express Rate Limit
- **AI Providers:** @google/generative-ai (Gemini), OpenAI SDK

---

## 🚀 Getting Started

Follow these steps to get a local development environment running.

### 1. Clone the Repository
```bash
git clone <repository-url> examplatform
cd examplatform
```

### 2. Environment Variables Configuration
To run the project locally, set up your variables. Create `.env` in both folders.

**`backend/.env`**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/examplatform
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
GEMINI_API_KEY=your_gemini_key
ALLOWED_ORIGINS=http://localhost:5173
ENABLE_PROCTORING=true
```

**`frontend/.env`**
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:5000
```

### 3. Start the Backend
```bash
cd backend
npm install
npm run dev # Starts strictly on http://localhost:5000
```

### 4. Start the Frontend
```bash
cd frontend
npm install
npm run dev # Starts roughly on http://localhost:5173
```

---

## 📂 Core Project Structure

A quick glance at how the workspace is structured conceptually:

```text
examplatform/
├── backend/
│   ├── src/
│   │   ├── controllers/   # App logic (Admin, AI, Exams, Dashboard)
│   │   ├── middlewares/   # Proctering checks, Auth barriers & Security
│   │   ├── models/        # Mongoose Schema Definitions (Users, Badges, etc)
│   │   └── routes/        # Main API Endpoints 
│   └── server.js          # App initialization entry point
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI (Forms, Exam Grids, Modals)
│   │   ├── pages/         # Full Views (Login, Dashboard, ExamAttempt)
│   │   ├── services/      # Axios API configuration & handlers
│   │   └── store/         # Zustand global states (UX & Exam data)
│   └── tailwind.config.js # Global theme variables
```

---

## 🤝 Contributing

Contributions are welcome! If you have ideas on how to make ExamPlatform even better—be it a new feature, a bug fix, or updated documentation—feel free to fork the repository and open a Pull Request.

## 📄 License

This project is licensed under the **MIT License**.

---
*Built with ❤️ for modern education.*
