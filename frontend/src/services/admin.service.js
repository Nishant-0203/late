import api from './api';

export const adminService = {
  // Create exam
  createExam: async (examData) => {
    const response = await api.post('/api/admin/exams', examData);
    return response.data;
  },

  // Update exam
  updateExam: async (examId, examData) => {
    const response = await api.put(`/api/admin/exams/${examId}`, examData);
    return response.data;
  },

  // Delete exam
  deleteExam: async (examId) => {
    const response = await api.delete(`/api/admin/exams/${examId}`);
    return response.data;
  },

  // Add question to exam
  addQuestion: async (examId, questionData) => {
    const response = await api.post(`/api/admin/exams/${examId}/questions`, questionData);
    return response.data;
  },

  // Update question
  updateQuestion: async (questionId, questionData) => {
    const response = await api.put(`/api/admin/questions/${questionId}`, questionData);
    return response.data;
  },

  // Delete question
  deleteQuestion: async (questionId) => {
    const response = await api.delete(`/api/admin/questions/${questionId}`);
    return response.data;
  },

  // Publish/unpublish exam
  togglePublish: async (examId) => {
    const response = await api.patch(`/api/admin/exams/${examId}/publish`);
    return response.data;
  },

  // Get all exams (including unpublished)
  getAllExams: async () => {
    const response = await api.get('/api/admin/exams');
    return response.data;
  },

  // Get admin stats/analytics
  getStats: async () => {
    const response = await api.get('/api/admin/stats');
    return response.data;
  },

  // Alias for getStats (used by ExamAnalytics component)
  getAnalytics: async () => {
    const response = await api.get('/api/admin/stats');
    return response.data;
  },

  // Get exam analytics
  getExamAnalytics: async (examId) => {
    const response = await api.get(`/api/admin/exams/${examId}/analytics`);
    return response.data;
  },

  // Get admin dashboard stats
  getStats: async () => {
    const response = await api.get('/api/admin/stats');
    return response.data;
  },

  // Generate AI-powered exam
  generateAIExam: async (examData) => {
    const response = await api.post('/api/ai/generate-exam', examData);
    return response.data;
  },
};
