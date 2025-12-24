import { AlertTriangle, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WarningModal({ isOpen, onClose, violation, remainingAttempts }) {
  if (!isOpen) return null;

  const messages = {
    TAB_SWITCH: 'Tab switching detected!',
    WINDOW_BLUR: 'Window focus lost!',
    FULLSCREEN_EXIT: 'Fullscreen mode exited!',
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-dark-900 border-2 border-red-500/50 rounded-xl p-8 max-w-md w-full mx-4"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Security Warning</h3>
              <p className="text-red-400 text-sm">{messages[violation.type]}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-dark-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4 mb-6">
          <p className="text-white text-sm leading-relaxed">
            Your exam activity is being monitored for security purposes. Suspicious behavior has
            been detected and logged.
          </p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-dark-400 text-sm">Remaining Attempts</span>
            <span className="text-white font-bold">{remainingAttempts}</span>
          </div>
          <div className="w-full bg-dark-800 rounded-full h-2">
            <div
              className="bg-red-500 h-2 rounded-full transition-all"
              style={{ width: `${(remainingAttempts / 3) * 100}%` }}
            />
          </div>
        </div>

        {remainingAttempts === 0 ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <p className="text-red-400 text-sm font-medium text-center">
              Maximum violations reached. Your exam will be auto-submitted.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-yellow-400 text-sm font-medium mb-4">
              ⚠️ {remainingAttempts === 1 ? 'Final Warning!' : `${remainingAttempts} warnings remaining`}
            </p>
            <button
              onClick={onClose}
              className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              I Understand - Continue Exam
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
