import { Award, Lock } from 'lucide-react';

export default function BadgeGrid({ badges }) {
  return (
    <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-6">Achievements</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {badges && badges.length > 0 ? (
          badges.map((badge) => (
            <BadgeItem key={badge._id} badge={badge} />
          ))
        ) : (
          <div className="col-span-full text-center py-8">
            <Award className="w-12 h-12 text-dark-700 mx-auto mb-2" />
            <p className="text-dark-500 text-sm">No badges earned yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

function BadgeItem({ badge }) {
  const rarityColors = {
    common: 'border-gray-500/30 bg-gray-500/5',
    rare: 'border-blue-500/30 bg-blue-500/5',
    epic: 'border-purple-500/30 bg-purple-500/5',
    legendary: 'border-yellow-500/30 bg-yellow-500/5',
  };

  return (
    <div
      className={`p-4 rounded-lg border ${
        badge.earned
          ? rarityColors[badge.rarity] || rarityColors.common
          : 'border-dark-800 bg-dark-800/30 opacity-50'
      } transition-all hover:scale-105`}
    >
      <div className="flex flex-col items-center text-center space-y-2">
        {badge.earned ? (
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
            <Award className="w-6 h-6 text-white" />
          </div>
        ) : (
          <div className="w-12 h-12 bg-dark-800 rounded-full flex items-center justify-center">
            <Lock className="w-6 h-6 text-dark-600" />
          </div>
        )}
        <div>
          <p className="text-white text-xs font-semibold">{badge.name}</p>
          <p className="text-dark-500 text-xs mt-0.5">{badge.description}</p>
        </div>
      </div>
    </div>
  );
}
