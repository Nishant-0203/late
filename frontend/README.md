# ExamPlatform Frontend

Professional online examination platform built with React, Vite, and Tailwind CSS.

## 🎯 Features

- **Secure Exam Environment**: Fullscreen mode, tab detection, proctoring
- **AI-Powered**: Generate exams using Google Gemini AI
- **Role-Based Access**: Admin and Student dashboards
- **Advanced Analytics**: Score trends, performance tracking
- **Gamification**: Badges, leaderboards
- **Real-time Timer**: Synchronized exam timer
- **MCQ Interface**: Clean, distraction-free question interface

## 📋 Prerequisites

- Node.js 18+ and npm
- Backend server running on `http://localhost:5000`
- Clerk account for authentication

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Setup

Create `.env` file in the frontend root:

```env
# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE

# Backend API
VITE_API_URL=http://localhost:5000

# App Config
VITE_APP_NAME=ExamPlatform
VITE_APP_URL=http://localhost:3000
```

### 3. Configure Clerk

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application
3. Get your Publishable Key
4. Add to `.env` as `VITE_CLERK_PUBLISHABLE_KEY`

#### Set User Roles in Clerk:

1. Go to Clerk Dashboard → Users
2. Select a user
3. Click "Metadata" tab
4. Add to Public Metadata:
   ```json
   {
     "role": "admin"
   }
   ```
   (Use `"user"` for students)

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── assets/           # Static assets
│   ├── components/
│   │   ├── common/       # Reusable components (Navbar, Footer, Loader)
│   │   ├── dashboard/    # Dashboard components (Stats, Graphs, Badges)
│   │   ├── exam/         # Exam components (Question, Timer, Modals)
│   │   └── admin/        # Admin panel components
│   ├── pages/            # Page components
│   ├── services/         # API service layer
│   ├── hooks/            # Custom React hooks
│   ├── store/            # Zustand state management
│   ├── App.jsx           # Main app component
│   └── main.jsx          # Entry point
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## 🔐 Authentication Flow

1. User signs in via Clerk
2. Clerk redirects to `/dashboard` or `/admin` based on role
3. API requests automatically include Clerk session token
4. Backend validates token and checks role permissions

## 🎨 Design System

### Colors
- **Primary**: Indigo (#6366f1)
- **Background**: Dark (#020617, #0f172a)
- **Success**: Green (#22c55e)
- **Warning**: Yellow (#eab308)
- **Error**: Red (#ef4444)

### Typography
- **Font**: Inter (sans-serif)
- **Monospace**: JetBrains Mono

## 📡 API Integration

All API calls are handled through service files in `src/services/`:

```javascript
import { examService } from '@services/exam.service';

// Get all exams
const exams = await examService.getAllExams();

// Start exam
const attempt = await examService.startExam(examId);
```

Auth tokens are automatically attached via Axios interceptor.

## 🔒 Exam Security Features

The exam attempt page implements:

- ✅ Auto fullscreen on start
- ✅ Tab switch detection
- ✅ Window blur detection
- ✅ Fullscreen exit detection
- ✅ Right-click disabled
- ✅ Copy/paste disabled
- ✅ Warning modals (3 strikes rule)
- ✅ Auto-submit on violations
- ✅ Timer sync with backend

## 🎮 User Roles

### Student (role: "user")
- View published exams
- Attempt exams
- View results
- Track progress
- Earn badges

### Admin (role: "admin")
- All student permissions
- Create/edit/delete exams
- Add/edit questions
- Generate AI exams
- View analytics
- Manage users

## 🏗️ Build for Production

```bash
npm run build
```

Output: `dist/` folder

Deploy to:
- Vercel: `vercel --prod`
- Netlify: Drag & drop `dist/` folder
- Custom server: Serve `dist/` folder with HTTPS

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk authentication key | ✅ |
| `VITE_API_URL` | Backend API URL | ✅ |
| `VITE_APP_NAME` | Application name | ❌ |
| `VITE_APP_URL` | Frontend URL | ❌ |

## 🐛 Troubleshooting

### Clerk auth not working
- Verify `VITE_CLERK_PUBLISHABLE_KEY` is correct
- Check Clerk dashboard → Settings → API Keys
- Ensure domain is allowed in Clerk settings

### API calls failing
- Ensure backend is running on port 5000
- Check `VITE_API_URL` in `.env`
- Open browser console for error details

### Exam proctoring not working
- Ensure browser supports Fullscreen API
- Check browser console for errors
- Test in Chrome/Edge (best support)

## 📚 Key Dependencies

- **React**: UI library
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **Clerk**: Authentication
- **Axios**: HTTP client
- **Zustand**: State management
- **Recharts**: Charts
- **Framer Motion**: Animations
- **Lucide React**: Icons

## 🚨 Production Checklist

- [ ] Update `.env` with production values
- [ ] Set Clerk production domain
- [ ] Enable HTTPS
- [ ] Configure CORS on backend
- [ ] Test all exam security features
- [ ] Test on multiple browsers
- [ ] Optimize images
- [ ] Enable error tracking (Sentry)
- [ ] Set up analytics

## 📄 License

MIT License - See LICENSE file

## 🤝 Support

For issues or questions:
- Check documentation
- Review error logs
- Contact support team

---

**Built with ❤️ for professional education**
