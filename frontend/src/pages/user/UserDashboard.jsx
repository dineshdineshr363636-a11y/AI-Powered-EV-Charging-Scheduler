import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { aiService } from '../../services/aiService';
import {
  Zap,
  BatteryCharging,
  Calendar,
  IndianRupee,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock,
  ShieldCheck,
  TrendingUp,
  Leaf
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';

export const UserDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);

  const vehicle = user?.vehicle || (user?.vehicles && user.vehicles[0]) || {
    vehicleModel: 'Tata Nexon EV Max',
    vehicleNumber: 'KA-01-EV-2024',
    batteryCapacity: 40.5,
    currentBatteryPercentage: 42,
    chargingType: 'CCS2'
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [bookingsRes, aiRes] = await Promise.all([
          bookingService.getUserBookings().catch(() => ({ data: [] })),
          aiService.getRecommendations({ lat: 12.9716, lng: 77.5946, battery: vehicle.currentBatteryPercentage }).catch(() => ({ recommendations: [] }))
        ]);
        setBookings(bookingsRes.data || []);
        if (aiRes.recommendations && aiRes.recommendations.length > 0) {
          setAiRecommendation(aiRes.top_recommendation || aiRes.recommendations[0]);
        }
      } catch (err) {
        console.warn('Dashboard fetch error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const upcomingBooking = bookings.find(
    (b) => b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'RESERVED'
  );

  const completedBookings = bookings.filter((b) => b.bookingStatus === 'COMPLETED');
  const totalSpent = bookings
    .filter((b) => b.paymentStatus === 'PAID')
    .reduce((sum, b) => sum + (b.amount || 0), 0);
  const totalEnergyKwh = Math.round(completedBookings.length * 28.5);
  const carbonSavedKg = Math.round(totalEnergyKwh * 0.82); // ~0.82 kg CO2 saved per kWh vs ICE

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Congestion Minimizer Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {user?.name || 'EV Driver'}!
          </h1>
          <p className="text-xs sm:text-sm text-white/90">
            Registered Vehicle: <strong>{vehicle.vehicleModel}</strong> ({vehicle.vehicleNumber})
          </p>
        </div>

        {/* Battery Widget */}
        <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center gap-4 self-stretch md:self-auto justify-between md:justify-start">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <BatteryCharging className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-white/70">Estimated State of Charge</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black">{vehicle.currentBatteryPercentage || 45}%</span>
              <span className="text-xs text-emerald-200">
                ~{Math.round((vehicle.currentBatteryPercentage / 100) * 310)} km range
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Charges</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{bookings.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Sessions booked</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Spent</p>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-sky-600">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{formatCurrency(totalSpent)}</p>
          <p className="text-[11px] text-slate-500 mt-1">All charging sessions</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Energy Charged</p>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{totalEnergyKwh} kWh</p>
          <p className="text-[11px] text-slate-500 mt-1">Clean grid energy</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">CO2 Avoided</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
              <Leaf className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600">{carbonSavedKg} kg</p>
          <p className="text-[11px] text-slate-500 mt-1">Emissions saved vs petrol</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Next / Upcoming Booking Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Upcoming Session</h2>
            <Link to="/bookings" className="text-xs font-bold text-emerald-600 hover:underline">
              View All Bookings &rarr;
            </Link>
          </div>

          {upcomingBooking ? (
            <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-emerald-500/50 dark:border-emerald-700/50 shadow-lg relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge variant="success" dot className="mb-2">
                    {upcomingBooking.bookingStatus}
                  </Badge>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {upcomingBooking.stationId?.name || 'EV Station'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {upcomingBooking.stationId?.address || 'Bengaluru'}
                  </p>
                </div>

                <div className="text-right font-mono text-xs p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Booking Reference</p>
                  <p className="text-sm font-black text-emerald-600">{upcomingBooking.bookingReference}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 my-5 py-3 border-y border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Date:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {formatDate(upcomingBooking.bookingDate)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Slot Time:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {formatTime(upcomingBooking.startTime)} - {formatTime(upcomingBooking.endTime)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Gun Type:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {upcomingBooking.portId?.connectorType || 'CCS2'} ({upcomingBooking.portId?.powerOutput || 60}kW)
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${upcomingBooking.stationId?.latitude},${upcomingBooking.stationId?.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-600 dark:text-slate-300 font-semibold hover:text-emerald-600 flex items-center gap-1"
                >
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  Turn-by-Turn Navigation
                </a>
                <Link to={`/bookings/${upcomingBooking._id}`}>
                  <Button variant="primary" size="sm" icon={ArrowRight}>
                    View Digital Pass
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">No Upcoming Charging Sessions</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Reserve your spot now at a nearby station to bypass queues and guarantee your charging port.
              </p>
              <Link to="/stations" className="inline-block pt-2">
                <Button variant="primary" size="sm">Book Charging Slot</Button>
              </Link>
            </div>
          )}

          {/* Recent History List */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Charging Sessions</h3>
            {bookings.length === 0 ? (
              <p className="text-xs text-slate-500">No prior sessions recorded.</p>
            ) : (
              <div className="space-y-2">
                {bookings.slice(0, 4).map((b) => (
                  <div
                    key={b._id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200">{b.stationId?.name}</h4>
                      <p className="text-slate-400 mt-0.5">
                        {formatDate(b.bookingDate)} • {formatTime(b.startTime)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-600">{formatCurrency(b.amount)}</p>
                      <Badge variant={b.bookingStatus === 'COMPLETED' ? 'success' : b.bookingStatus === 'CANCELLED' ? 'danger' : 'electric'} size="sm">
                        {b.bookingStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mini AI Recommendation Sidebar */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <h2 className="text-lg font-black text-slate-900 dark:text-white">AI Quick Match</h2>
          </div>

          {aiRecommendation ? (
            <div className="rounded-3xl p-6 bg-gradient-to-br from-emerald-50/70 to-sky-50/40 dark:from-slate-900 dark:to-emerald-950/30 border border-emerald-300 dark:border-emerald-800 shadow-md space-y-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  Optimal Choice
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-2">
                  {aiRecommendation.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{aiRecommendation.address}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Predicted Wait</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {aiRecommendation.predicted_waiting_time} min
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Match Score</span>
                  <p className="text-sm font-black text-emerald-600 mt-0.5">
                    {aiRecommendation.recommendation_score}/100
                  </p>
                </div>
              </div>

              <Link to={`/stations/${aiRecommendation.station_id}`} className="block">
                <Button variant="primary" size="sm" className="w-full">
                  Book AI Picked Slot
                </Button>
              </Link>
            </div>
          ) : (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
              Loading recommendations...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
