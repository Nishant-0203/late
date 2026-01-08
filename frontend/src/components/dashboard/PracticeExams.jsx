import { Sparkles, Clock, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PracticeExams({ exams }) {
  const navigate = useNavigate();
 
  if (!exams || exams.length === 0) {
    return (
      <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Practice Exams</h3>
          <button
            onClick={() => navigate('/ai-practice')}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate New</span>
          </button>
        </div>
        <div className="text-center py-8">
          <Sparkles className="w-12 h-12 text-dark-700 mx-auto mb-3" />
          <p className="text-dark-500 mb-4">No practice exams yet</p>
          <button
            onClick={() => navigate('/ai-practice')}
            className="px-4 py-2 bg-dark-800 hover:bg-dark-700 text-white text-sm rounded-lg transition-colors"
          >
            Start Practicing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Recent Practice Exams</h3>
        <button
          onClick={() => navigate('/ai-practice')}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Generate New</span>
        </button>
      </div>

      <div className="space-y-3">
        {exams.map((exam) => (
          <PracticeExamCard key={exam.id} exam={exam} />
        ))}
      </div>
    </div>
  );
}

function PracticeExamCard({ exam }) {
  const navigate = useNavigate();

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: 'text-green-400',
      medium: 'text-yellow-400',
      hard: 'text-orange-400',
      expert: 'text-red-400',
    };
    return colors[difficulty] || colors.medium;
  };

  return (
    <div className="bg-dark-800 border border-dark-700 rounded-lg p-4 hover:border-primary-500/50 transition-all group cursor-pointer">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <h4 className="text-white font-medium group-hover:text-primary-400 transition-colors">
              {exam.title}
            </h4>
          </div>
          <div className="flex items-center space-x-4 text-sm text-dark-400">
            <div className="flex items-center space-x-1">
              <Target className="w-3 h-3" />
              <span className={getDifficultyColor(exam.difficulty)}>{exam.difficulty}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{exam.percentage?.toFixed(1)}% scored</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate(`/exam/${exam.examId}`)}
          className="px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white text-sm rounded-lg transition-colors"
        >
          Retake
        </button>
      </div>
    </div>
  );
}
