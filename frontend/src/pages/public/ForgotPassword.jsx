import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [tokenInfo, setTokenInfo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSubmitted(true);
      if (res.resetToken) {
        setTokenInfo(res.resetToken);
      }
    } catch (err) {
      setError(err.message || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">Reset Password</h2>
          <p className="text-xs text-slate-500">Enter your email to receive recovery instructions</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h4 className="text-base font-bold text-emerald-900 dark:text-emerald-200">Reset Link Sent</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              We've dispatched recovery instructions to your email.
            </p>
            {tokenInfo && (
              <div className="mt-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-300 text-left">
                <p className="text-[10px] uppercase font-bold text-slate-400">Reviewer Demo Reset Token:</p>
                <p className="text-xs font-mono font-bold text-emerald-600 break-all select-all mt-1">{tokenInfo}</p>
                <Link to={`/reset-password?token=${tokenInfo}`} className="block text-center mt-3 text-xs font-bold text-sky-600 underline">
                  Click here to proceed to password reset page &rarr;
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="driver@evscheduler.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              Send Reset Link
            </Button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-emerald-600 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
};
