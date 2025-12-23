# MCQ Quiz Platform - Backend

A production-ready backend for an MCQ-based Quiz/Exam Platform built with Node.js, Express.js, MongoDB, and Clerk authentication. Features AI-powered exam generation, comprehensive proctoring, real-time analytics, and gamification with badges.

## 🚀 Features

### Authentication & Authorization
- **Clerk Integration**: Secure authentication using Clerk
- **Role-based Access**: Admin and User roles with proper permissions
- **Session Management**: Token-based authentication with automatic user sync

### Admin Features
- Create, update, delete exams
- Add questions individually or in bulk
- Publish/unpublish exams
- View comprehensive analytics per exam
- Monitor user performance and attempts
- Manage proctoring settings

### User Features
- Browse available exams by category and difficulty
- Start exam attempts with auto-save
- Real-time proctoring enforcement
- View detailed results and performance
- Track progress with badges
- Comprehensive dashboard with analytics

### Exam Proctoring
- **Tab Switch Detection**: Tracks and limits tab switching
- **Fullscreen Enforcement**: Monitors fullscreen exits
- **Auto-submission**: Automatically submits exam after violation threshold
- **Copy-Paste Prevention**: Logs copy-paste attempts
- **Time Enforcement**: Auto-submit when time expires

### AI-Powered Features
- Generate exam questions using OpenAI
- Automatic difficulty assessment
- Mock question generation (fallback when no API key)
- Category-based question templates

### Gamification
- **Badge System**: Automatic badge awarding based on achievements
- **Progress Tracking**: Real-time progress toward badges
- **Leaderboard Ready**: Rank calculation for each exam
- **Statistics Dashboard**: Comprehensive performance analytics

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB (local or Atlas)
- Clerk account (for authentication)
- OpenAI API key (optional, for AI features)

## 🛠️ Installation

### 1. Clone or extract the project

```bash
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Edit `.env` with your actual credentials:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/quiz-platform
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/quiz-platform

# Clerk Authentication
CLERK_PUBLISHABLE_KEY=pk_test_your_actual_key
CLERK_SECRET_KEY=sk_test_your_actual_key

# OpenAI (optional)
OPENAI_API_KEY=sk-your-actual-openai-key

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

### 4. Clerk Setup

#### Get Clerk Keys:
1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application
3. Copy the Publishable Key and Secret Key
4. Add them to your `.env` file

#### Configure User Roles in Clerk:
1. Go to your Clerk application settings
2. Navigate to "User & Authentication" → "Metadata"
3. Add a public metadata field called `role` with values: `admin` or `user`
4. When creating users, set their role in the public metadata:
   ```json
   {
     "role": "admin"
   }
   ```

## 🎯 Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT).

## 📡 API Endpoints

### Health Check
```
GET /health
GET /
```

### Admin Routes (`/api/admin`)
**All require admin role**

- `POST /exams` - Create exam
- `PUT /exams/:examId` - Update exam
- `DELETE /exams/:examId` - Delete exam
- `PATCH /exams/:examId/publish` - Publish/unpublish exam
- `POST /exams/:examId/questions` - Add question
- `POST /exams/:examId/questions/bulk` - Add multiple questions
- `PUT /questions/:questionId` - Update question
- `DELETE /questions/:questionId` - Delete question
- `GET /exams/:examId/analytics` - Get exam analytics
- `GET /users` - Get all users
- `GET /users/:userId/performance` - Get user performance

### Exam Routes (`/api/exams`)
**All require authentication**

- `GET /` - Get all exams (with filters)
- `GET /categories` - Get available categories
- `GET /:examId` - Get exam details

### Attempt Routes (`/api/attempts`)
**All require authentication**

- `POST /start/:examId` - Start exam attempt
- `PUT /:attemptId/answer` - Save answer (auto-save)
- `POST /:attemptId/submit` - Submit exam
- `POST /violation` - Log proctoring violation
- `GET /:attemptId/result` - Get attempt result
- `GET /history` - Get attempt history

### Dashboard Routes (`/api/dashboard`)
**All require authentication**

- `GET /` - Get user dashboard
- `GET /stats` - Get detailed statistics
- `GET /badges` - Get user badges

### AI Routes (`/api/ai`)
**All require admin role**

- `POST /generate-exam` - Generate exam with AI
- `POST /analyze-question` - Analyze question difficulty

## 🔐 Authentication Flow (Frontend Integration)

### How to Integrate with Frontend

1. **Install Clerk in your frontend**:
   ```bash
   npm install @clerk/clerk-react
   # or for Next.js:
   npm install @clerk/nextjs
   ```

2. **Wrap your app with ClerkProvider**:
   ```jsx
   import { ClerkProvider } from '@clerk/clerk-react';
   
   <ClerkProvider publishableKey={process.env.REACT_APP_CLERK_PUBLISHABLE_KEY}>
     <App />
   </ClerkProvider>
   ```

3. **Get the session token and make API calls**:
   ```jsx
   import { useAuth } from '@clerk/clerk-react';
   
   function ExamComponent() {
     const { getToken } = useAuth();
     
     const fetchExams = async () => {
       const token = await getToken();
       
       const response = await fetch('http://localhost:5000/api/exams', {
         headers: {
           'Authorization': `Bearer ${token}`,
           'Content-Type': 'application/json',
         },
       });
       
       const data = await response.json();
       return data;
     };
   }
   ```

4. **Set user role in Clerk**:
   - Admin users: Set `publicMetadata.role = "admin"`
   - Regular users: Set `publicMetadata.role = "user"` or leave empty (defaults to user)

## 📊 Database Models

### User
- Clerk ID, name, email, role
- Statistics (total exams, average score, etc.)
- Badges array

### Exam
- Title, description, category, difficulty
- Duration, marks, negative marking
- Start/end times, publish status
- Proctoring settings
- Analytics

### Question
- Exam reference
- Question text, options (A, B, C, D)
- Correct option, explanation
- Marks, difficulty

### ExamAttempt
- User and exam references
- Answers array with correctness
- Score, percentage, rank
- Proctoring violations
- Status (in-progress, completed, auto-submitted)

### Badge
- Name, description, icon
- Condition and threshold
- Rarity, points

## 🎮 Proctoring System

### Violation Types
1. **Tab Switch**: When user switches to another tab/window
2. **Fullscreen Exit**: When user exits fullscreen mode
3. **Copy-Paste**: When user attempts to copy/paste

### Violation Flow
1. Frontend detects violation
2. POST to `/api/attempts/violation` with:
   ```json
   {
     "attemptId": "...",
     "violationType": "tab-switch",
     "message": "User switched tabs"
   }
   ```
3. Backend tracks violation count
4. After threshold (default: 2), warns user
5. After 3rd violation, auto-submits exam

### Frontend Integration Example
```javascript
// Detect tab switch
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) {
    await fetch('/api/attempts/violation', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        attemptId: currentAttemptId,
        violationType: 'tab-switch',
        message: 'User switched tabs',
      }),
    });
  }
});

