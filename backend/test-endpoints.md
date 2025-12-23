# Backend Testing Guide - No Frontend Required

## 🧪 Complete Testing Commands

### Prerequisites
Install a REST client:
- **Option 1:** Thunder Client (VS Code Extension) - Recommended
- **Option 2:** Postman Desktop App
- **Option 3:** curl (command line)

---

## 🔓 **PUBLIC ENDPOINTS (No Auth Required)**

### 1. Health Check
```bash
# PowerShell
Invoke-RestMethod -Uri "http://localhost:5000/health"

# curl
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-12-23T...",
  "environment": "development"
}
```

### 2. Root Endpoint
```bash
curl http://localhost:5000
```

**Expected Response:**
```json
{
  "success": true,
  "message": "MCQ Quiz Platform API",
  "version": "1.0.0",
  "documentation": "/api/docs"
}
```

---

## 🔐 **AUTHENTICATED ENDPOINTS (Need Token)**

### How to Get Auth Token:

#### **Method 1: Using Thunder Client in VS Code**

1. Install Thunder Client extension
2. Create a new request
3. Set header: `Authorization: Bearer YOUR_CLERK_TOKEN`

#### **Method 2: Create Test Route (Bypass Auth Temporarily)**

Add this to `src/app.js` AFTER line where routes are defined:

```javascript
// TEST ROUTE - Remove in production
app.get('/api/test/create-exam', async (req, res) => {
  const Exam = require('./models/Exam');
  const User = require('./models/User');
  
  try {
    // Create test admin user
    let admin = await User.findOne({ email: 'admin@test.com' });
    if (!admin) {
      admin = await User.create({
        clerkUserId: 'test_admin_123',
        email: 'admin@test.com',
        name: 'Test Admin',
        role: 'admin'
      });
    }
    
    // Create test exam
    const exam = await Exam.create({
      title: 'JavaScript Basics Test',
      description: 'Test your knowledge of JavaScript fundamentals',
      category: 'programming',
      difficulty: 'medium',
      duration: 30,
      totalMarks: 50,
      passingMarks: 20,
      startTime: new Date('2025-01-01'),
      endTime: new Date('2026-12-31'),
      createdBy: admin._id,
      isPublished: true
    });
    
    res.json({ success: true, exam, admin });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create test questions
app.get('/api/test/create-questions/:examId', async (req, res) => {
  const Question = require('./models/Question');
  
  try {
    const questions = await Question.insertMany([
      {
        examId: req.params.examId,
        questionText: 'What is the correct syntax for declaring a variable in JavaScript?',
        options: {
          A: 'var x = 5;',
          B: 'variable x = 5;',
          C: 'v x = 5;',
          D: 'int x = 5;'
        },
        correctOption: 'A',
        marks: 5,
        order: 0
      },
      {
        examId: req.params.examId,
        questionText: 'Which method adds an element to the end of an array?',
        options: {
          A: 'append()',
          B: 'push()',
          C: 'add()',
          D: 'insert()'
        },
        correctOption: 'B',
        marks: 5,
        order: 1
      },
      {
        examId: req.params.examId,
        questionText: 'What does "===" check in JavaScript?',
        options: {
          A: 'Value only',
          B: 'Type only',
          C: 'Both value and type',
          D: 'Neither'
        },
        correctOption: 'C',
        marks: 5,
        order: 2
      }
    ]);
    
    res.json({ success: true, count: questions.length, questions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test: Get all exams (no auth)
app.get('/api/test/exams', async (req, res) => {
  const Exam = require('./models/Exam');
  try {
    const exams = await Exam.find({ isPublished: true });
    res.json({ success: true, count: exams.length, exams });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## 🧪 **COMPLETE TEST FLOW**

### Step 1: Create Test Data
```bash
# 1. Create exam and admin user
curl http://localhost:5000/api/test/create-exam

# Copy the exam._id from response
```

### Step 2: Add Questions
```bash
# Replace EXAM_ID with actual ID from step 1
curl http://localhost:5000/api/test/create-questions/EXAM_ID
```

### Step 3: View Exams
```bash
curl http://localhost:5000/api/test/exams
```

---

## 📋 **ALL ENDPOINTS REFERENCE**

### **ADMIN Endpoints** (Need admin role)
```
POST   /api/admin/exams                      - Create exam
PUT    /api/admin/exams/:examId              - Update exam
DELETE /api/admin/exams/:examId              - Delete exam
PATCH  /api/admin/exams/:examId/publish      - Publish/unpublish
POST   /api/admin/exams/:examId/questions    - Add question
POST   /api/admin/exams/:examId/questions/bulk - Add bulk questions
PUT    /api/admin/questions/:questionId      - Update question
DELETE /api/admin/questions/:questionId      - Delete question
GET    /api/admin/exams/:examId/analytics    - Get analytics
GET    /api/admin/users                      - Get all users
GET    /api/admin/users/:userId/performance  - Get user performance
```

### **EXAM Endpoints** (Need user auth)
```
GET    /api/exams                     - Get all exams
GET    /api/exams/categories          - Get categories
GET    /api/exams/:examId             - Get exam details
```

### **ATTEMPT Endpoints** (Need user auth)
```
POST   /api/attempts/start/:examId    - Start exam
PUT    /api/attempts/:attemptId/answer - Save answer
POST   /api/attempts/:attemptId/submit - Submit exam
POST   /api/attempts/violation         - Log violation
GET    /api/attempts/:attemptId/result - Get result
GET    /api/attempts/history           - Get history
```

### **DASHBOARD Endpoints** (Need user auth)
```
GET    /api/dashboard         - Get user dashboard
GET    /api/dashboard/stats   - Get detailed stats
GET    /api/dashboard/badges  - Get user badges
```

### **AI Endpoints** (Need admin role)
```
POST   /api/ai/generate-exam      - Generate exam with AI
POST   /api/ai/analyze-question   - Analyze question
```

---

## 🎯 **Quick Test Checklist**

```bash
# 1. Server running?
curl http://localhost:5000/health

# 2. Create test exam
curl http://localhost:5000/api/test/create-exam

# 3. Add questions (use exam ID from step 2)
curl http://localhost:5000/api/test/create-questions/YOUR_EXAM_ID

# 4. View all exams
curl http://localhost:5000/api/test/exams

# 5. Check MongoDB
# All data should be in your MongoDB Atlas database
```

---

## 🔧 **Using Thunder Client (Recommended)**

1. Open VS Code
2. Install Thunder Client extension
3. Click Thunder Client icon in sidebar
4. Click "New Request"
5. Set Method (GET/POST/PUT/DELETE)
6. Enter URL: `http://localhost:5000/api/...`
7. Click "Send"

### Example: Create Exam Test
- Method: `GET`
- URL: `http://localhost:5000/api/test/create-exam`
- Click Send
- See JSON response

---

## 📊 **Verify in MongoDB Atlas**

1. Go to MongoDB Atlas dashboard
2. Click "Browse Collections"
3. Select your database: `quiz-platform`
4. Check collections:
   - `users` - Should have test admin
   - `exams` - Should have test exam
   - `questions` - Should have test questions
   - `badges` - Should have 8 default badges

---

## ✅ **Success Indicators**

Your backend is working if:
- ✅ Health endpoint returns 200
- ✅ Test routes create data successfully
- ✅ Data appears in MongoDB Atlas
- ✅ No errors in console
- ✅ Server stays running without crashes
