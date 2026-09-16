import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Heart, ShieldCheck, Activity, Cpu } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Project Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">VoltSync AI</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              AI-Powered Electric Vehicle Charging Scheduler and Smart Congestion Minimizer. Built with MERN Stack and Scikit-Learn.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              AI Inference Engine: Operational (v1.0)
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Platform</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li><Link to="/stations" className="hover:text-emerald-500 transition-colors">Find Charging Stations</Link></li>
              <li><Link to="/ai-recommendations" className="hover:text-emerald-500 transition-colors">AI Optimal Recommendation</Link></li>
              <li><Link to="/dashboard" className="hover:text-emerald-500 transition-colors">Driver Dashboard</Link></li>
              <li><Link to="/analytics" className="hover:text-emerald-500 transition-colors">Usage & Carbon Analytics</Link></li>
            </ul>
          </div>

          {/* Technology Highlights */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">AI & Tech Stack</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-sky-500" /> Random Forest & Gradient Boosting</li>
              <li className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-emerald-500" /> Real-Time Socket.io WebSockets</li>
              <li className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-indigo-500" /> Razorpay Secured Checkout</li>
            </ul>
          </div>

          {/* Final-Year College Project Footer */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Academic Project</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Developed as a Major Final-Year Project demonstration for Computer Science & Engineering.
            </p>
            <div className="mt-4 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
              ⚡ Multi-Factor Heuristic & ML Congestion Optimizer
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-4">
          <p>© 2026 VoltSync AI. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> for sustainable mobility.
          </p>
        </div>
      </div>
    </footer>
  );
};
