const Question = require('../models/Question');

/**
 * AI Controller - Handles AI-powered exam generation
 */

/**
 * Generate exam questions using AI
 * POST /api/ai/generate-exam
 */
const generateExam = async (req, res) => {
  try {
    const {
      category,
      difficulty,
      numberOfQuestions,
      topic,
      description,
      totalMarks,
      passingMarks,
    } = req.body;

    // Validation
    if (!category || !difficulty || !numberOfQuestions) {
      return res.status(400).json({
        success: false,
        message: 'category, difficulty, and numberOfQuestions are required.',
      });
    }

    if (numberOfQuestions < 1 || numberOfQuestions > 50) {
      return res.status(400).json({
        success: false,
        message: 'numberOfQuestions must be between 1 and 50.',
      });
    }

    // Calculate marks per question to match total marks
    const marksPerQuestion = totalMarks ? Math.ceil(totalMarks / numberOfQuestions) : getDifficultyMarks(difficulty);
    console.log('📊 Marks calculation:', {
      totalMarks,
      numberOfQuestions,
      marksPerQuestion,
      difficulty,
      calculatedTotal: marksPerQuestion * numberOfQuestions
    });

    // Check which AI provider is available (Gemini is FREE!)
    const hasGemini = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here';
    const hasOpenAI = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here';

    let questions = [];
    let method = 'mock';

    if (hasGemini) {
      // Try Google Gemini (FREE!)
      try {
        console.log('🤖 Using Google Gemini API (FREE)');
        questions = await generateQuestionsWithGemini(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
        method = 'gemini-ai';
      } catch (aiError) {
        console.error('Gemini generation failed, trying fallback:', aiError);
        if (hasOpenAI) {
          try {
            questions = await generateQuestionsWithOpenAI(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
            method = 'openai';
          } catch (openaiError) {
            console.error('OpenAI also failed, using mock:', openaiError);
            questions = generateMockQuestions(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
          }
        } else {
          questions = generateMockQuestions(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
        }
      }
    } else if (hasOpenAI) {
      // Use OpenAI to generate questions
      try {
        console.log('🤖 Using OpenAI API');
        questions = await generateQuestionsWithOpenAI(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
        method = 'openai';
      } catch (aiError) {
        console.error('OpenAI generation failed, falling back to mock:', aiError);
        questions = generateMockQuestions(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
      }
    } else {
      // Use mock questions when no API key is available
      console.log('📝 No AI API key found, using enhanced mock questions');
      questions = generateMockQuestions(category, difficulty, numberOfQuestions, topic, marksPerQuestion, description);
    }

    return res.status(200).json({
      success: true,
      message: `Generated ${questions.length} questions successfully.`,
      data: {
        questions,
        generated: questions.length,
        method,
        provider: hasGemini ? 'Google Gemini (Free)' : hasOpenAI ? 'OpenAI' : 'Mock Templates',
      },
    });
  } catch (error) {
    console.error('Generate exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to generate exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Generate questions using Google Gemini API (FREE!)
 */
const generateQuestionsWithGemini = async (category, difficulty, numberOfQuestions, topic, marksPerQuestion = null, description = null) => {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' });

  const suggestedMarks = marksPerQuestion || getDifficultyMarks(difficulty);

  const prompt = `Generate ${numberOfQuestions} multiple choice questions for an exam with the following specifications:
- Category: ${category}
- Difficulty: ${difficulty}
${topic ? `- Topic: ${topic}` : ''}
${description ? `- Specific Focus: ${description}` : ''}
- Each question should have exactly ${suggestedMarks} marks

${description ? `IMPORTANT: All questions MUST be specifically about "${description}". Do not generate general questions about "${topic}".` : ''}

For each question, provide:
1. A clear question text
2. Four options labeled A, B, C, D
3. The correct option (A, B, C, or D)
4. A brief explanation of why that answer is correct
5. Marks: MUST be exactly ${suggestedMarks} for each question

Return ONLY a valid JSON array with this exact structure:
[
  {
    "questionText": "Question here?",
    "options": {
      "A": "First option",
      "B": "Second option",
      "C": "Third option",
      "D": "Fourth option"
    },
    "correctOption": "A",
    "explanation": "Explanation here",
    "marks": ${suggestedMarks},
    "difficulty": "${difficulty}"
  }
]

Important: Return ONLY the JSON array, no additional text, markdown, or code blocks.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const content = response.text().trim();
  
  // Remove markdown code blocks if present
  let jsonContent = content;
  if (content.startsWith('```json')) {
    jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  } else if (content.startsWith('```')) {
    jsonContent = content.replace(/```\n?/g, '');
  }

  const questions = JSON.parse(jsonContent);

  // Validate and ensure all questions have required fields
  // Convert options object {A, B, C, D} to array ["option1", "option2", "option3", "option4"]
  return questions.map((q, index) => {
    let optionsArray = [];
    let correctAnswerIndex = 0;
    
    if (q.options && typeof q.options === 'object' && !Array.isArray(q.options)) {
      // Convert {A: "...", B: "...", C: "...", D: "..."} to array
      optionsArray = [
        q.options.A || q.options.a || '',
        q.options.B || q.options.b || '',
        q.options.C || q.options.c || '',
        q.options.D || q.options.d || '',
      ];
      
      // Convert correctOption (A, B, C, D) to index (0, 1, 2, 3)
      const correctLetter = (q.correctOption || q.correctAnswer || 'A').toUpperCase();
      correctAnswerIndex = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 }[correctLetter] || 0;
    } else if (Array.isArray(q.options)) {
      // Already an array
      optionsArray = q.options;
      correctAnswerIndex = q.correctAnswer || 0;
    }
    
    return {
      questionText: q.questionText,
      options: optionsArray,
      correctAnswer: correctAnswerIndex,
      explanation: q.explanation || 'No explanation provided.',
      marks: marksPerQuestion !== null && marksPerQuestion !== undefined ? marksPerQuestion : (q.marks || getDifficultyMarks(difficulty)),
    };
  });
};

/**
 * Generate questions using OpenAI API
 */
const generateQuestionsWithOpenAI = async (category, difficulty, numberOfQuestions, topic, marksPerQuestion, description = null) => {
  const OpenAI = require('openai');
  
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const prompt = `Generate ${numberOfQuestions} multiple choice questions for an exam with the following specifications:
- Category: ${category}
- Difficulty: ${difficulty}
${topic ? `- Topic: ${topic}` : ''}
${description ? `- Specific Focus: ${description}` : ''}

${description ? `IMPORTANT: All questions MUST be specifically about "${description}". Do not generate general questions.` : ''}

For each question, provide:
1. A clear question text
2. Four options labeled A, B, C, D
3. The correct option (A, B, C, or D)
4. A brief explanation of why that answer is correct
5. Marks (1-5 based on difficulty)

Return ONLY a valid JSON array with this exact structure:
[
  {
    "questionText": "Question here?",
    "options": {
      "A": "First option",
      "B": "Second option",
      "C": "Third option",
      "D": "Fourth option"
    },
    "correctOption": "A",
    "explanation": "Explanation here",
    "marks": 2,
    "difficulty": "${difficulty}"
  }
]

Important: Return ONLY the JSON array, no additional text or markdown.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: 'You are an expert exam question generator. You create high-quality, accurate multiple choice questions. Always return valid JSON only.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 3000,
  });

  const content = response.choices[0].message.content.trim();
  
  // Remove markdown code blocks if present
  let jsonContent = content;
  if (content.startsWith('```json')) {
    jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  } else if (content.startsWith('```')) {
    jsonContent = content.replace(/```\n?/g, '');
  }

  const questions = JSON.parse(jsonContent);

  // Validate and ensure all questions have required fields
  return questions.map((q, index) => ({
    questionText: q.questionText,
    options: q.options,
    correctOption: q.correctOption,
    explanation: q.explanation || 'No explanation provided.',
    marks: marksPerQuestion !== null && marksPerQuestion !== undefined ? marksPerQuestion : (q.marks || getDifficultyMarks(difficulty)),
    difficulty: difficulty,
    topic: topic || category,
    order: index,
  }));
};

/**
 * Generate mock questions (fallback when no AI key)
 */
const generateMockQuestions = (category, difficulty, numberOfQuestions, topic, marksPerQuestion, description = null) => {
  const questions = [];

  const templates = getMockQuestionTemplates(category, difficulty);

  for (let i = 0; i < numberOfQuestions; i++) {
    const template = templates[i % templates.length];
    
    questions.push({
      questionText: template.questionText.replace('{n}', i + 1).replace('{topic}', topic || category),
      options: template.options,
      correctOption: template.correctOption,
      explanation: template.explanation,
      marks: marksPerQuestion !== null && marksPerQuestion !== undefined ? marksPerQuestion : getDifficultyMarks(difficulty),
      difficulty: difficulty,
      topic: topic || category,
      order: i,
    });
  }

  return questions;
};

/**
 * Get mock question templates based on category and difficulty
 */
const getMockQuestionTemplates = (category, difficulty) => {
  const templates = {
    programming: [
      {
        questionText: 'What is the time complexity of binary search algorithm?',
        options: {
          A: 'O(n)',
          B: 'O(log n)',
          C: 'O(n²)',
          D: 'O(1)',
        },
        correctOption: 'B',
        explanation: 'Binary search has O(log n) time complexity as it divides the search space in half with each iteration.',
      },
      {
        questionText: 'Which of the following is NOT a JavaScript data type?',
        options: {
          A: 'String',
          B: 'Boolean',
          C: 'Float',
          D: 'Undefined',
        },
        correctOption: 'C',
        explanation: 'JavaScript has "Number" type for all numeric values, not separate "Float" type.',
      },
      {
        questionText: 'What does REST stand for in web services?',
        options: {
          A: 'Representational State Transfer',
          B: 'Remote Execution State Transfer',
          C: 'Restful Execution Service Transfer',
          D: 'Resource Execution State Template',
        },
        correctOption: 'A',
        explanation: 'REST stands for Representational State Transfer, an architectural style for web services.',
      },
    ],
    mathematics: [
      {
        questionText: 'What is the value of π (pi) approximately?',
        options: {
          A: '3.14',
          B: '2.71',
          C: '1.61',
          D: '3.33',
        },
        correctOption: 'A',
        explanation: 'Pi (π) is approximately 3.14159, commonly rounded to 3.14.',
      },
      {
        questionText: 'What is the derivative of x²?',
        options: {
          A: 'x',
          B: '2x',
          C: 'x²',
          D: '2x²',
        },
        correctOption: 'B',
        explanation: 'Using the power rule: d/dx(x²) = 2x¹ = 2x',
      },
    ],
    science: [
      {
        questionText: 'What is the chemical symbol for water?',
        options: {
          A: 'O₂',
          B: 'H₂O',
          C: 'CO₂',
          D: 'HO',
        },
        correctOption: 'B',
        explanation: 'Water is composed of two hydrogen atoms and one oxygen atom: H₂O',
      },
      {
        questionText: 'What is the speed of light in vacuum?',
        options: {
          A: '300,000 km/s',
          B: '150,000 km/s',
          C: '500,000 km/s',
          D: '200,000 km/s',
        },
        correctOption: 'A',
        explanation: 'The speed of light in vacuum is approximately 299,792 km/s, commonly rounded to 300,000 km/s.',
      },
    ],
  };

  const categoryTemplates = templates[category] || templates.programming;
  
  // Duplicate templates if we don't have enough
  while (categoryTemplates.length < 10) {
    categoryTemplates.push(...categoryTemplates);
  }

  return categoryTemplates;
};

/**
 * Get marks based on difficulty
 */
const getDifficultyMarks = (difficulty) => {
  const marksMap = {
    easy: 1,
    medium: 2,
    hard: 3,
    expert: 5,
  };
  return marksMap[difficulty] || 2;
};

/**
 * Analyze question difficulty (helper endpoint)
 * POST /api/ai/analyze-question
 */
const analyzeQuestion = async (req, res) => {
  try {
    const { questionText, options } = req.body;

    if (!questionText || !options) {
      return res.status(400).json({
        success: false,
        message: 'questionText and options are required.',
      });
    }

    // Simple heuristic-based analysis (can be enhanced with AI)
    const wordCount = questionText.split(' ').length;
    const hasCalculation = /calculate|compute|solve|find/i.test(questionText);
    const hasMultipleConcepts = /and|or|both|either/i.test(questionText);

    let suggestedDifficulty = 'medium';
    let suggestedMarks = 2;

    if (wordCount < 10 && !hasCalculation) {
      suggestedDifficulty = 'easy';
      suggestedMarks = 1;
    } else if (wordCount > 20 || (hasCalculation && hasMultipleConcepts)) {
      suggestedDifficulty = 'hard';
      suggestedMarks = 3;
    }

    return res.status(200).json({
      success: true,
      data: {
        suggestedDifficulty,
        suggestedMarks,
        wordCount,
        characteristics: {
          hasCalculation,
          hasMultipleConcepts,
        },
      },
    });
  } catch (error) {
    console.error('Analyze question error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to analyze question.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Generate practice exam for users (not admin only)
 * POST /api/ai/generate-practice-exam
 */
const generatePracticeExam = async (req, res) => {
  try {
    const {
      topic,
      difficulty,
      numberOfQuestions,
    } = req.body;

    // Validation
    if (!topic || !difficulty || !numberOfQuestions) {
      return res.status(400).json({
        success: false,
        message: 'topic, difficulty, and numberOfQuestions are required.',
      });
    }

    if (numberOfQuestions < 5 || numberOfQuestions > 30) {
      return res.status(400).json({
        success: false,
        message: 'numberOfQuestions must be between 5 and 30.',
      });
    }

    const validDifficulties = ['easy', 'medium', 'hard', 'expert'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid difficulty level.',
      });
    }

    // Calculate marks per question first
    const marksPerQuestion = getDifficultyMarks(difficulty);
    const totalMarks = numberOfQuestions * marksPerQuestion;

    // Generate questions using AI
    const hasGemini = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here';
    const hasOpenAI = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here';

    let questions = [];
    let method = 'mock';

    if (hasGemini) {
      try {
        console.log('🤖 Generating practice exam with Google Gemini');
        questions = await generateQuestionsWithGemini('other', difficulty, numberOfQuestions, topic, marksPerQuestion);
        method = 'gemini-ai';
      } catch (aiError) {
        console.error('Gemini generation failed:', aiError);
        questions = generateMockQuestions('other', difficulty, numberOfQuestions, topic, marksPerQuestion);
      }
    } else if (hasOpenAI) {
      try {
        console.log('🤖 Generating practice exam with OpenAI');
        questions = await generateQuestionsWithOpenAI('other', difficulty, numberOfQuestions, topic, marksPerQuestion);
        method = 'openai';
      } catch (aiError) {
        console.error('OpenAI generation failed:', aiError);
        questions = generateMockQuestions('other', difficulty, numberOfQuestions, topic, marksPerQuestion);
      }
    } else {
      console.log('📝 Generating practice exam with mock templates');
      questions = generateMockQuestions('other', difficulty, numberOfQuestions, topic, marksPerQuestion);
    }
    const passingMarks = Math.ceil(totalMarks * 0.6); // 60% passing

    // Set practice exam timing (available for 30 days)
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);

    // Create a temporary exam object (not saved to DB as published exam)
    const Exam = require('../models/Exam');
    const practiceExam = new Exam({
      title: `${topic} Practice Exam`,
      description: `AI-generated practice exam on ${topic} (${difficulty} level)`,
      category: 'practice',
      difficulty,
      duration: numberOfQuestions * 2, // 2 minutes per question
      totalMarks,
      passingMarks,
      passingPercentage: 60,
      startTime: now,
      endTime: futureDate,
      isPublished: false, // Not published - only for practice
      isPractice: true, // Mark as practice exam
      createdBy: req.auth.userId,
    });

    await practiceExam.save();

    // Save questions to database
    const Question = require('../models/Question');
    
    // Convert questions to proper format for Question model
    const questionsToSave = questions.map((q, index) => {
      // Handle both formats: array format from conversion and object format
      let optionsObj = {};
      let correctOpt = 'A';
      
      if (Array.isArray(q.options)) {
        // Convert array to object {A, B, C, D}
        optionsObj = {
          A: q.options[0] || '',
          B: q.options[1] || '',
          C: q.options[2] || '',
          D: q.options[3] || '',
        };
        // Convert index to letter
        const letters = ['A', 'B', 'C', 'D'];
        correctOpt = letters[q.correctAnswer] || 'A';
      } else if (q.options && typeof q.options === 'object') {
        // Already in object format
        optionsObj = {
          A: q.options.A || '',
          B: q.options.B || '',
          C: q.options.C || '',
          D: q.options.D || '',
        };
        correctOpt = q.correctOption || 'A';
      }
      
      return {
        examId: practiceExam._id,
        questionText: q.questionText || q.question || 'Question not available',
        options: optionsObj,
        correctOption: correctOpt,
        marks: q.marks || marksPerQuestion,
        explanation: q.explanation || '',
        difficulty: difficulty,
        topic: topic,
        order: index + 1,
      };
    });
    
    const savedQuestions = await Question.insertMany(questionsToSave);

    return res.status(200).json({
      success: true,
      message: `Generated practice exam with ${questions.length} questions.`,
      data: {
        examId: practiceExam._id,
        title: practiceExam.title,
        questions: questions.length,
        duration: practiceExam.duration,
        method,
      },
    });
  } catch (error) {
    console.error('Generate practice exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to generate practice exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  generateExam,
  analyzeQuestion,
  generatePracticeExam,
};
