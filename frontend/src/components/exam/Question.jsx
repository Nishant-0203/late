import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

export default function Question({ question, selectedAnswer, onAnswerSelect, questionNumber }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-dark-900 border border-dark-800 rounded-xl p-8"
    >
      {/* Question Number */}
      <div className="flex items-center justify-between mb-6">
        <span className="px-3 py-1 bg-primary-500/10 text-primary-400 text-sm font-medium rounded-lg border border-primary-500/20">
          Question {questionNumber}
        </span>
        <span className="text-dark-500 text-sm">
          {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
        </span>
      </div>

      {/* Question Text */}
      <div className="mb-8">
        <p className="text-white text-lg leading-relaxed whitespace-pre-wrap">
          {question.questionText}
        </p>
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
    </motion.div>
  );
}

function OptionButton({ optionKey, value, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
        isSelected
          ? 'bg-primary-600/20 border-primary-500 ring-2 ring-primary-500/50'
          : 'bg-dark-800/50 border-dark-700 hover:border-dark-600 hover:bg-dark-800'
      }`}
    >
      <div className="flex items-start space-x-3">
        <div
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
            isSelected ? 'border-primary-500 bg-primary-500' : 'border-dark-600'
          }`}
        >
          {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
        </div>
        <div className="flex-1">
          <span className="text-dark-400 font-medium text-sm mr-2">{optionKey}.</span>
          <span className="text-white">{value}</span>
        </div>
      </div>
    </button>
  );
}
