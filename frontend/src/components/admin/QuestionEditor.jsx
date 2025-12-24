export default function QuestionEditor({ question, index, onChange }) {
  // Ensure options is always an array
  const safeQuestion = {
    ...question,
    options: Array.isArray(question.options) ? question.options : ['', '', '', ''],
    correctAnswer: question.correctAnswer ?? 0,
  };

  const handleChange = (field, value) => {
    onChange({ ...safeQuestion, [field]: value });
  };

  const handleOptionChange = (optionIndex, value) => {
    const updatedOptions = [...safeQuestion.options];
    updatedOptions[optionIndex] = value;
    onChange({ ...safeQuestion, options: updatedOptions });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-dark-300 mb-2">
          Question {index + 1}
        </label>
        <textarea
          value={safeQuestion.questionText || ''}
          onChange={(e) => handleChange('questionText', e.target.value)}
          rows={2}
          className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
          placeholder="Enter question text..."
        />
      </div>

      <div className="grid gap-3">
        <label className="text-sm font-medium text-dark-300">Options</label>
        {safeQuestion.options.map((option, optionIndex) => (
          <div key={optionIndex} className="flex items-center space-x-3">
            <input
              type="radio"
              checked={safeQuestion.correctAnswer === optionIndex}
              onChange={() => handleChange('correctAnswer', optionIndex)}
              className="w-4 h-4 text-primary-600 bg-dark-800 border-dark-600 focus:ring-primary-500 focus:ring-2"
            />
            <input
              type="text"
              value={option || ''}
              onChange={(e) => handleOptionChange(optionIndex, e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
              placeholder={`Option ${optionIndex + 1}`}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-dark-300">Marks</label>
        <input
          type="number"
          value={question.marks}
          onChange={(e) => handleChange('marks', parseInt(e.target.value) || 1)}
          className="w-20 px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
          min="1"
        />
      </div>
    </div>
  );
}
