import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Clock, Target, Zap } from 'lucide-react';
import { useUIStore } from '@store/uiStore';
import { aiService } from '@services/ai.service';
import Loader from '@components/common/Loader';

export default function AIPractice() {
  const navigate = useNavigate();
  const { showNotification } = useUIStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    topic: '',
    difficulty: 'medium',
    numberOfQuestions: 10,
  });

  const difficulties = [
    { value: 'easy', label: 'Easy', color: 'green', description: 'Basic concepts' },
    { value: 'medium', label: 'Medium', color: 'yellow', description: 'Intermediate level' },
    { value: 'hard', label: 'Hard', color: 'orange', description: 'Advanced topics' },
    { value: 'expert', label: 'Expert', color: 'red', description: 'Expert level' },
  ];

  const popularTopics = [
    'JavaScript',
    'Python',
    'React', 
    'Data Structures',
    'Algorithms',
    'Web Development',
    'Machine Learning',
    'Database Systems',
    'Operating Systems',
    'Computer Networks',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.topic.trim()) {
      showNotification('error', 'Please enter a topic');
      return;
    }

    try {
      setLoading(true);
      const response = await aiService.generatePracticeExam({
        topic: formData.topic,
        difficulty: formData.difficulty,
        numberOfQuestions: formData.numberOfQuestions,
      });

      if (response.success) {
        showNotification('success', 'Practice exam generated successfully!');
        // Navigate to the exam attempt page
        navigate(`/exam/${response.data.examId}`);
      }
    } catch (error) {
      showNotification('error', error.message || 'Failed to generate exam');
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (topic) => {
    setFormData({ ...formData, topic });
  };

  if (loading) {
    return <Loader fullScreen message="Generating your practice exam with AI..." />;
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            AI Practice Exam Generator
          </h1>
          <p className="text-dark-400 text-lg max-w-2xl mx-auto">
            Generate unlimited practice exams on any topic using AI. Choose your difficulty level
            and start practicing!
          </p>
        </div>

        {/* Main Form */}
        <div className="bg-dark-900 border border-dark-800 rounded-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Topic Input */}
            <div>
              <label className="block text-white font-medium mb-3">
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span>What do you want to practice?</span>
                </div>
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g., JavaScript Arrays, Python Loops, React Hooks..."
                className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
              
              {/* Popular Topics */}
              <div className="mt-4">
                <p className="text-dark-500 text-sm mb-2">Popular topics:</p>
                <div className="flex flex-wrap gap-2">
                  {popularTopics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => handleTopicClick(topic)}
                      className="px-3 py-1.5 bg-dark-800 hover:bg-dark-700 border border-dark-700 rounded-lg text-sm text-dark-300 hover:text-white transition-colors"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Difficulty Selection */}
            <div>
              <label className="block text-white font-medium mb-3">
                <div className="flex items-center space-x-2">
                  <Target className="w-5 h-5" />
                  <span>Difficulty Level</span>
                </div>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {difficulties.map((diff) => (
                  <button
                    key={diff.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, difficulty: diff.value })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.difficulty === diff.value
                        ? `border-${diff.color}-500 bg-${diff.color}-500/10`
                        : 'border-dark-700 bg-dark-800 hover:border-dark-600'
                    }`}
                  >
                    <div className="text-center">
                      <p className={`font-semibold mb-1 ${
                        formData.difficulty === diff.value
                          ? `text-${diff.color}-500`
                          : 'text-white'
                      }`}>
                        {diff.label}
                      </p>
                      <p className="text-xs text-dark-500">{diff.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Questions */}
            <div>
              <label className="block text-white font-medium mb-3">
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>Number of Questions: {formData.numberOfQuestions}</span>
                </div>
              </label>
              <input
                type="range"
                min="5"
                max="30"
                step="5"
                value={formData.numberOfQuestions}
                onChange={(e) => setFormData({ ...formData, numberOfQuestions: parseInt(e.target.value) })}
                className="w-full h-2 bg-dark-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-sm text-dark-500 mt-2">
                <span>5 questions</span>
                <span>30 questions</span>
              </div>
            </div>

            {/* Estimated Time */}
            <div className="bg-dark-800 border border-dark-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-primary-500" />
                  <div>
                    <p className="text-white font-medium">Estimated Time</p>
                    <p className="text-dark-500 text-sm">Based on your selections</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-500">
                    {formData.numberOfQuestions * 2} min
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-5 h-5" />
              <span>{loading ? 'Generating...' : 'Generate Practice Exam'}</span>
            </button>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-primary-500/10 border border-primary-500/30 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <Sparkles className="w-6 h-6 text-primary-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-white font-semibold mb-2">How it works</h3>
              <ul className="text-dark-400 space-y-1 text-sm">
                <li>• AI generates unique questions based on your topic</li>
                <li>• Questions are tailored to your chosen difficulty level</li>
                <li>• You can take the same exam multiple times for practice</li>
                <li>• Track your progress and improve your skills</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
