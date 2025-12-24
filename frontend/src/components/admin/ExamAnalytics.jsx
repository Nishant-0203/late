import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminService } from '@services/admin.service';

export default function ExamAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAnalytics();
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-dark-900 border border-dark-800 rounded-xl p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-dark-800 rounded w-1/4"></div>
          <div className="h-64 bg-dark-800 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Performance Trends */}
      <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-white mb-6">Performance Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analytics?.performanceTrends || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
                borderRadius: '8px',
              }}
            />
            <Line type="monotone" dataKey="avgScore" stroke="#6366f1" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Exam Participation */}
      <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-white mb-6">Exam Participation</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analytics?.participation || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="examTitle" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="attempts" fill="#6366f1" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category Performance */}
      <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-white mb-6">Category Performance</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(analytics?.categoryPerformance || []).map((category) => (
            <div key={category.name} className="bg-dark-800 border border-dark-700 rounded-lg p-4">
              <p className="text-dark-400 text-sm mb-1">{category.name}</p>
              <p className="text-2xl font-bold text-white">{category.avgScore}%</p>
              <div className="mt-2 w-full bg-dark-700 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${category.avgScore}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
