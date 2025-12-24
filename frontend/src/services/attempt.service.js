import api from './api';

export const attemptService = {
  // Start exam attempt
  startAttempt: async (examId) => {
    const response = await api.post(`/api/attempts/start/${examId}`);
    return response.data;
  },

  // Resume existing attempt
  resumeAttempt: async (attemptId) => {
    const response = await api.get(`/api/attempts/resume/${attemptId}`);
    return response.data;
  },

  // Submit answer
  submitAnswer: async (attemptId, questionId, answer) => {
    const response = await api.post(`/api/attempts/${attemptId}/answer`, {
      questionId,
      selectedOption: answer,
    });
    return response.data;
  },

  // Submit entire exam
  submitExam: async (attemptId) => {
    const response = await api.post(`/api/attempts/${attemptId}/submit`);
    return response.data;
  },

  // Get attempt result
  getResult: async (attemptId) => {
    const response = await api.get(`/api/attempts/${attemptId}/result`);
    return response.data;
  },

  // Get user's attempt history
  getUserAttempts: async () => {
    const response = await api.get('/api/attempts/my-attempts');
    return response.data;
  },

  // Report proctoring violation
  reportViolation: async (attemptId, violationType) => {
    const response = await api.post(`/api/attempts/${attemptId}/violation`, {
      type: violationType,
    });
    return response.data;
  },
};
