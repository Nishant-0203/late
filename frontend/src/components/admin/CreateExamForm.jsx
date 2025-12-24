import { useState } from 'react';
import { X, Plus, Trash2, Wand2 } from 'lucide-react';
import QuestionEditor from './QuestionEditor';
import { adminService } from '@services/admin.service';
import { aiService } from '@services/ai.service';
import { useUIStore } from '@store/uiStore';

export default function CreateExamForm({ onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [generating, setGenerating] = useState(false);
  const { showNotification } = useUIStore();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'programming',
    difficulty: 'medium',
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
    numberOfQuestions: 10,
    startTime: '',
    endTime: '',
    instructions: '',
    questions: [],
  });

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleAddQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        {
          questionText: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
          marks: 1,
        },
      ],
    });
  };

  const handleUpdateQuestion = (index, question) => {
    const updated = [...formData.questions];
    updated[index] = question;
    setFormData({ ...formData, questions: updated });
  };

  const handleDeleteQuestion = (index) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index),
    });
  };

  const handleGenerateQuestions = async () => {
    if (!formData.title || !formData.description) {
      showNotification('error', 'Please fill exam title and description first');
      return;
    }

    try {
      setGenerating(true);
      const response = await aiService.generateExam({
        category: formData.category,
        topic: formData.title,
        description: formData.description,
        numberOfQuestions: formData.numberOfQuestions,
        difficulty: formData.difficulty,
        totalMarks: formData.totalMarks,
        passingMarks: formData.passingMarks,
      });
      
      setFormData({
        ...formData,
        questions: response.data.questions || [],
      });
      showNotification('success', `Generated ${response.data.questions?.length || 0} questions`);
      setStep(2);
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Failed to generate questions');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (formData.questions.length === 0) {
      showNotification('error', 'Please add at least one question');
      return;
    }

    try {
      await adminService.createExam(formData);
      showNotification('success', 'Exam created successfully');
      onSuccess();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Failed to create exam');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-900 border border-dark-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-dark-800">
          <div>
            <h2 className="text-2xl font-bold text-white">Create New Exam</h2>
            <p className="text-dark-400 text-sm mt-1">Step {step} of 2</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-dark-800 hover:bg-dark-700 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-dark-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {step === 1 ? (
            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Exam Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  placeholder="e.g., JavaScript Fundamentals"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  placeholder="Brief description of the exam..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  >
                    <option value="programming">Programming</option>
                    <option value="mathematics">Mathematics</option>
                    <option value="science">Science</option>
                    <option value="general-knowledge">General Knowledge</option>
                    <option value="language">Language</option>
                    <option value="business">Business</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => handleChange('difficulty', e.target.value)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => handleChange('duration', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Number of Questions
                  </label>
                  <input
                    type="number"
                    value={formData.numberOfQuestions}
                    onChange={(e) => handleChange('numberOfQuestions', parseInt(e.target.value) || 1)}
                    min="1"
                    max="50"
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Total Marks
                  </label>
                  <input
                    type="number"
                    value={formData.totalMarks}
                    onChange={(e) => handleChange('totalMarks', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Passing Marks
                  </label>
                  <input
                    type="number"
                    value={formData.passingMarks}
                    onChange={(e) => handleChange('passingMarks', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Start Time
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) => handleChange('startTime', e.target.value)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    End Time
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.endTime}
                    onChange={(e) => handleChange('endTime', e.target.value)}
                    className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Instructions
                </label>
                <textarea
                  value={formData.instructions}
                  onChange={(e) => handleChange('instructions', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  placeholder="Instructions for students..."
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Questions ({formData.questions.length})
                </h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleGenerateQuestions}
                    disabled={generating}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white font-medium rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <Wand2 className="w-4 h-4" />
                    <span>{generating ? 'Generating...' : 'AI Generate'}</span>
                  </button>
                  <button
                    onClick={handleAddQuestion}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Question</span>
                  </button>
                </div>
              </div>

              {formData.questions.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-dark-700 rounded-lg">
                  <p className="text-dark-500">No questions added yet</p>
                  <p className="text-dark-600 text-sm mt-1">Click "Add Question" or "AI Generate"</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.questions.map((question, index) => (
                    <div key={index} className="relative bg-dark-800 border border-dark-700 rounded-lg p-4">
                      <button
                        onClick={() => handleDeleteQuestion(index)}
                        className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                      <QuestionEditor
                        question={question}
                        index={index}
                        onChange={(updated) => handleUpdateQuestion(index, updated)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-dark-800">
          <button
            onClick={step === 1 ? onClose : () => setStep(1)}
            className="px-6 py-3 bg-dark-800 hover:bg-dark-700 text-white font-medium rounded-lg transition-colors"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={step === 1 ? () => setStep(2) : handleSubmit}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
          >
            {step === 1 ? 'Next: Questions' : 'Create Exam'}
          </button>
        </div>
      </div>
    </div>
  );
}
