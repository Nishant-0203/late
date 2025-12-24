import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Trophy, Clock, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import Loader from '@components/common/Loader';
import { attemptService } from '@services/attempt.service';

export default function Result() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadResult();
  }, [attemptId]);

  const loadResult = async () => {
    try {
      setLoading(true);
      const response = await attemptService.getResult(attemptId);
      setResult(response.data);
    } catch (error) {
      console.error('Failed to load result:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Loading results..." />;
  }

  if (!result) return null;

  const isPassed = result.score >= result.exam.passingMarks;
  const scorePercentage = (result.score / result.exam.totalMarks) * 100;

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Result Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${
            isPassed ? 'bg-green-500/10' : 'bg-red-500/10'
          }`}>
            {isPassed ? (
              <CheckCircle className="w-12 h-12 text-green-400" />
            ) : (
              <XCircle className="w-12 h-12 text-red-400" />
            )}
          </div>
          
          <h1 className={`text-4xl font-bold mb-2 ${isPassed ? 'text-green-400' : 'text-red-400'}`}>
            {isPassed ? 'Congratulations!' : 'Keep Practicing!'}
          </h1>
          <p className="text-dark-400 text-lg">
            {isPassed ? 'You have passed the exam' : 'You did not meet the passing criteria'}
          </p>
        </motion.div>

        {/* Score Card */}
        <div className="bg-dark-900 border border-dark-800 rounded-xl p-8 mb-8">
          <div className="text-center mb-8">
            <p className="text-dark-500 text-sm mb-2">Your Score</p>
            <div className="relative inline-block">
              <div className="text-6xl font-bold text-white">
                {result.score}
                <span className="text-3xl text-dark-500">/{result.exam.totalMarks}</span>
              </div>
              <div className={`text-2xl font-semibold mt-2 ${
                scorePercentage >= 75 ? 'text-green-400' :
                scorePercentage >= 50 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {scorePercentage.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            <StatItem
              icon={Target}
              label="Accuracy"
              value={`${result.accuracy?.toFixed(1) || 0}%`}
              color="blue"
            />
            <StatItem
              icon={Clock}
              label="Time Taken"
              value={`${result.timeTaken || 0} min`}
              color="purple"
            />
            <StatItem
              icon={Trophy}
              label="Rank"
              value={`#${result.rank || '-'}`}
              color="yellow"
            />
          </div>
        </div>

        {/* Performance Details */}
        <div className="bg-dark-900 border border-dark-800 rounded-xl p-8 mb-8">
          <h3 className="text-xl font-semibold text-white mb-6">Performance Details</h3>
          
          <div className="space-y-4">
            <DetailRow
              label="Total Questions"
              value={result.totalQuestions}
            />
            <DetailRow
              label="Correct Answers"
              value={result.correctAnswers}
              valueColor="text-green-400"
            />
            <DetailRow
              label="Wrong Answers"
              value={result.wrongAnswers}
              valueColor="text-red-400"
            />
            <DetailRow
              label="Unanswered"
              value={result.unanswered}
              valueColor="text-yellow-400"
            />
            <div className="border-t border-dark-800 pt-4">
              <DetailRow
                label="Passing Marks"
                value={`${result.exam.passingMarks}/${result.exam.totalMarks}`}
                bold
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => navigate('/exams')}
            className="px-6 py-3 bg-dark-800 hover:bg-dark-700 text-white font-medium rounded-lg transition-colors"
          >
            Browse Exams
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

function StatItem({ icon: Icon, label, value, color }) {
  const colorClasses = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    yellow: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  };

  return (
    <div className="text-center">
      <div className={`w-12 h-12 rounded-lg border flex items-center justify-center mx-auto mb-3 ${colorClasses[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-dark-500 text-sm mb-1">{label}</p>
      <p className="text-white text-2xl font-bold">{value}</p>
    </div>
  );
}

function DetailRow({ label, value, valueColor = 'text-white', bold = false }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-dark-400">{label}</span>
      <span className={`${valueColor} ${bold ? 'font-bold text-lg' : 'font-medium'}`}>
        {value}
      </span>
    </div>
  );
}
