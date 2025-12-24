import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function RecentExams({ exams }) {
  return (
    <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-6">Recent Exams</h3>
      <div className="space-y-3">
        {exams && exams.length > 0 ? (
          exams.map((exam) => (
            <ExamItem key={exam.id || exam._id || Math.random()} exam={exam} />
          ))
        ) : (
          <p className="text-dark-500 text-sm text-center py-8">
            No recent exams
          </p>
        )}
      </div>
    </div>
  );
}

function ExamItem({ exam }) {
  // Determine status based on exam.status field
  let displayStatus = 'pending';
  if (exam.status === 'completed' || exam.status === 'auto-submitted') {
    displayStatus = exam.isPassed ? 'passed' : 'failed';
  } else if (exam.status === 'in-progress') {
    displayStatus = 'in-progress';
  }

  const statusIcons = {
    passed: <CheckCircle className="w-4 h-4 text-green-400" />,
    failed: <XCircle className="w-4 h-4 text-red-400" />,
    pending: <Clock className="w-4 h-4 text-yellow-400" />,
    'in-progress': <Clock className="w-4 h-4 text-blue-400" />,
  };

  const statusColors = {
    passed: 'text-green-400',
    failed: 'text-red-400',
    pending: 'text-yellow-400',
    'in-progress': 'text-blue-400',
  };

  const statusLabels = {
    passed: 'Passed',
    failed: 'Failed',
    pending: 'Not attempted',
    'in-progress': 'In Progress',
  };

  return (
    <div className="flex items-center justify-between p-4 bg-dark-800/50 rounded-lg hover:bg-dark-800 transition-colors">
      <div className="flex-1">
        <h4 className="text-white font-medium text-sm">{exam.title}</h4>
        <p className="text-dark-500 text-xs mt-1">
          {exam.submittedAt 
            ? format(new Date(exam.submittedAt), 'MMM dd, yyyy') 
            : exam.startedAt 
            ? format(new Date(exam.startedAt), 'MMM dd, yyyy') 
            : 'Not attempted'}
        </p>
      </div>
      <div className="flex items-center space-x-3">
        {exam.status && (exam.status === 'completed' || exam.status === 'auto-submitted') && exam.score !== undefined && (
          <span className="text-white font-semibold text-sm">
            {exam.percentage?.toFixed(0) || 0}%
          </span>
        )}
        {exam.status && (
          <div className="flex items-center space-x-1">
            {statusIcons[displayStatus]}
            <span className={`text-xs ${statusColors[displayStatus]}`}>
              {statusLabels[displayStatus]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
