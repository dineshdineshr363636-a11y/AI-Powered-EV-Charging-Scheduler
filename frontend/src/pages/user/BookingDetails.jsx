import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { QRTicket } from '../../components/booking/QRTicket';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { ArrowLeft, Navigation, AlertTriangle, ShieldCheck } from 'lucide-react';

export const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingService.getBookingById(id)
      .then((res) => setBooking(res.data))
      .catch((err) => console.warn('Error fetching booking details', err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader text="Retrieving digital booking pass..." />;

  if (!booking) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <h2 className="text-xl font-bold">Booking Not Found</h2>
        <Link to="/bookings"><Button variant="outline">Back to Bookings</Button></Link>
      </div>
    );
  }

  const station = booking.stationId;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/bookings')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Bookings
        </button>

        {station && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-600" />
            Directions in Google Maps
          </a>
        )}
      </div>

      {/* Ticket Pass */}
      <QRTicket booking={booking} />
    </div>
  );
};
