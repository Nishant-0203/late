import { useState, useEffect } from 'react';
import { Plus, Users, FileText, TrendingUp, Clock } from 'lucide-react';
import StatCard from '@components/dashboard/StatCard';
import CreateExamForm from '@components/admin/CreateExamForm';
import ExamAnalytics from '@components/admin/ExamAnalytics';
import Loader from '@components/common/Loader';
import { adminService } from '@services/admin.service';
import { useUIStore } from '@store/uiStore';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { showNotification } = useUIStore();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getStats();
      setStats(response.data);
    } catch (error) {
      showNotification('error', 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Loading admin panel..." />;
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Admin Panel</h1>
            <p className="text-dark-400">Manage exams and monitor platform performance</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Exam</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={Users}
            trend={stats?.userGrowth}
            color="blue"
          />
          <StatCard
            title="Total Exams"
            value={stats?.totalExams || 0}
            icon={FileText}
            trend={stats?.examGrowth}
            color="purple"
          />
          <StatCard
            title="Active Attempts"
            value={stats?.activeAttempts || 0}
            icon={Clock}
            color="yellow"
          />
          <StatCard
            title="Avg Performance"
            value={`${stats?.avgPerformance || 0}%`}
            icon={TrendingUp}
            trend={stats?.performanceTrend}
            color="green"
          />
        </div>

        {/* Analytics Section */}
        <ExamAnalytics />

        {/* Create Exam Modal */}
        {showCreateForm && (
          <CreateExamForm
            onClose={() => setShowCreateForm(false)}
            onSuccess={() => {
              setShowCreateForm(false);
              loadStats();
            }}
          />
        )}
      </div>
    </div>
  );
}
