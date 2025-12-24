import api from './api';

export const dashboardService = {
  // Get user dashboard stats
  getUserStats: async () => {
    const response = await api.get('/api/dashboard/stats');
    return response.data;
  },

  // Get score trends
  getScoreTrends: async () => {
    const response = await api.get('/api/dashboard/trends');
    return response.data;
  },

  // Get user badges
  getBadges: async () => {
    const response = await api.get('/api/dashboard/badges');
    return response.data;
  },

  // Get recent exams
  getRecentExams: async () => {
    const response = await api.get('/api/dashboard/recent-exams');
    return response.data;
  },

  // Get leaderboard
  getLeaderboard: async () => {
    const response = await api.get('/api/dashboard/leaderboard');
    return response.data;
  },

  // Admin dashboard
  getAdminStats: async () => {
    const response = await api.get('/api/admin/dashboard/stats');
    return response.data;
  },
};
