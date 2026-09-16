import React from 'react';

export const CongestionMeter = ({ level = 'LOW', score = 0.25 }) => {
  const levels = {
    LOW: { label: 'Low Congestion', color: 'bg-emerald-500', percent: '25%', text: 'text-emerald-600 dark:text-emerald-400' },
    MEDIUM: { label: 'Moderate Traffic', color: 'bg-amber-500', percent: '65%', text: 'text-amber-600 dark:text-amber-400' },
    HIGH: { label: 'High Congestion / Queue', color: 'bg-rose-500', percent: '95%', text: 'text-rose-600 dark:text-rose-400' }
  };

  const current = levels[level] || levels.LOW;

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-400">Live Congestion Level</span>
        <span className={`font-bold ${current.text}`}>{current.label}</span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${current.color}`}
          style={{ width: current.percent }}
        />
      </div>
    </div>
  );
};
