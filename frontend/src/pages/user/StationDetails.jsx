import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { stationService } from '../../services/stationService';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { CongestionMeter } from '../../components/ai/CongestionMeter';
import { WaitTimePredictor } from '../../components/ai/WaitTimePredictor';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import {
  Zap,
  MapPin,
  Clock,
  IndianRupee,
  Star,
  ShieldCheck,
  Navigation,
  ArrowRight,
  Sparkles,
  MessageSquare,
  Coffee,
  Wifi
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const StationDetails = () => {
  const { id } = useParams();
  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const { socket, joinStation, leaveStation, lastSlotEvent } = useSocket();
  const { isAuthenticated } = useAuth();

  const fetchStation = async () => {
    try {
      const res = await stationService.getStationById(id);
      setStation(res.data);
    } catch (err) {
      console.warn('Error fetching station', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStation();
    joinStation(id);
    return () => leaveStation(id);
  }, [id]);

  // Real-time slot update reflex
  useEffect(() => {
    if (lastSlotEvent && station) {
      fetchStation();
    }
  }, [lastSlotEvent]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await stationService.createReview(id, { rating, comment });
      setReviewModalOpen(false);
      setComment('');
      fetchStation();
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <Loader text="Loading station specifications..." />;
  if (!station) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold">Station Not Found</h2>
        <Link to="/stations"><Button variant="outline">Back to Stations</Button></Link>
      </div>
    );
  }

  const {
    name,
    description,
    address,
    pricing,
    rating: avgRating = 4.5,
    totalRatings = 0,
    operatingHours,
    ports = [],
    amenities = [],
    images = [],
    reviews = []
  } = station;

  const isAvailable = station.availablePorts > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner & Gallery */}
      <div className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <img
            src={images[0] || 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80'}
            alt={name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant={isAvailable ? 'success' : 'danger'} dot>
                  {station.availablePorts} of {station.totalPorts} Ports Free
                </Badge>
                <div className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{avgRating}</span>
                  <span className="text-white/70 font-normal">({totalRatings} reviews)</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight drop-shadow-md">{name}</h1>
              <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" />
                {address}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white/20 backdrop-blur-md hover:bg-white/30 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Navigation className="w-4 h-4" />
                Navigate
              </a>
              <Link to={`/stations/${station._id}/book`}>
                <Button variant="primary" size="md" icon={ArrowRight}>
                  Reserve Slot
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Port Specs & Amenities */}
        <div className="lg:col-span-2 space-y-6">
          {/* About Station */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">About Charging Hub</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {description || 'Equipped with rapid DC fast chargers, sheltered bays, and 24/7 intelligent power distribution.'}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {amenities.map((item, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>

          {/* Charging Ports & Connectors Available */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Charging Ports & Bays</h3>
                <p className="text-xs text-slate-500">Live hardware status updated via WebSocket</p>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Tariff: ₹{pricing}/kWh
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ports.map((port) => (
                <div
                  key={port._id}
                  className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-500" />
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white">{port.portNumber}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                        {port.connectorType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{port.chargingSpeed} • {port.powerOutput} kW DC</p>
                  </div>

                  <Badge variant={port.status === 'AVAILABLE' ? 'success' : 'neutral'} size="sm" dot>
                    {port.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* User Reviews */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Driver Feedback ({reviews.length})</h3>
              {isAuthenticated && (
                <Button variant="outline" size="sm" onClick={() => setReviewModalOpen(true)}>
                  Write a Review
                </Button>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Be the first to review this charging station!</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev._id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{rev.userId?.name || 'EV Driver'}</span>
                      <div className="flex items-center text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{rev.comment}</p>
                    <span className="text-[10px] text-slate-400 block pt-1">{formatDate(rev.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Live Predictor Widget */}
        <div className="space-y-6">
          <WaitTimePredictor stationId={station._id} totalPorts={station.totalPorts} pricing={pricing} />

          {/* Quick Booking Action Card */}
          <div className="p-6 rounded-3xl bg-emerald-600 text-white shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-200" />
              <h3 className="text-lg font-black">Ready to Plug In?</h3>
            </div>
            <p className="text-xs text-emerald-100 leading-relaxed">
              Reserve an hourly slot now. Slots are kept on hold for 10 minutes to guarantee your charging port without queuing.
            </p>
            <Link to={`/stations/${station._id}/book`} className="block">
              <Button variant="secondary" className="w-full bg-white text-emerald-800 hover:bg-emerald-50">
                Pick Charging Slot &rarr;
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Review Submission Modal */}
      <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Write a Station Review">
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Rating</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
            >
              <option value="5">⭐⭐⭐⭐⭐ Excellent (5/5)</option>
              <option value="4">⭐⭐⭐⭐ Good (4/5)</option>
              <option value="3">⭐⭐⭐ Average (3/5)</option>
              <option value="2">⭐⭐ Poor (2/5)</option>
              <option value="1">⭐ Terrible (1/5)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Your Experience</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Charging speed, port cleanliness, waiting queue..."
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <Button type="submit" variant="primary" className="w-full" isLoading={submittingReview}>
            Submit Review
          </Button>
        </form>
      </Modal>
    </div>
  );
};
