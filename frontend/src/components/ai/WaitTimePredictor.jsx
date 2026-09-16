import React, { useState } from 'react';
import { Clock, Sparkles, TrendingUp, AlertTriangle } from 'lucide-react';
import { aiService } from '../../services/aiService';

export const WaitTimePredictor = ({ stationId, totalPorts = 6, pricing = 14.5 }) => {
  const [selectedTime, setSelectedTime] = useState('18:00');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState({
    predicted_waiting_time: 14.5,
    congestion_level: 'HIGH',
    predicted_occupancy: 5,
    confidence_score: 0.92
  });

  const handleTimeChange = async (time) => {
    setSelectedTime(time);
    setLoading(true);
    try {
      const res = await aiService.getStationPrediction(stationId, {
        date: new Date().toISOString().split('T')[0],
        time
      });
      setPrediction(res.data);
    } catch (err) {
      console.warn('Prediction error', err);
    } finally {
      setLoading(false);
    }
  };

  const hoursList = [
    '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'
  ];

  return (
    <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-50 to-emerald-50/40 dark:from-slate-800/80 dark:to-slate-900 border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-emerald-500" />
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          AI Smart Wait Time Simulator
        </h4>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Select an arrival hour to test the machine-learning model's queue and congestion prediction:
      </p>

      {/* Time Pills */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {hoursList.map((t) => (
          <button
            key={t}
            onClick={() => handleTimeChange(t)}
            className={`py-1.5 px-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTime === t
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Prediction Output */}
      <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-[10px] uppercase font-bold text-slate-400">Est. Wait</p>
          <p className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
            {loading ? '...' : `${prediction.predicted_waiting_time} min`}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase font-bold text-slate-400">Congestion</p>
          <p
            className={`text-base font-extrabold mt-0.5 ${
              prediction.congestion_level === 'LOW'
                ? 'text-emerald-500'
                : prediction.congestion_level === 'MEDIUM'
                ? 'text-amber-500'
                : 'text-rose-500'
            }`}
          >
            {loading ? '...' : prediction.congestion_level}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase font-bold text-slate-400">Confidence</p>
          <p className="text-base font-extrabold text-sky-500 mt-0.5">
            {loading ? '...' : `${Math.round(prediction.confidence_score * 100)}%`}
          </p>
        </div>
      </div>
    </div>
  );
};
