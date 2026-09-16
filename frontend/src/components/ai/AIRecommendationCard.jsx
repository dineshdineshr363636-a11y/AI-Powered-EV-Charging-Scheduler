import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Clock, MapPin, IndianRupee, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatCurrency } from '../../utils/formatters';

export const AIRecommendationCard = ({ recommendation, isTopPick = false }) => {
  if (!recommendation) return null;

  const {
    station_id,
    name,
    address,
    distance_km,
    estimated_travel_time_min,
    pricing_per_kwh,
    predicted_waiting_time,
    congestion_level,
    ai_confidence_score,
    recommendation_score,
    ai_reasoning = [],
    recommended_time
  } = recommendation;

  const congestionVariant =
    congestion_level === 'LOW' ? 'success' : congestion_level === 'MEDIUM' ? 'warning' : 'danger';

  return (
    <div
      className={`relative rounded-3xl p-6 transition-all duration-300 ${
        isTopPick
          ? 'bg-gradient-to-br from-emerald-50 via-sky-50 to-white dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 border-2 border-emerald-500 shadow-xl shadow-emerald-500/10'
          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-lg'
      }`}
    >
      {isTopPick && (
        <div className="absolute -top-3 left-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-600 to-sky-600 text-white text-xs font-extrabold shadow-md">
          <Sparkles className="w-3.5 h-3.5 fill-current" />
          AI TOP RECOMMENDATION
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{name}</h3>
            <Badge variant={congestionVariant} dot>
              {congestion_level} Congestion
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {address}
          </p>
        </div>

        {/* AI Score Badge */}
        <div className="flex items-center gap-3 self-start sm:self-center">
          <div className="text-right">
            <p className="text-[10px] uppercase font-bold text-slate-400">Match Score</p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {recommendation_score}
              <span className="text-xs font-medium text-slate-400">/100</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 font-semibold uppercase">Predicted Wait</p>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {predicted_waiting_time} min
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 font-semibold uppercase">Distance & Travel</p>
          <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {distance_km} km <span className="text-xs font-normal text-slate-400">({estimated_travel_time_min}m)</span>
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 font-semibold uppercase">Energy Tariff</p>
          <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            ₹{pricing_per_kwh}/kWh
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <p className="text-[10px] text-slate-400 font-semibold uppercase">AI Confidence</p>
          <p className="text-base font-bold text-sky-600 dark:text-sky-400 mt-0.5">
            {Math.round(ai_confidence_score * 100)}%
          </p>
        </div>
      </div>

      {/* AI Reasons Badges */}
      {ai_reasoning.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-xs text-slate-500 font-medium">Why AI picked this:</span>
          {ai_reasoning.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Action CTA */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="text-xs text-slate-500">
          Recommended Slot: <strong className="text-slate-800 dark:text-slate-200">{recommended_time || '18:00'}</strong>
        </div>
        <Link to={`/stations/${station_id}`}>
          <Button variant={isTopPick ? 'primary' : 'outline'} size="sm" icon={ArrowRight}>
            Book Recommended Slot
          </Button>
        </Link>
      </div>
    </div>
  );
};
