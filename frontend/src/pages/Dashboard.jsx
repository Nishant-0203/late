import { useEffect, useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { BookOpen, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import StatCard from '@components/dashboard/StatCard';
import ScoreGraph from '@components/dashboard/ScoreGraph';
import RecentExams from '@components/dashboard/RecentExams';
import BadgeGrid from '@components/dashboard/BadgeGrid';
import Loader from '@components/common/Loader';
import { dashboardService } from '@services/dashboard.service';

export default function Dashboard() {
  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [badges, setBadges] = useState([]);
  const [recentExams, setRecentExams] = useState([]);

  useEffect(() => {
    if (isLoaded && user) {
      loadDashboardData();
    }
  }, [isLoaded, user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true); 
      const [statsData, trendsData, badgesData, examsData] = await Promise.all([
        dashboardService.getUserStats(),
        dashboardService.getScoreTrends(),
        dashboardService.getBadges(),
        dashboardService.getRecentExams(),
      ]);

      setStats(statsData.data || {});
      setTrends(trendsData.data || []);
      const earnedBadges = (badgesData.data?.earned || []).map(b => ({ ...b, earned: true }));
      const availableBadges = (badgesData.data?.available || []).map(b => ({ ...b, earned: false }));
      setBadges([...earnedBadges, ...availableBadges]);
      setRecentExams(examsData.data || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return <Loader fullScreen message="Loading dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.firstName || 'Student'}! 👋
          </h1>
          <p className="text-dark-400">Track your progress and continue your learning journey</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Exams"
            value={stats?.totalExams || 0}
            icon={BookOpen}
            color="primary"
          />
          <StatCard
            title="Exams Passed"
            value={stats?.examsPassed || 0}
            icon={CheckCircle}
            color="green"
          />
          <StatCard
            title="Avg Score"
            value={`${stats?.averageScore?.toFixed(1) || 0}%`}
            icon={TrendingUp}
            color="blue"
            trend={stats?.scoreImprovement ? {
              value: `${stats.scoreImprovement}%`,
              positive: stats.scoreImprovement > 0
            } : null}
          />
          <StatCard
            title="Scheduled"
            value={stats?.scheduledExams || 0}
            icon={Clock}
            color="purple"
          />
        </div>

        {/* Score Trends & Recent Exams */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <ScoreGraph data={trends} />
          <RecentExams exams={recentExams} />
        </div>

        {/* Badges */}
        <BadgeGrid badges={badges} />
      </div>
    </div>
  );
}
