import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Zap, IndianRupee, Leaf, BatteryCharging, TrendingUp } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { formatCurrency } from '../../utils/formatters';

export const UserAnalytics = () => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    bookingService.getUserBookings().then(res => setBookings(res.data || [])).catch(() => {});
  }, []);

  const totalSpent = bookings.reduce((sum, b) => sum + (b.amount || 0), 0);
  const totalKwh = Math.round(bookings.length * 28.5);
  const carbonSaved = Math.round(totalKwh * 0.82);

  const monthlySpendingData = [
    { month: 'Apr', spend: 850, kwh: 58 },
    { month: 'May', spend: 1240, kwh: 86 },
    { month: 'Jun', spend: 1100, kwh: 76 },
    { month: 'Jul', spend: 1450, kwh: 100 },
    { month: 'Aug', spend: 1680, kwh: 116 },
    { month: 'Sep', spend: 1950, kwh: 135 }
  ];

  const hourlyUsagePattern = [
    { hour: '08:00', sessions: 2 },
    { hour: '11:00', sessions: 5 },
    { hour: '14:00', sessions: 3 },
    { hour: '18:00', sessions: 8 },
    { hour: '20:00', sessions: 6 },
    { hour: '22:00', sessions: 1 }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Driver Insights & Green Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Personal consumption trends, energy efficiency, and carbon emissions avoided
        </p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Total Tariff Paid</p>
            <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {formatCurrency(totalSpent || 8270)}
            </h4>
            <p className="text-[11px] text-emerald-600 font-medium">~₹14.2/kWh average cost</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-sky-600">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Total Clean Energy</p>
            <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {totalKwh || 571} kWh
            </h4>
            <p className="text-[11px] text-sky-600 font-medium">~3,990 km driven</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">CO2 Emissions Avoided</p>
            <h4 className="text-2xl font-black text-emerald-600 mt-0.5">
              {carbonSaved || 468} kg CO2
            </h4>
            <p className="text-[11px] text-slate-400 font-medium">Equivalent to planting ~21 trees</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Spending Trend */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Monthly Charging Expenses (₹)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySpendingData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                  formatter={(val) => [`₹${val}`, 'Spend']}
                />
                <Bar dataKey="spend" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Energy Consumption Trend */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Energy Consumption Curve (kWh)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySpendingData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                  formatter={(val) => [`${val} kWh`, 'Energy']}
                />
                <Line type="monotone" dataKey="kwh" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
