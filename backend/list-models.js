// List available Gemini models
require('dotenv').config();

const listModels = async () => {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    console.log('📋 Fetching available Gemini models...\n');
    
    // Try to list models
    const models = await genAI.listModels();
    
    console.log('Available models:');
    for (const model of models) {
      console.log(`- ${model.name}`);
      console.log(`  Supported: ${model.supportedGenerationMethods.join(', ')}`);
    }
    
  } catch (error) {
    console.log('Error listing models:', error.message);
    
    // Try common model names
    console.log('\n🔍 Testing common model names...\n');
    
    const modelsToTry = [
      'gemini-pro',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'models/gemini-pro',
      'models/gemini-1.5-pro',
      'models/gemini-1.5-flash'
    ];
    
    for (const modelName of modelsToTry) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        const result = await model.generateContent('Say "test" if you can read this');
        const response = await result.response;
        
        console.log(`✅ ${modelName} - WORKS!`);
        console.log(`   Response: ${response.text().substring(0, 50)}...`);
        break;
      } catch (err) {
        console.log(`❌ ${modelName} - Failed: ${err.message.substring(0, 80)}...`);
      }
    }
  }
};

listModels();
