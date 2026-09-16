import React from 'react';
import { Clock, Sparkles, Check, Lock } from 'lucide-react';
import { formatTime } from '../../utils/formatters';

export const SlotGrid = ({
  slots = [],
  selectedSlot = null,
  onSelectSlot,
  aiRecommendedTime = null
}) => {
  if (!slots || slots.length === 0) {
    return (
      <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
        <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No time slots found for this port & date.</p>
        <p className="text-xs text-slate-400 mt-1">Please select another charging port or change the date.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {slots.map((slot) => {
        const isBooked = slot.status === 'BOOKED';
        const isReserved = slot.status === 'RESERVED';
        const isSelected = selectedSlot?._id === slot._id;
        const isAiRecommended = aiRecommendedTime && slot.startTime === aiRecommendedTime;
        const isDisabled = isBooked || isReserved;

        return (
          <button
            key={slot._id}
            disabled={isDisabled}
            onClick={() => onSelectSlot(slot)}
            className={`relative p-3.5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
              isDisabled
                ? 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
                : isSelected
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/30 scale-[1.02]'
                : isAiRecommended
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 text-slate-900 dark:text-white ring-2 ring-emerald-500/20 hover:border-emerald-500'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-400 dark:hover:border-emerald-700 hover:shadow-sm'
            }`}
          >
            {/* AI Recommendation Glow Badge */}
            {isAiRecommended && !isSelected && (
              <span className="absolute -top-2.5 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 text-white text-[10px] font-bold shadow-sm">
                <Sparkles className="w-2.5 h-2.5 fill-current" />
                AI BEST
              </span>
            )}

            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-bold font-mono">
                {formatTime(slot.startTime)}
              </span>
              {isSelected ? (
                <Check className="w-4 h-4 text-white" />
              ) : isBooked ? (
                <Lock className="w-3.5 h-3.5 text-slate-400" />
              ) : null}
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className={isSelected ? 'text-emerald-100' : 'text-slate-400'}>
                to {formatTime(slot.endTime)}
              </span>
              <span
                className={`font-semibold capitalize ${
                  isSelected
                    ? 'text-white'
                    : isBooked
                    ? 'text-rose-500'
                    : isReserved
                    ? 'text-amber-500'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {slot.status.toLowerCase()}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
