import { X, AlertTriangle, CheckCircle, Info, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@store/uiStore';

export default function Notification() {
  const { notification, clearNotification } = useUIStore();

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const colors = {
    success: 'bg-green-500/10 border-green-500/20 text-green-400',
    error: 'bg-red-500/10 border-red-500/20 text-red-400',
    warning: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400',
    info: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
  };

  if (!notification) return null;

  const Icon = icons[notification.type];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-20 right-4 z-50 max-w-md"
      >
        <div
          className={`${colors[notification.type]} border rounded-lg p-4 flex items-start space-x-3 shadow-xl backdrop-blur-sm`}
        >
          <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <p className="flex-1 text-sm font-medium">{notification.message}</p>
          <button
            onClick={clearNotification}
            className="text-current hover:opacity-70 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
