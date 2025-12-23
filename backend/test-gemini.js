// Quick test script for Gemini API
require('dotenv').config();

const testGemini = async () => {
  console.log('\n🧪 Testing Google Gemini API...\n');
  
  // Check if API key exists
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('1️⃣ API Key check:');
  console.log('   Key exists:', !!apiKey);
  console.log('   Key length:', apiKey ? apiKey.length : 0);
  console.log('   Key preview:', apiKey ? `${apiKey.substring(0, 10)}...` : 'N/A');
  
  if (!apiKey || apiKey === 'your-gemini-api-key-here') {
    console.log('\n❌ No valid Gemini API key found!');
    return;
  }
  
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    console.log('\n2️⃣ Initializing Gemini...');
    
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' });
    
    console.log('3️⃣ Sending test prompt...');
    
    const prompt = `Generate 2 multiple choice questions about JavaScript arrays. 
Return ONLY a JSON array with this structure (no markdown, no code blocks):
[{
  "questionText": "question here",
  "options": {"A": "option1", "B": "option2", "C": "option3", "D": "option4"},
  "correctOption": "A",
  "explanation": "explanation here",
  "marks": 2,
  "difficulty": "medium",
  "topic": "JavaScript Arrays"
}]`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('\n4️⃣ Raw AI Response:');
    console.log(text.substring(0, 500) + '...');
    
    console.log('\n5️⃣ Parsing JSON...');
    
    // Clean the response
    let cleanedText = text.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '');
    }
    
    const questions = JSON.parse(cleanedText);
    
    console.log('✅ Successfully generated', questions.length, 'questions!');
    console.log('\n📋 Sample Question:');
    console.log(JSON.stringify(questions[0], null, 2));
    
    console.log('\n✅ Gemini AI is working perfectly!');
    
  } catch (error) {
    console.log('\n❌ Error:', error.message);
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('\n💡 Your API key appears to be invalid.');
      console.log('   Get a new one from: https://aistudio.google.com/app/apikey');
    }
  }
};

testGemini();
