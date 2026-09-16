import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  TrendingDown,
  ArrowRight,
  BatteryCharging,
  Cpu,
  BarChart3,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const LandingPage = () => {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <Badge variant="success" dot className="py-1 px-3.5 text-xs">
            AI-Powered Smart Grid & Scheduling
          </Badge>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Never Wait at an EV Station Again.{' '}
            <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 bg-clip-text text-transparent">
              Predict & Reserve with AI.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
            VoltSync uses machine-learning models to forecast station queues, minimize congestion during peak hours, and reserve your guaranteed charging slot in advance.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/stations">
              <Button variant="primary" size="lg" icon={ArrowRight}>
                Find Nearby Charging Stations
              </Button>
            </Link>
            <Link to="/ai-recommendations">
              <Button variant="electric" size="lg" icon={Sparkles}>
                Try AI Recommendation
              </Button>
            </Link>
          </div>

          {/* Quick trust metrics */}
          <div className="pt-8 grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-800 max-w-lg mx-auto text-left">
            <div>
              <p className="text-2xl font-black text-emerald-600">35%</p>
              <p className="text-xs text-slate-500 font-medium">Wait Time Reduction</p>
            </div>
            <div>
              <p className="text-2xl font-black text-sky-600">98.5%</p>
              <p className="text-xs text-slate-500 font-medium">AI Accuracy</p>
            </div>
            <div>
              <p className="text-2xl font-black text-indigo-600">100%</p>
              <p className="text-xs text-slate-500 font-medium">Guaranteed Slots</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live AI Recommendation Preview Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white relative overflow-hidden shadow-2xl border border-emerald-900/50">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
            <div className="space-y-4">
              <Badge variant="purple" className="bg-purple-900/60 text-purple-300 border-purple-700">
                Machine Learning Microservice
              </Badge>
              <h2 className="text-3xl font-extrabold tracking-tight">
                How Our AI Optimizer Works
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Rather than generic booking, our algorithm assesses 5 real-time dimensions: Great-Circle travel distance, current bay occupancy, historical rush-hour queues, charging tariffs, and your vehicle's SoC.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Random Forest & Gradient Boosting ensembles for waiting time prediction
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Real-time WebSocket slot status propagation across all drivers
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Automated double-booking prevention with atomic MongoDB locking
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-800/80 backdrop-blur-md p-6 border border-slate-700/80 shadow-inner space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <span className="font-bold text-sm">Live AI Recommendation Simulation</span>
                </div>
                <span className="text-xs text-emerald-400 font-mono">92% Match</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Station:</span>
                  <span className="font-bold text-white">Tata Power EZ Charge - Indiranagar</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Predicted Wait Time:</span>
                  <span className="font-bold text-emerald-400">0 - 2 mins (Zero Queue)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Congestion Level:</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">LOW</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Best Recommended Slot:</span>
                  <span className="font-bold text-sky-400">6:30 PM (60kW Fast Gun)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Engineered for Everyday EV Mobility
          </h2>
          <p className="text-sm text-slate-500">
            A comprehensive suite of smart charging capabilities designed to resolve India's growing charging bottlenecks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-emerald-500 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Zero Wait Time</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Book your charging bay ahead of time. Your slot is guaranteed and protected by an automated 10-minute payment grace period.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-sky-500 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-sky-600">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Congestion Forecasting</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Pre-trained regressors and classifiers calculate station rush hours so you can re-route to off-peak slots with cheaper rates.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 hover:border-purple-500 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Instant UPI & QR Pass</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Razorpay integrated checkout with seamless digital QR boarding passes. Pull up, scan, and start charging.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
