// Direct API test to verify key
require('dotenv').config();

const testDirectAPI = async () => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  console.log('\n🔑 Testing Gemini API Key directly...\n');
  console.log('API Key:', apiKey);
  console.log('Key length:', apiKey.length);
  
  // Test with direct fetch
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  console.log('\n📡 Calling:', url.replace(apiKey, 'API_KEY_HIDDEN'));
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (!response.ok) {
      console.log('\n❌ API Error:');
      console.log('Status:', response.status);
      console.log('Response:', JSON.stringify(data, null, 2));
      
      if (data.error?.message) {
        console.log('\n💡 Error details:', data.error.message);
        
        if (data.error.message.includes('API_KEY_INVALID') || 
            data.error.message.includes('API key not valid')) {
          console.log('\n⚠️  Your API key is INVALID!');
          console.log('📝 Steps to fix:');
          console.log('   1. Go to: https://aistudio.google.com/app/apikey');
          console.log('   2. Delete your old key');
          console.log('   3. Create a new API key');
          console.log('   4. Copy it to your .env file');
        }
      }
    } else {
      console.log('\n✅ API Key is VALID!');
      console.log('\n📋 Available models:');
      
      if (data.models) {
        data.models.forEach(model => {
          if (model.name.includes('gemini')) {
            console.log(`   - ${model.name}`);
            console.log(`     Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
          }
        });
      }
    }
  } catch (error) {
    console.log('\n❌ Network Error:', error.message);
  }
};

testDirectAPI();
