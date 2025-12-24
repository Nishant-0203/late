import api from './api';

export const examService = {
  // Get all published exams
  getAllExams: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.difficulty) params.append('difficulty', filters.difficulty);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/api/exams?${params.toString()}`);
    return response.data;
  },

  // Get exam by ID
  getExamById: async (examId) => {
    const response = await api.get(`/api/exams/${examId}`);
    return response.data;
  },

  // Get upcoming exams
  getUpcomingExams: async () => {
    const response = await api.get('/api/exams/upcoming');
    return response.data;
  },

  // Get exam questions (for attempting)
  startExam: async (examId) => {
    const response = await api.post(`/api/attempts/start/${examId}`);
    return response.data;
  },

  // Get exam analytics
  getExamAnalytics: async (examId) => {
    const response = await api.get(`/api/admin/exams/${examId}/analytics`);
    return response.data;
  },
};
