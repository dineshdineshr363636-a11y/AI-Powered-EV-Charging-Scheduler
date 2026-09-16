import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Cpu,
  Users,
  CalendarCheck,
  CreditCard,
  Sparkles,
  ArrowLeft,
  Zap
} from 'lucide-react';

export const AdminSidebar = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Stations', path: '/admin/stations', icon: MapPin },
    { label: 'Charging Ports', path: '/admin/ports', icon: Cpu },
    { label: 'Bookings', path: '/admin/bookings', icon: CalendarCheck },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Payments & Revenue', path: '/admin/payments', icon: CreditCard },
    { label: 'AI Analytics', path: '/admin/ai-analytics', icon: Sparkles }
  ];

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-screen p-4 flex flex-col justify-between">
      <div>
        {/* Admin Header */}
        <div className="flex items-center gap-2.5 px-3 py-3 mb-6 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900">
          <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white font-bold">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black text-purple-900 dark:text-purple-200 uppercase tracking-wider">
              Control Panel
            </h3>
            <p className="text-[11px] text-purple-600 dark:text-purple-400">Admin Operations</p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Return to App Button */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Driver View</span>
        </Link>
      </div>
    </aside>
  );
};
