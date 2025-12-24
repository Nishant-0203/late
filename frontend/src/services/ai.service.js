import api from './api';

export const aiService = {
  // Generate exam using AI
  generateExam: async (params) => {
    const response = await api.post('/api/ai/generate-exam', {
      category: params.category,
      difficulty: params.difficulty,
      numberOfQuestions: params.numberOfQuestions,
      topic: params.topic,
    });
    return response.data;
  },

  // Create exam from AI-generated questions
  createExamFromAI: async (examData) => {
    const response = await api.post('/api/admin/exams', examData);
    return response.data;
  },
};
