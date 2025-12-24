import { Clock, BookOpen, TrendingUp, Calendar, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ExamCard({ exam }) {
  const navigate = useNavigate();

  const getDifficultyColor = (difficulty) => {
    const colors = {
      easy: 'text-green-400 bg-green-500/10 border-green-500/20',
      medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
      hard: 'text-red-400 bg-red-500/10 border-red-500/20',
    };
    return colors[difficulty] || colors.medium;
  };

  const getStatusBadge = () => {
    const now = new Date();
    const startTime = new Date(exam.startTime);
    const endTime = new Date(exam.endTime);

    if (now < startTime) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
          Upcoming
        </span>
      );
    } else if (now > endTime) {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20 rounded">
          Ended
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20 rounded animate-pulse">
          Live
        </span>
      );
    }
  };

  return (
    <div className="bg-dark-900 border border-dark-800 rounded-xl p-6 hover:border-primary-500/50 transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            {exam.isPractice && (
              <span className="px-2 py-1 text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>AI Practice</span>
              </span>
            )}
            {!exam.isPractice && getStatusBadge()}
            <span className={`px-2 py-1 text-xs font-medium border rounded ${getDifficultyColor(exam.difficulty)}`}>
              {exam.difficulty}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors">
            {exam.title}
          </h3>
          <p className="text-dark-400 text-sm mt-2 line-clamp-2">{exam.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <InfoItem icon={Clock} label="Duration" value={`${exam.duration} min`} />
        <InfoItem icon={BookOpen} label="Questions" value={exam.questionCount || 'N/A'} />
        <InfoItem icon={TrendingUp} label="Total Marks" value={exam.totalMarks} />
        <InfoItem icon={Calendar} label="Category" value={exam.category} />
      </div>

      <button
        onClick={() => navigate(`/exams/${exam._id}`)}
        className="w-full px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
      >
        View Details
      </button>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center space-x-2">
      <Icon className="w-4 h-4 text-dark-500" />
      <div>
        <p className="text-dark-500 text-xs">{label}</p>
        <p className="text-white text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
