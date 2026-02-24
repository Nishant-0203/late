import { create } from 'zustand';

export const useUIStore = create((set) => ({
  // Loading states
  isLoading: false,
  loadingMessage: '',

  // Error/Success notifications
  notification: null,

  // Set loading
  setLoading: (isLoading, message = '') => set({ isLoading, loadingMessage: message }),

  // Show notification
  showNotification: (type, message, duration = 5000) => {
    set({ notification: { type, message, id: Date.now() } });
    setTimeout(() => set({ notification: null }), duration);
  },

  // Clear notification
  clearNotification: () => set({ notification: null }),

  // Modal state
  modal: null,
  showModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),
}));
