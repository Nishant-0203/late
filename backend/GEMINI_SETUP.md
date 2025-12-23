# 🆓 How to Get FREE Google Gemini API Key

## 🎯 Why Google Gemini?

✅ **100% FREE** - No credit card required  
✅ **Generous limits** - 60 requests per minute  
✅ **High quality** - Powered by Google's latest AI  
✅ **Easy setup** - Get key in 2 minutes  
✅ **No expiration** - Free tier doesn't expire  

---

## 📝 Step-by-Step Setup (2 Minutes)

### Step 1: Go to Google AI Studio

Visit: **https://aistudio.google.com/app/apikey**

### Step 2: Sign in with Google Account

- Use any Google account (Gmail)
- No credit card needed!

### Step 3: Create API Key

1. Click **"Create API Key"** button
2. Select **"Create API key in new project"** (or use existing)
3. Copy the API key that appears

**Example Key Format:**
```
AIzaSyAaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQq
```

### Step 4: Add to Your .env File

Open `backend/.env` and add:

```env
GEMINI_API_KEY=AIzaSyAaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQq
```

Replace with your actual key!

### Step 5: Restart Server

```bash
# Stop server (Ctrl+C)
# Then restart
npm run dev
```

---

## ✅ Test It Works

### Create a test exam with AI:

**You'll need to authenticate as admin, but here's the concept:**

```javascript
POST /api/ai/generate-exam
{
  "category": "programming",
  "difficulty": "medium",
  "numberOfQuestions": 5,
  "topic": "JavaScript Basics"
}
```

### Check Console Output:

You should see:
```
🤖 Using Google Gemini API (FREE)
```

Instead of:
```
📝 No AI API key found, using enhanced mock questions
```

---

## 📊 Gemini Free Tier Limits

| Feature | Free Tier |
|---------|-----------|
| Requests per minute | 60 |
| Requests per day | 1,500 |
| Cost | $0 (FREE!) |
| Credit card required | NO |
| Expiration | Never |

**This is MORE than enough for your quiz platform!**

---

## 🔄 How the AI System Works Now

Your backend will try in this order:

1. **Google Gemini** (if key exists) ← FREE! ✅
2. **OpenAI** (if key exists) ← Paid
3. **Mock Templates** (always works) ← Fallback

---

## 🎯 What You Get

With Gemini API, you can:

✅ Generate unlimited exam questions  
✅ Any category (programming, math, science, etc.)  
✅ Any difficulty (easy, medium, hard)  
✅ Custom topics  
✅ High-quality, accurate questions  
✅ Automatic explanations  

---

## 🐛 Troubleshooting

### "API Key Invalid"
- Make sure you copied the entire key
- No spaces at start/end
- Key starts with `AIza`

### "Rate limit exceeded"
- Free tier: 60 requests/minute
- Wait 1 minute and try again
- More than enough for normal use!

### "Model not found"
- Your API key is valid
- Service might be temporarily down
- System will auto-fallback to mock questions

---

## 💡 Pro Tips

1. **Keep your API key secret** - Don't commit to GitHub
2. **Monitor usage** - Check Google AI Studio dashboard
3. **Test first** - Generate 1-2 questions to verify it works
4. **Upgrade later** - Can switch to paid tier if you need more

---

## 📈 Comparison: Gemini vs OpenAI vs Mock

| Feature | Gemini | OpenAI | Mock |
|---------|--------|--------|------|
| Cost | FREE | $0.002/1K tokens | FREE |
| Quality | Excellent | Excellent | Good |
| Speed | Fast | Fast | Instant |
| Limits | 1,500/day | Pay-as-you-go | Unlimited |
| Setup | 2 minutes | 5 minutes + CC | None |
| **Recommended** | ⭐ **YES** | If budget allows | Fallback |

---

## 🎉 You're All Set!

Your backend now supports:
- ✅ Google Gemini (FREE AI) ← **Use this!**
- ✅ OpenAI (if you add key later)
- ✅ Mock templates (automatic fallback)

**Get your free Gemini key and start generating AI-powered quizzes! 🚀**

---

## 🔗 Useful Links

- **Get API Key:** https://aistudio.google.com/app/apikey
- **Gemini Docs:** https://ai.google.dev/docs
- **Pricing:** https://ai.google.dev/pricing (Free tier included!)

---

**Questions?** The system automatically falls back to mock questions if anything goes wrong!
