import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { stationService } from '../../services/stationService';
import { bookingService } from '../../services/bookingService';
import { aiService } from '../../services/aiService';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { SlotGrid } from '../../components/stations/SlotGrid';
import { PaymentModal } from '../../components/booking/PaymentModal';
import { QRTicket } from '../../components/booking/QRTicket';
import { Loader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import {
  Calendar,
  Clock,
  Zap,
  IndianRupee,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const SlotBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { joinStation, leaveStation, lastSlotEvent } = useSocket();

  const [station, setStation] = useState(null);
  const [ports, setPorts] = useState([]);
  const [selectedPortId, setSelectedPortId] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [aiBestTime, setAiBestTime] = useState('18:00');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [reserving, setReserving] = useState(false);
  const [error, setError] = useState('');

  // Payment modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [razorpayOrder, setRazorpayOrder] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  // 1. Fetch Station & Ports
  useEffect(() => {
    const initBookingPage = async () => {
      try {
        const stRes = await stationService.getStationById(id);
        setStation(stRes.data);
        const stPorts = stRes.data?.ports || [];
        setPorts(stPorts);
        if (stPorts.length > 0) {
          setSelectedPortId(stPorts[0]._id);
        }

        // Get AI recommended slot for station
        const aiRes = await aiService.getStationPrediction(id, {
          date: selectedDate,
          time: '18:00'
        }).catch(() => null);
        if (aiRes?.data?.recommended) {
          setAiBestTime(aiRes.data.time || '18:00');
        }
      } catch (err) {
        setError('Failed to load station data.');
      } finally {
        setLoading(false);
      }
    };
    initBookingPage();
    joinStation(id);
    return () => leaveStation(id);
  }, [id]);

  // 2. Fetch Slots for selected Station & Date
  const fetchSlots = async () => {
    if (!id) return;
    setSlotsLoading(true);
    try {
      const res = await stationService.getStationSlots(id, selectedDate);
      const allSlots = res.data || [];
      // Filter slots by selected port
      const portSlots = selectedPortId
        ? allSlots.filter((s) => String(s.portId?._id || s.portId) === String(selectedPortId))
        : allSlots;
      setSlots(portSlots);
    } catch (err) {
      console.warn('Error fetching slots', err);
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [id, selectedDate, selectedPortId]);

  // 3. Real-time WebSocket Slot Update Reflex
  useEffect(() => {
    if (lastSlotEvent) {
      setSlots((prev) =>
        prev.map((s) =>
          s._id === lastSlotEvent.slotId
            ? { ...s, status: lastSlotEvent.status }
            : s
        )
      );
      // If user selected slot was booked by someone else
      if (selectedSlot && selectedSlot._id === lastSlotEvent.slotId && lastSlotEvent.status !== 'AVAILABLE') {
        setError('The slot you selected was just booked by another user. Please choose another.');
        setSelectedSlot(null);
      }
    }
  }, [lastSlotEvent]);

  // Calculate pricing based on 25 kWh standard session
  const estimatedKwh = 25.0;
  const unitRate = station?.pricing || 14.5;
  const baseAmount = Math.round(estimatedKwh * unitRate);
  const totalAmount = Math.round(baseAmount * 1.05); // 5% GST

  // Handle slot reservation
  const handleProceedToPayment = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!selectedSlot) {
      setError('Please choose a time slot to proceed.');
      return;
    }

    setReserving(true);
    setError('');

    try {
      const payload = {
        stationId: station._id,
        portId: selectedPortId,
        slotId: selectedSlot._id,
        vehicleId: user?.vehicle?._id || user?.vehicles?.[0]?._id,
        bookingDate: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        duration: 60,
        energyExpected: estimatedKwh,
        amount: totalAmount
      };

      const res = await bookingService.createBooking(payload);
      if (res.success) {
        setPendingBooking(res.data.booking);
        setRazorpayOrder(res.data.order);
        setPaymentModalOpen(true);
      }
    } catch (err) {
      setError(err.message || 'Slot reservation failed.');
    } finally {
      setReserving(false);
    }
  };

  const handlePaymentSuccess = (confirmedData) => {
    setConfirmedBooking(confirmedData);
    setPaymentModalOpen(false);
  };

  if (loading) return <Loader text="Loading available charging slots..." />;

  // Render Confirmation Screen when paid!
  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mb-2">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">
            Booking Confirmed & Guaranteed!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Your EV charging bay is ready. Save or print your digital pass below.
          </p>
        </div>

        <QRTicket booking={confirmedBooking} />

        <div className="flex justify-center gap-3 pt-4">
          <Button variant="primary" onClick={() => navigate('/bookings')}>
            View My Bookings
          </Button>
          <Button variant="outline" onClick={() => navigate('/stations')}>
            Book Another Slot
          </Button>
        </div>
      </div>
    );
  }

  const selectedPort = ports.find((p) => p._id === selectedPortId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Booking Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="electric" className="mb-2">Slot Reservation Matrix</Badge>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Reserve Charging Bay
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{station?.name} • ₹{station?.pricing}/kWh</p>
        </div>

        {/* Date Selector Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedDate(today)}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
              selectedDate === today
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            Today ({today.slice(5)})
          </button>
          <button
            onClick={() => setSelectedDate(tomorrow)}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${
              selectedDate === tomorrow
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            Tomorrow ({tomorrow.slice(5)})
          </button>
          <input
            type="date"
            min={today}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200"
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Port Selector Cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Step 1: Choose Charging Port / Connector
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ports.map((p) => {
            const isSelected = p._id === selectedPortId;
            return (
              <button
                key={p._id}
                onClick={() => {
                  setSelectedPortId(p._id);
                  setSelectedSlot(null);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-xs text-slate-900 dark:text-white">{p.portNumber}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                    {p.connectorType}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{p.chargingSpeed} • {p.powerOutput} kW DC</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slot Selection Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Step 2: Choose Time Slot ({selectedDate})
          </h3>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> On Hold (10m)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" /> Booked
            </span>
          </div>
        </div>

        {slotsLoading ? (
          <Loader text="Loading slots..." />
        ) : (
          <SlotGrid
            slots={slots}
            selectedSlot={selectedSlot}
            onSelectSlot={(slot) => setSelectedSlot(slot)}
            aiRecommendedTime={aiBestTime}
          />
        )}
      </div>

      {/* Booking Summary & Checkout Action */}
      <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Reservation Summary</h4>
          <p className="text-xs text-slate-500">
            {selectedSlot ? (
              <>
                Selected Bay: <strong>{selectedPort?.portNumber || 'Port 1'}</strong> • Time:{' '}
                <strong className="text-emerald-600 font-mono">
                  {selectedSlot.startTime} to {selectedSlot.endTime}
                </strong>{' '}
                • Est. Energy: <strong>{estimatedKwh} kWh</strong>
              </>
            ) : (
              'Select a time slot above to calculate pricing and proceed.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-6 self-end md:self-auto">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Estimated Payable</p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalAmount)}
            </p>
          </div>

          <Button
            onClick={handleProceedToPayment}
            variant="primary"
            size="lg"
            disabled={!selectedSlot}
            isLoading={reserving}
            icon={ArrowRight}
          >
            Confirm & Reserve Slot
          </Button>
        </div>
      </div>

      {/* Payment Checkout Modal */}
      {paymentModalOpen && (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          booking={pendingBooking}
          order={razorpayOrder}
          station={station}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};
