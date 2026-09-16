import React, { useState, useEffect } from 'react';
import { aiService } from '../../services/aiService';
import { AIRecommendationCard } from '../../components/ai/AIRecommendationCard';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import {
  Sparkles,
  BatteryCharging,
  Clock,
  Navigation,
  Compass,
  Zap,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { CONNECTOR_TYPES } from '../../utils/constants';

export const AIRecommendations = () => {
  const [battery, setBattery] = useState(25);
  const [preferredTime, setPreferredTime] = useState('18:00');
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [connector, setConnector] = useState('CCS2');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [topPick, setTopPick] = useState(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await aiService.getRecommendations({
        lat: 12.9716, // Bangalore Center
        lng: 77.5946,
        date: selectedDate,
        time: preferredTime,
        battery,
        connector
      });

      setRecommendations(res.recommendations || []);
      setTopPick(res.top_recommendation || (res.recommendations && res.recommendations[0]));
    } catch (err) {
      console.warn('AI recommendation error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl p-8 bg-gradient-to-r from-emerald-950 via-slate-900 to-sky-950 text-white border border-emerald-800/40 relative overflow-hidden shadow-xl">
        <div className="max-w-2xl space-y-3 relative z-10">
          <Badge variant="purple" className="bg-purple-900/80 text-purple-200 border-purple-700">
            Intelligent Multi-Objective Optimizer
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            AI Smart Station Recommendation
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Configure your EV status and preferred charging window below. Our machine-learning model scores distance, queuing probability, tariffs, and current bay occupancy to find your optimal stop.
          </p>
        </div>
      </div>

      {/* Control Configuration Panel */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Charging Optimization Parameters
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Battery SoC Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-600 dark:text-slate-400">Current Battery</span>
              <span className="text-emerald-600 font-mono text-sm">{battery}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              step={5}
              value={battery}
              onChange={(e) => setBattery(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <span className="text-[10px] text-slate-400 block">
              Estimated range remaining: ~{Math.round((battery / 100) * 310)} km
            </span>
          </div>

          {/* Time Picker */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400">
              Preferred Charging Time
            </label>
            <select
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="08:00">08:00 AM (Morning Rush)</option>
              <option value="10:00">10:00 AM (Office Arrival)</option>
              <option value="12:00">12:00 PM (Midday Lull)</option>
              <option value="14:00">02:00 PM (Afternoon)</option>
              <option value="16:30">04:30 PM (Pre-rush)</option>
              <option value="18:00">06:00 PM (Peak Evening Rush)</option>
              <option value="20:00">08:00 PM (Evening)</option>
              <option value="22:00">10:00 PM (Late Night - Off-Peak)</option>
            </select>
          </div>

          {/* Connector Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400">
              Charging Connector
            </label>
            <select
              value={connector}
              onChange={(e) => setConnector(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="CCS2">CCS2 (DC Fast / Ultra-Fast)</option>
              <option value="Type 2">Type 2 (AC Normal)</option>
              <option value="CHAdeMO">CHAdeMO</option>
              <option value="Bharat DC-001">Bharat DC-001</option>
            </select>
          </div>

          {/* Action Button */}
          <div className="flex items-end">
            <Button
              onClick={fetchRecommendations}
              variant="primary"
              className="w-full"
              isLoading={loading}
              icon={Sparkles}
            >
              Run AI Optimizer
            </Button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          Ranked Charging Stations & Recommended Slots
        </h2>

        {loading ? (
          <Loader text="Evaluating neural network weights and queuing curves..." />
        ) : recommendations.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No stations found matching criteria.</p>
        ) : (
          <div className="space-y-6">
            {/* Top Pick Highlight */}
            {topPick && (
              <AIRecommendationCard recommendation={topPick} isTopPick={true} />
            )}

            {/* Alternative Stations */}
            <div className="space-y-4 pt-4">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">
                Alternative Stations Nearby
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.slice(1).map((rec) => (
                  <AIRecommendationCard key={rec.station_id} recommendation={rec} isTopPick={false} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
