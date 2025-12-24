import { Clock, AlertTriangle } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function Timer({ timeLeft, onTimeUp }) {
  const hasCalledTimeUp = useRef(false);

  useEffect(() => {
    if (timeLeft <= 0 && !hasCalledTimeUp.current) {
      hasCalledTimeUp.current = true;
      onTimeUp?.();
    }
  }, [timeLeft, onTimeUp]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isWarning = timeLeft <= 300; // 5 minutes
  const isCritical = timeLeft <= 60; // 1 minute

  return (
    <div
      className={`flex items-center space-x-3 px-4 py-3 rounded-lg border ${
        isCritical
          ? 'bg-red-500/10 border-red-500/30 animate-pulse'
          : isWarning
          ? 'bg-yellow-500/10 border-yellow-500/30'
          : 'bg-dark-800 border-dark-700'
      }`}
    >
      {(isWarning || isCritical) && (
        <AlertTriangle className={`w-5 h-5 ${isCritical ? 'text-red-400' : 'text-yellow-400'}`} />
      )}
      <Clock className={`w-5 h-5 ${isCritical ? 'text-red-400' : isWarning ? 'text-yellow-400' : 'text-primary-400'}`} />
      <div>
        <p className="text-dark-500 text-xs">Time Remaining</p>
        <p
          className={`font-mono font-bold text-lg ${
            isCritical ? 'text-red-400' : isWarning ? 'text-yellow-400' : 'text-white'
          }`}
        >
          {formatTime(timeLeft)}
        </p>
      </div>
    </div>
  );
}
