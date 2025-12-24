import api from './api';

export const aiService = {
  // Generate practice exam for users
  generatePracticeExam: async (params) => {
    const response = await api.post('/api/ai/generate-practice-exam', {
      topic: params.topic,
      difficulty: params.difficulty,
      numberOfQuestions: params.numberOfQuestions,
    });
    return response.data;
  },

  // Generate exam using AI (admin only)
  generateExam: async (params) => {
    const response = await api.post('/api/ai/generate-exam', {
      category: params.category,
      difficulty: params.difficulty,
      numberOfQuestions: params.numberOfQuestions,
      topic: params.topic,
      description: params.description,
      totalMarks: params.totalMarks,
      passingMarks: params.passingMarks,
    });
    return response.data;
  },

  // Create exam from AI-generated questions
  createExamFromAI: async (examData) => {
    const response = await api.post('/api/admin/exams', examData);
    return response.data;
  },
};
