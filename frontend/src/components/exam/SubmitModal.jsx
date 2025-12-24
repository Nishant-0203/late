import { AlertTriangle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SubmitModal({ isOpen, onClose, onConfirm, answeredCount, totalQuestions }) {
  if (!isOpen) return null;

  const unanswered = totalQuestions - answeredCount;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-dark-900 border border-dark-800 rounded-xl p-8 max-w-md w-full mx-4"
      >
        <div className="flex items-center space-x-3 mb-6">
          {unanswered > 0 ? (
            <div className="w-12 h-12 bg-yellow-500/10 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
            </div>
          ) : (
            <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          )}
          <div>
            <h3 className="text-xl font-bold text-white">Submit Exam?</h3>
            <p className="text-dark-400 text-sm">Review your submission</p>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-4 mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-dark-400 text-sm">Total Questions</span>
            <span className="text-white font-semibold">{totalQuestions}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-dark-400 text-sm">Answered</span>
            <span className="text-green-400 font-semibold">{answeredCount}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-dark-400 text-sm">Unanswered</span>
            <span className={`font-semibold ${unanswered > 0 ? 'text-yellow-400' : 'text-dark-600'}`}>
              {unanswered}
            </span>
          </div>
        </div>

        {unanswered > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-6">
            <p className="text-yellow-400 text-sm">
              ⚠️ You have {unanswered} unanswered {unanswered === 1 ? 'question' : 'questions'}.
              Are you sure you want to submit?
            </p>
          </div>
        )}

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-dark-800 hover:bg-dark-700 text-white font-medium rounded-lg transition-colors"
          >
            Review Answers
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
          >
            Submit Now
          </button>
        </div>
      </motion.div>
    </div>
  );
}
