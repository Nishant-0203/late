import { useEffect, useState } from 'react';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import Loader from '@components/common/Loader';
import { dashboardService } from '@services/dashboard.service';
import { useUser } from '@clerk/clerk-react';

export default function Leaderboard() {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await dashboardService.getLeaderboard();
      setLeaderboard(response.data?.leaderboard || []);
      setUserRank(response.data?.userRank);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Loading leaderboard..." />;
  }

  const getMedalIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="text-dark-500 font-semibold">#{rank}</span>;
    }
  };

  const getRankBadgeColor = (rank) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500';
      case 2:
        return 'bg-gray-400/10 border-gray-400/30 text-gray-400';
      case 3:
        return 'bg-amber-600/10 border-amber-600/30 text-amber-600';
      default:
        return 'bg-dark-800 border-dark-700 text-dark-400';
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600/10 rounded-2xl mb-4">
            <Trophy className="w-8 h-8 text-primary-500" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Global Leaderboard</h1>
          <p className="text-dark-400">Compete with the best and climb the ranks</p>
        </div>

        {/* User's Rank Card */}
        {userRank && (
          <div className="bg-gradient-to-r from-primary-600/20 to-purple-600/20 border border-primary-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-dark-400 text-sm">Your Current Rank</p>
                  <p className="text-2xl font-bold text-white">#{userRank.rank}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-dark-400 text-sm">Total Points</p>
                <p className="text-2xl font-bold text-white">{userRank.totalPoints}</p>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        <div className="bg-dark-900 border border-dark-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-800">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">
                    Exams Completed
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">
                    Average Score
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">
                    Badges
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-dark-400">
                      No leaderboard data available yet
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((entry, index) => {
                    const rank = index + 1;
                    const isCurrentUser = entry.clerkId === user?.id;

                    return (
                      <tr
                        key={entry._id}
                        className={`transition-colors ${
                          isCurrentUser
                            ? 'bg-primary-600/5'
                            : 'hover:bg-dark-800/50'
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div
                            className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border ${getRankBadgeColor(
                              rank
                            )}`}
                          >
                            {getMedalIcon(rank)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                              {entry.name?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div className="ml-4">
                              <p className="text-white font-medium">
                                {entry.name || 'Anonymous'}
                                {isCurrentUser && (
                                  <span className="ml-2 text-xs text-primary-500 font-semibold">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="text-dark-500 text-sm">{entry.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-white">{entry.stats?.totalExams || 0}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-white font-medium">
                              {(entry.stats?.averageScore || 0).toFixed(1)}%
                            </span>
                            {entry.stats?.averageScore >= 80 && (
                              <TrendingUp className="w-4 h-4 text-green-500 ml-2" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-primary-500 font-semibold">
                            {entry.stats?.totalPoints || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-dark-400">{entry.badges?.length || 0}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stats Footer */}
        {leaderboard.length > 0 && (
          <div className="mt-8 grid md:grid-cols-3 gap-6">
            <div className="bg-dark-900 border border-dark-800 rounded-xl p-6 text-center">
              <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">
                {leaderboard[0]?.stats?.totalPoints || 0}
              </p>
              <p className="text-dark-400 text-sm">Top Score</p>
            </div>
            <div className="bg-dark-900 border border-dark-800 rounded-xl p-6 text-center">
              <Award className="w-8 h-8 text-primary-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{leaderboard.length}</p>
              <p className="text-dark-400 text-sm">Active Competitors</p>
            </div>
            <div className="bg-dark-900 border border-dark-800 rounded-xl p-6 text-center">
              <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">
                {(
                  leaderboard.reduce((acc, entry) => acc + (entry.stats?.averageScore || 0), 0) /
                  leaderboard.length
                ).toFixed(1)}
                %
              </p>
              <p className="text-dark-400 text-sm">Average Score</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
