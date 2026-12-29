'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();

  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [manualKey, setManualKey] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      setSetupRequired(false);
      setQrCodeDataUrl(null);
      setManualKey(null);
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

  return (
    <div className="min-h-screen bg-luxury-black text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-12 h-12 rounded-xl border border-luxury-gold/60 bg-luxury-gold/10 items-center justify-center font-serif text-2xl font-bold text-luxury-gold mb-4">
          A
        </div>
        <h1 className="font-serif text-3xl font-bold tracking-[0.14em] text-white">
          STUDIO ADMIN
        </h1>
        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
          2FA-Protected Management Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-neutral-950 border border-luxury-gold/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs">
              {error}
            </div>
          )}

          {step === 'credentials' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@aureliainteriors.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white focus:outline-none focus:border-luxury-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  Password
                </label>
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
                <span>{loading ? 'Verifying...' : 'Continue to 2FA'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify2FA} className="space-y-5">
              <div className="flex items-center gap-2 text-luxury-gold text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>{setupRequired ? 'Set Up Authenticator 2FA' : 'Two-Factor Verification'}</span>
              </div>

              {setupRequired && qrCodeDataUrl && (
                <div className="p-4 rounded-xl bg-white text-luxury-black text-center space-y-2.5">
                  <p className="text-xs font-semibold">
                    Scan this QR code with Google Authenticator, Authy, or 1Password:
                  </p>
                  <img src={qrCodeDataUrl} alt="2FA QR Code" className="w-44 h-44 mx-auto" />
                  {manualKey && (
                    <p className="text-[11px] font-mono bg-neutral-100 p-2 rounded break-all">
                      Key: {manualKey}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1.5">
                  6-Digit Authenticator Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  className="w-full text-center tracking-[0.45em] font-mono text-2xl py-3 rounded-lg border border-neutral-800 bg-luxury-black text-white focus:outline-none focus:border-luxury-gold"
                />
              </div>

              <button
                type="submit"
                disabled={loading || code.replace(/\s+/g, '').length < 6}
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
