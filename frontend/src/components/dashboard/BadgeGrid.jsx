import { Award, Lock, Star, Zap, CheckCircle } from 'lucide-react';

const RARITY_CONFIG = {
  common:    { border: 'border-gray-500/40',    bg: 'bg-gray-500/10',    glow: '',                         label: 'Common',    labelColor: 'text-gray-400',    ring: 'ring-gray-500/20' },
  rare:      { border: 'border-blue-500/50',    bg: 'bg-blue-500/10',    glow: 'shadow-blue-500/20',       label: 'Rare',      labelColor: 'text-blue-400',    ring: 'ring-blue-500/20' },
  epic:      { border: 'border-purple-500/60',  bg: 'bg-purple-500/10',  glow: 'shadow-purple-500/25',     label: 'Epic',      labelColor: 'text-purple-400',  ring: 'ring-purple-500/20' },
  legendary: { border: 'border-yellow-500/70',  bg: 'bg-yellow-500/10',  glow: 'shadow-yellow-500/30',     label: 'Legendary', labelColor: 'text-yellow-400',  ring: 'ring-yellow-500/30' },
};

export default function BadgeGrid({ badges }) {
  const earned = badges?.filter(b => b.earned) || [];
  const locked = badges?.filter(b => !b.earned) || [];

  return (
    <div className="bg-dark-900 border border-dark-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Achievements</h3>
          <p className="text-dark-400 text-sm mt-0.5">
            {earned.length} earned &bull; {locked.length} locked
          </p>
        </div>
        {earned.length > 0 && (
          <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-3 py-1">
            <Star className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-yellow-400 text-xs font-semibold">
              {badges.reduce((s, b) => b.earned ? s + (b.points || 0) : s, 0)} pts
            </span>
          </div>
        )}
      </div>

      {badges && badges.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
          {/* Earned first */}
          {earned.map((badge) => (
            <BadgeItem key={badge._id || badge.name} badge={badge} />
          ))}
          {/* Then locked */}
          {locked.map((badge) => (
            <BadgeItem key={badge._id || badge.name} badge={badge} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Award className="w-14 h-14 text-dark-700 mx-auto mb-3" />
          <p className="text-dark-400 text-sm font-medium">No badges yet</p>
          <p className="text-dark-600 text-xs mt-1">Complete exams to unlock achievements</p>
        </div>
      )}
    </div>
  );
}

function BadgeItem({ badge }) {
  const rarity = RARITY_CONFIG[badge.rarity] || RARITY_CONFIG.common;
  const progress = badge.progress;
  const pct = progress ? Math.min(100, Math.round(progress.percentage)) : 0;

  return (
    <div
      className={`relative p-3.5 rounded-xl border transition-all duration-200 ${
        badge.earned
          ? `${rarity.border} ${rarity.bg} shadow-lg ${rarity.glow} hover:scale-105 hover:shadow-xl ring-1 ${rarity.ring}`
          : 'border-dark-800 bg-dark-800/20 opacity-60 hover:opacity-80'
      }`}
    >
      {/* Earned checkmark */}
      {badge.earned && (
        <div className="absolute -top-1.5 -right-1.5">
          <CheckCircle className="w-4 h-4 text-green-400 fill-dark-900" />
        </div>
      )}

      <div className="flex flex-col items-center text-center space-y-2">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
            badge.earned
              ? `bg-gradient-to-br ${badge.rarity === 'legendary' ? 'from-yellow-400/30 to-yellow-600/20' : badge.rarity === 'epic' ? 'from-purple-400/30 to-purple-600/20' : badge.rarity === 'rare' ? 'from-blue-400/30 to-blue-600/20' : 'from-gray-400/20 to-gray-600/10'}`
              : 'bg-dark-800'
          }`}
        >
          {badge.earned ? (
            <span role="img" aria-label={badge.name}>{badge.icon || '🏅'}</span>
          ) : (
            <Lock className="w-5 h-5 text-dark-600" />
          )}
        </div>

        {/* Name & description */}
        <div>
          <p className={`text-xs font-semibold leading-tight ${ badge.earned ? 'text-white' : 'text-dark-400'}`}>
            {badge.name}
          </p>
          <p className="text-dark-500 text-xs mt-0.5 leading-tight line-clamp-2">
            {badge.description}
          </p>
        </div>

        {/* Rarity label */}
        <span className={`text-[10px] font-bold uppercase tracking-wider ${badge.earned ? rarity.labelColor : 'text-dark-600'}`}>
          {rarity.label}
        </span>

        {/* Points */}
        {badge.earned && badge.points > 0 && (
          <div className="flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-yellow-500" />
            <span className="text-[10px] text-yellow-500 font-semibold">{badge.points} pts</span>
          </div>
        )}

        {/* Progress bar for locked badges */}
        {!badge.earned && progress && (
          <div className="w-full space-y-1">
            <div className="w-full bg-dark-800 rounded-full h-1">
              <div
                className="bg-primary-500 h-1 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[10px] text-dark-500">
              {progress.current}/{progress.required}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
