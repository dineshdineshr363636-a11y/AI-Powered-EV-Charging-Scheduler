import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import { Search, CalendarCheck, Clock, MapPin, IndianRupee } from 'lucide-react';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';

export const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchBookings = async () => {
    try {
      const res = await adminService.getAllBookings({ status: statusFilter });
      setBookings(res.data || []);
    } catch (err) {
      console.warn('Error loading bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  if (loading) return <Loader text="Loading global booking audits..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Manage Bookings & Charging Sessions
          </h1>
          <p className="text-xs text-slate-500">
            Real-time audit log of reservations, active charging sessions, and cancellations
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs font-bold"
        >
          <option value="">All Statuses</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
          <option value="RESERVED">RESERVED</option>
        </select>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="p-4">Reference</th>
              <th className="p-4">Driver</th>
              <th className="p-4">Station</th>
              <th className="p-4">Slot Schedule</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment</th>
              <th className="p-4 text-right">Booking Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {bookings.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-4 font-mono font-bold text-slate-900 dark:text-white text-[11px]">
                  {b.bookingReference}
                </td>
                <td className="p-4">
                  <p className="font-bold text-slate-800 dark:text-slate-200">{b.userId?.name || 'EV Driver'}</p>
                  <p className="text-[10px] text-slate-400">{b.userId?.phone || b.userId?.email}</p>
                </td>
                <td className="p-4">
                  <p className="font-bold text-slate-800 dark:text-slate-200">{b.stationId?.name}</p>
                  <p className="text-[10px] text-slate-400">{b.portId?.portNumber} ({b.portId?.connectorType})</p>
                </td>
                <td className="p-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {formatDate(b.bookingDate)} <br />
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatTime(b.startTime)} - {formatTime(b.endTime)}
                  </span>
                </td>
                <td className="p-4 font-black text-emerald-600">
                  {formatCurrency(b.amount)}
                </td>
                <td className="p-4">
                  <span className="font-bold text-[10px] uppercase text-slate-500">
                    {b.paymentStatus}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <Badge
                    variant={
                      b.bookingStatus === 'CONFIRMED'
                        ? 'success'
                        : b.bookingStatus === 'COMPLETED'
                        ? 'electric'
                        : b.bookingStatus === 'CANCELLED'
                        ? 'danger'
                        : 'warning'
                    }
                    size="sm"
                    dot
                  >
                    {b.bookingStatus}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
