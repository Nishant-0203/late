import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, X } from 'lucide-react';
import { useEffect } from 'react';

export default function Question({ question, selectedAnswer, onAnswerSelect, questionNumber }) {
  // Keyboard navigation support (A, B, C, D keys)
  useEffect(() => {
    const handleKeyPress = (e) => {
      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key) && question.options[key]) {
        onAnswerSelect(key);
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [question, onAnswerSelect]);

  const handleClearAnswer = () => {
    onAnswerSelect(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-dark-900 border border-dark-800 rounded-xl p-8 shadow-xl"
    >
      {/* Question Number & Clear Answer */}
      <div className="flex items-center justify-between mb-6">
        <span className="px-3 py-1 bg-primary-500/10 text-primary-400 text-sm font-medium rounded-lg border border-primary-500/20">
          Question {questionNumber}
        </span>
        <div className="flex items-center space-x-3">
          <span className="text-dark-500 text-sm">
            {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
          </span>
          {selectedAnswer && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={handleClearAnswer}
              className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium rounded-lg border border-red-500/20 transition-colors flex items-center space-x-1"
              title="Clear answer"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Question Text */}
      <div className="mb-8">
        <p className="text-white text-lg leading-relaxed whitespace-pre-wrap">
          {question.questionText}
        </p>
      </div>

      {/* Keyboard hint */}
      <div className="mb-4 text-xs text-dark-500">
        💡 Tip: Press A, B, C, or D on your keyboard to select quickly
      </div>

      {/* Options */}
      <div className="space-y-3">
        {Object.entries(question.options).map(([key, value]) => (
          <OptionButton
            key={key}
            optionKey={key}
            value={value}
            isSelected={selectedAnswer === key}
            onClick={() => onAnswerSelect(key)}
          />
        ))}
      </div>

      {/* Answer Status */}
      <AnimatePresence>
        {selectedAnswer && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg"
          >
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-green-400 font-medium text-sm">
                Answer selected: Option {selectedAnswer}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function OptionButton({ optionKey, value, isSelected, onClick }) {
  // Base styles that always apply
  const baseStyles = "w-full text-left p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer";
  
  // Selected styles - strong green theme that persists
  const selectedStyles = isSelected 
    ? "bg-green-500/25 border-green-500 ring-2 ring-green-500/50 shadow-lg shadow-green-500/25" 
    : "bg-dark-800/50 border-dark-700";
  
  // Hover styles - different for selected vs unselected
  const hoverStyles = isSelected
    ? "hover:bg-green-500/35 hover:border-green-400 hover:shadow-xl hover:shadow-green-500/40 hover:scale-[1.01]" 
    : "hover:border-green-500/40 hover:bg-dark-800 hover:shadow-md";

  return (
    <button
      onClick={onClick}
      className={`${baseStyles} ${selectedStyles} ${hoverStyles}`}
    >
      <div className="flex items-start space-x-3">
        {/* Radio circle indicator - always visible */}
        <div
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-200 ${
            isSelected 
              ? 'border-green-400 bg-green-500 scale-110 shadow-md shadow-green-500/50' 
              : 'border-dark-600 bg-dark-800'
          }`}
        >
          {isSelected && (
            <CheckCircle className="w-4 h-4 text-white drop-shadow-lg" />
          )}
        </div>
        
        {/* Option text */}
        <div className="flex-1">
          <span className={`font-bold text-sm mr-2 transition-colors duration-200 ${
            isSelected ? 'text-green-300' : 'text-dark-400'
          }`}>
            {optionKey}.
          </span>
          <span className={`transition-colors duration-200 ${
            isSelected ? 'text-white font-semibold' : 'text-gray-300'
          }`}>
            {value}
          </span>
        </div>
      </div>
    </button>
  );
}