// Detect fullscreen exit
document.addEventListener('fullscreenchange', async () => {
  if (!document.fullscreenElement) {
    await fetch('/api/attempts/violation', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        attemptId: currentAttemptId,
        violationType: 'fullscreen-exit',
        message: 'User exited fullscreen',
      }),
    });
  }
});
```

## 🤖 AI Exam Generation

### With OpenAI API Key
```bash
POST /api/ai/generate-exam
Authorization: Bearer <token>

{
  "category": "programming",
  "difficulty": "medium",
  "numberOfQuestions": 10,
  "topic": "JavaScript Arrays"
}
```

### Without API Key
Falls back to mock question generation with predefined templates.

## 🏆 Badge System

Badges are automatically awarded when users meet conditions:

- **First Step**: Complete 1 exam
- **Novice Scholar**: Complete 5 exams
- **Expert**: Complete 20 exams
- **High Achiever**: Average score ≥ 80%
- **Perfect Score**: Score 100% once
- **Perfectionist**: Score 100% in 5 exams
- **Consistent Performer**: Pass 10 exams
- **Week Warrior**: 7-day streak

New badges are automatically checked and awarded after each exam submission.

## 🔧 Configuration

### Negative Marking
Configure per exam:
```json
{
  "negativeMarking": {
    "enabled": true,
    "marksPerWrong": 0.25
  }
}
```

### Exam Settings
```json
{
  "settings": {
    "shuffleQuestions": true,
    "shuffleOptions": true,
    "showResultImmediately": true,
    "allowReview": true,
    "requireFullscreen": true,
    "preventTabSwitch": true,
    "preventCopyPaste": true,
    "maxAttempts": 1
  }
}
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod` or check Atlas connection
- Verify MONGODB_URI in `.env`
- Check network connectivity for Atlas

### Clerk Authentication Errors
- Verify Clerk keys are correct
- Ensure keys match the environment (test vs production)
- Check that user has `publicMetadata.role` set

### CORS Errors
- Add your frontend URL to `ALLOWED_ORIGINS` in `.env`
- Ensure frontend sends credentials correctly

### OpenAI API Errors
- Verify API key is valid
- Check OpenAI account has credits
- System falls back to mock questions automatically

## 📝 Example Requests

### Create Exam (Admin)
```bash
POST http://localhost:5000/api/admin/exams
Authorization: Bearer <clerk-token>
Content-Type: application/json

{
  "title": "JavaScript Fundamentals",
  "description": "Test your JS knowledge",
  "category": "programming",
  "difficulty": "medium",
  "duration": 60,
  "totalMarks": 100,
  "passingMarks": 40,
  "startTime": "2024-01-01T10:00:00Z",
  "endTime": "2024-12-31T23:59:59Z",
  "negativeMarking": {
    "enabled": true,
    "marksPerWrong": 0.25
  }
}
```

### Start Exam (User)
```bash
POST http://localhost:5000/api/attempts/start/EXAM_ID
Authorization: Bearer <clerk-token>
```

### Submit Exam (User)
```bash
POST http://localhost:5000/api/attempts/ATTEMPT_ID/submit
Authorization: Bearer <clerk-token>
```

## 🚀 Deployment

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use MongoDB Atlas URI
- Update `ALLOWED_ORIGINS` with production domain
- Secure Clerk keys (use production keys)

### Recommended Hosting
- **Backend**: Railway, Render, Heroku, AWS, DigitalOcean
- **Database**: MongoDB Atlas
- **Frontend**: Vercel, Netlify

## 📄 License

MIT

## 🤝 Support

For issues or questions, please refer to the Clerk documentation for authentication issues, or MongoDB documentation for database issues.

---

**Built with ❤️ using Node.js, Express.js, MongoDB, and Clerk**
