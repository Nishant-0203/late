import axios from 'axios';
import { API_CONFIG, ERROR_MESSAGES } from '@/config/constants';

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add Clerk auth token
api.interceptors.request.use(
  async (config) => {
    // Wait for Clerk to be ready
    if (window.Clerk) {
      try {
        // Ensure Clerk is loaded
        if (!window.Clerk.loaded) {
          await window.Clerk.load();
        }
        
        // Get the session token
        const session = window.Clerk.session;
        if (session) {
          const token = await session.getToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch (error) {
        console.error('Failed to get auth token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.message || ERROR_MESSAGES.SERVER_ERROR;
      
      switch (error.response.status) {
        case 401:
          // Unauthorized - redirect to login
          if (window.location.pathname !== '/login') {
            console.error(ERROR_MESSAGES.UNAUTHORIZED);
            window.location.href = '/login';
          }
          break;
        case 403:
          console.error('Access denied:', message);
          break;
        case 404:
          console.error('Resource not found:', message);
          break;
        case 500:
          console.error('Server error:', message);
          break;
        default:
          console.error('Error:', message);
      }
      
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error(ERROR_MESSAGES.NETWORK_ERROR);
      return Promise.reject({ message: ERROR_MESSAGES.NETWORK_ERROR });
    } else {
      // Error in request configuration
      console.error('Request error:', error.message);
      return Promise.reject({ message: error.message });
    }
  }
);

export default api;
