import React, { useState } from 'react';
import { ShieldCheck, CreditCard, CheckCircle2, Zap, AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { paymentService } from '../../services/paymentService';
import { formatCurrency } from '../../utils/formatters';

export const PaymentModal = ({
  isOpen,
  onClose,
  booking,
  order,
  station,
  onPaymentSuccess
}) => {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!booking) return null;

  // Sandbox 1-Click Instant Payment for effortless demonstration
  const handleSandboxPayment = async () => {
    setProcessing(true);
    setError('');
    try {
      const mockPaymentPayload = {
        bookingId: booking._id,
        razorpayOrderId: order?.id || `order_mock_${Date.now()}`,
        razorpayPaymentId: `pay_mock_${Date.now()}`,
        razorpaySignature: 'mock_sig_verified'
      };

      const res = await paymentService.verifyPayment(mockPaymentPayload);
      if (res.success) {
        onPaymentSuccess(res.data);
      } else {
        setError(res.message || 'Payment verification failed');
      }
    } catch (err) {
      setError(err.message || 'Error processing sandbox payment');
    } finally {
      setProcessing(false);
    }
  };

  // Official Razorpay Checkout Modal
  const handleRazorpayCheckout = () => {
    if (!window.Razorpay) {
      handleSandboxPayment();
      return;
    }

    setProcessing(true);
    setError('');

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_mockKeyId12345',
      amount: order?.amount || Math.round(booking.amount * 100),
      currency: 'INR',
      name: 'VoltSync AI Charging',
      description: `EV Slot Reservation: ${booking.bookingReference}`,
      order_id: order?.id,
      handler: async function (response) {
        try {
          const verifyPayload = {
            bookingId: booking._id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          };
          const res = await paymentService.verifyPayment(verifyPayload);
          if (res.success) {
            onPaymentSuccess(res.data);
          } else {
            setError('Payment verification failed.');
          }
        } catch (err) {
          setError(err.message || 'Verification failed');
        } finally {
          setProcessing(false);
        }
      },
      prefill: {
        name: 'EV Driver',
        email: 'driver@evscheduler.com',
        contact: '9876543210'
      },
      theme: {
        color: '#059669'
      },
      modal: {
        ondismiss: function () {
          setProcessing(false);
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.warn('Razorpay SDK window open failed, fallback to sandbox', err);
      handleSandboxPayment();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Secure Checkout" maxWidth="max-w-lg">
      <div className="space-y-5">
        {/* Reservation summary card */}
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase">
              Slot Reserved (10m Hold)
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">
              {booking.bookingReference}
            </span>
          </div>
          <h4 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
            {station?.name || 'EV Fast Station'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {booking.bookingDate} • {booking.startTime} to {booking.endTime} (60 mins)
          </p>
        </div>

        {/* Cost Breakdown */}
        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span>Estimated Energy (25 kWh × ₹{station?.pricing || 14.5}):</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(booking.amount * 0.85)}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span>Station Service & Grid Fee:</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(booking.amount * 0.10)}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span>GST (5%):</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(booking.amount * 0.05)}
            </span>
          </div>
          <div className="flex justify-between pt-2 text-sm font-bold text-slate-900 dark:text-white">
            <span>Total Payable Amount:</span>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(booking.amount)}
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Payment Buttons */}
        <div className="space-y-3 pt-2">
          {/* 1-Click Instant Demo Button */}
          <Button
            onClick={handleSandboxPayment}
            variant="primary"
            className="w-full"
            isLoading={processing}
            icon={CheckCircle2}
          >
            Instant Demo Payment (1-Click Approval)
          </Button>

          {/* Standard Razorpay Button */}
          <Button
            onClick={handleRazorpayCheckout}
            variant="outline"
            className="w-full"
            disabled={processing}
            icon={CreditCard}
          >
            Pay via Razorpay (UPI / Card / Netbanking)
          </Button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>256-Bit SSL Encrypted & Razorpay PCI-DSS Compliant</span>
        </div>
      </div>
    </Modal>
  );
};
