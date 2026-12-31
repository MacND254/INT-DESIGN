'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ShieldCheck, ArrowRight, ArrowLeft, KeyRound } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();

  const [step, setStep] = useState<'credentials' | '2fa' | 'forgot' | 'reset'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');
    const urlResetToken = params.get('resetToken');
    if (urlResetToken) {
      setResetToken(urlResetToken);
      setStep('reset');
    } else if (reason === 'timeout') {
      setNotice('Your session timed out due to 15 minutes of inactivity. Please sign in again.');
    } else if (reason === 'session_expired') {
      setNotice('Your session expired, was revoked, or was signed in from another location.');
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed.');

      if (!data.requires2FA) {
        router.push('/admin');
        router.refresh();
        return;
      }

      setStep('2fa');
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '2FA verification failed.');

      router.push('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send reset request.');
      setNotice(data.message);
      setStep('credentials');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset request.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (newPassword !== confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password.');
      setNotice(data.message);
      setNewPassword('');
      setConfirmNewPassword('');
      setResetToken('');
      setStep('credentials');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-black text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-12 h-12 rounded-xl border border-luxury-gold/60 bg-luxury-gold/10 items-center justify-center font-serif text-2xl font-bold text-luxury-gold mb-4">
          A
        </div>
        <h1 className="font-serif text-3xl font-bold tracking-[0.14em] text-white">
          STUDIO PORTAL
        </h1>
        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
          Authorized Access
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-neutral-950 border border-luxury-gold/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
          {notice && !error && (
            <div className="mb-5 p-3 rounded-lg bg-amber-950/60 border border-amber-700/60 text-amber-200 text-xs">
              {notice}
            </div>
          )}
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs">
              {error}
            </div>
          )}

          {step === 'credentials' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white focus:outline-none focus:border-luxury-gold"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setNotice(null);
                      setStep('forgot');
                    }}
                    className="text-[11px] text-luxury-gold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white focus:outline-none focus:border-luxury-gold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === '2fa' && (
            <form onSubmit={handleVerify2FA} className="space-y-5">
              <div className="flex items-center gap-2 text-luxury-gold text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Two-Factor Verification</span>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  6-Digit Code or Recovery Code
                </label>
                <input
                  type="text"
                  maxLength={12}
                  required
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000 or XXXX-XXXX"
                  className="w-full text-center tracking-[0.25em] font-mono text-xl py-3 rounded-lg border border-neutral-800 bg-luxury-black text-white focus:outline-none focus:border-luxury-gold"
                />
                <p className="mt-2 text-[11px] text-neutral-400">
                  Lost your authenticator? Enter one of your saved one-time recovery codes (e.g. ABCD-1234).
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || code.trim().length < 6}
                className="w-full py-3 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : 'Verify & Enter Studio'}</span>
                <ShieldCheck className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setCode('');
                  setError(null);
                }}
                className="w-full text-center text-xs text-neutral-400 hover:text-luxury-gold"
              >
                ← Back to password login
              </button>
            </form>
          )}

          {step === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="flex items-center gap-2 text-luxury-gold text-xs font-semibold uppercase tracking-wider">
                <KeyRound className="w-4 h-4" />
                <span>Reset Password</span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Enter your admin email address. If SMTP is configured, we will send a 30-minute password reset link.
              </p>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white focus:outline-none focus:border-luxury-gold"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold text-xs uppercase tracking-[0.18em] transition disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('credentials');
                }}
                className="w-full text-center text-xs text-neutral-400 hover:text-luxury-gold"
              >
                ← Back to sign in
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="flex items-center gap-2 text-luxury-gold text-xs font-semibold uppercase tracking-wider">
                <KeyRound className="w-4 h-4" />
                <span>Set New Password</span>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white focus:outline-none focus:border-luxury-gold"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white focus:outline-none focus:border-luxury-gold"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold text-xs uppercase tracking-[0.18em] transition disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('credentials');
                }}
                className="w-full text-center text-xs text-neutral-400 hover:text-luxury-gold"
              >
                ← Back to sign in
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-neutral-800 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-luxury-gold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Studio Site</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
