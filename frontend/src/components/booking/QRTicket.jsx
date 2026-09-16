import React from 'react';
import { Zap, Calendar, Clock, MapPin, Printer, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';
import { formatCurrency, formatTime, formatDate } from '../../utils/formatters';

export const QRTicket = ({ booking }) => {
  if (!booking) return null;

  const {
    bookingReference,
    stationId,
    portId,
    vehicleId,
    bookingDate,
    startTime,
    endTime,
    amount,
    bookingStatus,
    qrCodeData
  } = booking;

  const stationName = stationId?.name || 'EV Fast Hub';
  const stationAddress = stationId?.address || 'Bengaluru';
  const connector = portId?.connectorType || 'CCS2';
  const power = portId?.powerOutput || 60;
  const qrImage = qrCodeData || `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${bookingReference}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden print:border-none print:shadow-none">
      {/* Ticket Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-sky-600 p-6 text-white text-center relative">
        <div className="inline-flex p-3 bg-white/15 backdrop-blur-md rounded-2xl mb-2">
          <Zap className="w-8 h-8 fill-current" />
        </div>
        <h3 className="text-xl font-black tracking-tight">VoltSync EV Charging Pass</h3>
        <p className="text-xs text-white/80 mt-1">Scan at station barrier or terminal to plug in</p>
      </div>

      {/* Ticket Body */}
      <div className="p-6 space-y-5">
        {/* QR Code section */}
        <div className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
          <img
            src={qrImage}
            alt="Booking QR Code"
            className="w-40 h-40 rounded-xl bg-white p-2 shadow-inner border border-slate-200"
          />
          <p className="mt-3 font-mono font-black text-slate-800 dark:text-slate-100 tracking-wider text-base">
            {bookingReference}
          </p>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Digital Reservation
          </span>
        </div>

        {/* Details Grid */}
        <div className="space-y-3 text-xs">
          <div className="flex items-start justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 font-medium">Station:</span>
            <div className="text-right max-w-[220px]">
              <p className="font-bold text-slate-900 dark:text-white line-clamp-1">{stationName}</p>
              <p className="text-[11px] text-slate-400 line-clamp-1">{stationAddress}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 font-medium">Schedule:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {formatDate(bookingDate)} • {formatTime(startTime)} - {formatTime(endTime)}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 font-medium">Charging Gun:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {connector} ({power} kW Fast DC)
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-400 font-medium">Amount Paid:</span>
            <span className="font-black text-sm text-emerald-600 dark:text-emerald-400">
              {formatCurrency(amount)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Status:</span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              {bookingStatus}
            </span>
          </div>
        </div>

        {/* Print Button */}
        <div className="pt-2 print:hidden">
          <Button
            onClick={handlePrint}
            variant="outline"
            className="w-full"
            icon={Printer}
          >
            Download / Print Pass
          </Button>
        </div>
      </div>
    </div>
  );
};
