# 🎓 ExamPlatform - AI-Powered Quiz & Examination System

A modern, full-stack online examination platform featuring AI-powered exam generation, advanced proctoring, real-time analytics, and gamification. Built with the MERN stack and powered by Google Gemini AI.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-61dafb)

## ✨ Features

### 🤖 AI-Powered Exam Generation
- Generate custom MCQ exams using Google Gemini AI
- Customize topic, difficulty, and question count
- Intelligent question and answer generation

### 🔒 Advanced Exam Security
- **Fullscreen Enforcement**: Auto-lock when fullscreen is exited
- **Tab Switch Detection**: Track and limit tab switching attempts
- **Real-time Proctoring**: Monitor violations during exam attempts
- **Auto-save Progress**: Never lose your answers

### 👨‍💼 Admin Dashboard
- Create and manage exams with bulk question import
- Comprehensive analytics and performance tracking
- User management and attempt monitoring
- Publish/unpublish exams with ease

### 🎯 Student Experience
- Browse exams by category and difficulty
- Real-time timer with auto-submit
- Instant results with detailed breakdowns
- Performance tracking and score trends

### 🏆 Gamification
- Earn badges for achievements
- Leaderboard rankings
- Progress tracking and analytics

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Zustand** - State management
- **React Router** - Client-side routing
- **Recharts** - Data visualization

### Backend
- **Node.js & Express** - Server runtime and framework
- **MongoDB & Mongoose** - Database and ODM
- **Clerk** - Authentication and user management
- **Google Gemini AI** - AI exam generation
- **Helmet & CORS** - Security middleware
- **Morgan** - HTTP request logging

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MongoDB database
- Clerk account ([clerk.com](https://clerk.com))
- Google AI API key ([ai.google.dev](https://ai.google.dev))

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd late
```

2. **Backend Setup**
```bash
cd backend
npm install
```

Create `.env` file in backend directory:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
GOOGLE_API_KEY=your_google_api_key
NODE_ENV=development
```

3. **Frontend Setup**
```bash
cd frontend
npm install
```

Create `.env` file in frontend directory:
```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:5000/api
```

4. **Run the Application**

Start backend server:
```bash
cd backend
npm run dev
```

Start frontend development server:
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` to access the application.

## 📂 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/        # MongoDB schemas
│   │   ├── routes/        # API routes
│   │   ├── middlewares/   # Auth & security
│   │   ├── utils/         # Helper functions
│   │   └── config/        # Configuration files
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/    # Reusable UI components
    │   ├── pages/         # Page components
    │   ├── services/      # API integration
    │   ├── hooks/         # Custom React hooks
    │   ├── store/         # State management
    │   └── styles/        # Theme configuration
    └── package.json
```

## 🎮 Usage

### For Students
1. **Sign Up/Login** using Clerk authentication
2. **Browse Exams** on the Exams page
3. **Start an Exam** - enter fullscreen mode
4. **Answer Questions** - progress auto-saves
5. **Submit** and view instant results
6. **Track Progress** on your dashboard

### For Admins
1. **Access Admin Panel** after role assignment
2. **Create Exams** manually or use AI generation
3. **Add Questions** individually or in bulk
4. **Monitor Analytics** for each exam
5. **Manage Users** and view attempts

## 🔑 Key Endpoints

### Authentication
- `POST /api/clerk/webhook` - Clerk user sync

### Exams
- `GET /api/exams` - List all published exams
- `POST /api/exams` - Create exam (admin)
- `GET /api/exams/:id` - Get exam details

### Attempts
- `POST /api/attempts/start` - Start exam attempt
- `PATCH /api/attempts/:id/answer` - Save answer
- `POST /api/attempts/:id/submit` - Submit exam

### AI
- `POST /api/ai/generate-exam` - Generate AI exam
- `POST /api/ai/generate-practice` - Generate practice questions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Clerk](https://clerk.com) for authentication
- [Google Gemini AI](https://ai.google.dev) for AI capabilities
- [Tailwind CSS](https://tailwindcss.com) for styling

---

**Built with ❤️ for modern education**
  