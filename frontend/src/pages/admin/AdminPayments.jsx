import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import { IndianRupee, ShieldCheck, Download, Search } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    adminService.getAllPayments()
      .then((res) => {
        setPayments(res.data || []);
        setTotalRevenue(res.totalRevenue || 0);
      })
      .catch((err) => console.warn('Error loading payments', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Retrieving financial ledger & Razorpay transactions..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Financial Transactions & Revenue
          </h1>
          <p className="text-xs text-slate-500">
            Real-time Razorpay payment verification ledger, receipts, and settlements
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold">
            ₹
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Gross Revenue Collected</p>
            <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="p-4">Razorpay Payment ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Receipt Ref</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Date</th>
              <th className="p-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {payments.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-4 font-mono font-bold text-slate-900 dark:text-white text-[11px]">
                  {p.razorpayPaymentId || p.razorpayOrderId}
                </td>
                <td className="p-4">
                  <p className="font-bold text-slate-800 dark:text-slate-200">{p.userId?.name || 'Driver'}</p>
                  <p className="text-[10px] text-slate-400">{p.userId?.email}</p>
                </td>
                <td className="p-4 font-mono text-[11px] text-slate-500">
                  {p.receiptNumber || 'N/A'}
                </td>
                <td className="p-4 font-black text-emerald-600">
                  {formatCurrency(p.amount)}
                </td>
                <td className="p-4 text-slate-400 text-[11px]">
                  {formatDate(p.paymentDate || p.createdAt)}
                </td>
                <td className="p-4 text-right">
                  <Badge variant={p.status === 'PAID' ? 'success' : 'warning'} size="sm" dot>
                    {p.status}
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
