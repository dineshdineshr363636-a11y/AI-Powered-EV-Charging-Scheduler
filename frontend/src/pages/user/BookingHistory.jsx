import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import {
  Calendar,
  Clock,
  MapPin,
  IndianRupee,
  ShieldCheck,
  AlertTriangle,
  Navigation,
  QrCode
} from 'lucide-react';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';

export const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = async () => {
    try {
      const res = await bookingService.getUserBookings();
      setBookings(res.data || []);
    } catch (err) {
      console.warn('Error fetching bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async () => {
    if (!selectedBooking) return;
    setCancelling(true);
    try {
      await bookingService.cancelBooking(selectedBooking._id, cancelReason);
      setCancelModalOpen(false);
      setSelectedBooking(null);
      setCancelReason('');
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  const filtered = bookings.filter((b) => {
    if (activeTab === 'UPCOMING') {
      return b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'RESERVED';
    }
    if (activeTab === 'COMPLETED') {
      return b.bookingStatus === 'COMPLETED';
    }
    if (activeTab === 'CANCELLED') {
      return b.bookingStatus === 'CANCELLED';
    }
    return true;
  });

  if (loading) return <Loader text="Loading your EV booking records..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            My Charging Bookings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            View active passes, past charging history, and digital invoices
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl self-start">
          {['ALL', 'UPCOMING', 'COMPLETED', 'CANCELLED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Bookings in this Category</h3>
          <p className="text-xs text-slate-400">Ready to charge? Book a nearby fast charging port now.</p>
          <Link to="/stations" className="inline-block pt-2">
            <Button variant="primary" size="sm">Browse Stations</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const isCancellable =
              booking.bookingStatus === 'CONFIRMED' || booking.bookingStatus === 'RESERVED';

            return (
              <div
                key={booking._id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        booking.bookingStatus === 'CONFIRMED'
                          ? 'success'
                          : booking.bookingStatus === 'COMPLETED'
                          ? 'electric'
                          : booking.bookingStatus === 'CANCELLED'
                          ? 'danger'
                          : 'warning'
                      }
                      size="sm"
                      dot
                    >
                      {booking.bookingStatus}
                    </Badge>
                    <span className="text-xs font-mono font-bold text-slate-400">
                      {booking.bookingReference}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {booking.stationId?.name || 'EV Fast Station'}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(booking.bookingDate)}
                    </span>
                    <span className="flex items-center gap-1 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                    </span>
                    <span>
                      Port: <strong>{booking.portId?.portNumber || 'Bay 1'}</strong> ({booking.portId?.connectorType || 'CCS2'})
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800 justify-between md:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Amount</p>
                    <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(booking.amount)}
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {booking.paymentStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link to={`/bookings/${booking._id}`}>
                      <Button variant="outline" size="sm" icon={QrCode}>
                        Digital Pass
                      </Button>
                    </Link>

                    {isCancellable && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setSelectedBooking(booking);
                          setCancelModalOpen(true);
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Charging Reservation"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Are you sure you want to cancel this booking?</p>
              <p className="mt-1 text-rose-700">
                Your slot for <strong>{selectedBooking?.bookingDate} ({selectedBooking?.startTime})</strong> will be released immediately to other EV drivers. If paid, 100% refund of ₹{selectedBooking?.amount} will be processed.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Reason for Cancellation (Optional)
            </label>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Change of trip plans, found another station"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setCancelModalOpen(false)}>
              Keep Booking
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={cancelling}
              onClick={handleCancel}
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
