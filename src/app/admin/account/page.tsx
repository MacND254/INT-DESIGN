'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Loader2, Save, ShieldCheck, ShieldOff, KeyRound, Mail, User } from 'lucide-react';

interface AdminProfile {
  id: string;
  email: string;
  name: string;
  twoFactorEnabled: boolean;
}

export default function AdminAccountPage() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Credentials form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingCreds, setSavingCreds] = useState(false);

  // 2FA form
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [manualKey, setManualKey] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [busy2fa, setBusy2fa] = useState(false);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/account');
      const data = await res.json();
      if (data.user) {
        setProfile(data.user);
        setName(data.user.name);
        setEmail(data.user.email);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (newPassword && newPassword !== confirmPassword) {
      setNotice({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setSavingCreds(true);
    try {
      const res = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          currentPassword,
          ...(newPassword ? { newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update credentials.');

      setProfile(data.user);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice({ type: 'success', text: data.message || 'Credentials updated successfully.' });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to update credentials.' });
    } finally {
      setSavingCreds(false);
    }
  };

  const handleStart2FASetup = async () => {
    setNotice(null);
    setBusy2fa(true);
    try {
      const res = await fetch('/api/admin/account/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setup' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize 2FA.');
      setQrCodeDataUrl(data.qrCodeDataUrl);
      setManualKey(data.manualKey);
      setTotpCode('');
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to initialize 2FA.' });
    } finally {
      setBusy2fa(false);
    }
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy2fa(true);
    try {
      const res = await fetch('/api/admin/account/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'enable', code: totpCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid authenticator code.');
      setQrCodeDataUrl(null);
      setManualKey(null);
      setTotpCode('');
      setProfile((p) => (p ? { ...p, twoFactorEnabled: true } : p));
      setNotice({ type: 'success', text: data.message || 'Two-Factor Authentication enabled.' });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to enable 2FA.' });
    } finally {
      setBusy2fa(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy2fa(true);
    try {
      const res = await fetch('/api/admin/account/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disable', currentPassword: disablePassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to disable 2FA.');
      setDisablePassword('');
      setProfile((p) => (p ? { ...p, twoFactorEnabled: false } : p));
      setNotice({ type: 'success', text: data.message || 'Two-Factor Authentication disabled.' });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to disable 2FA.' });
    } finally {
      setBusy2fa(false);
    }
  };

  if (loading || !profile) {
    return (
      <AdminShell title="Account & 2FA Security">
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title="Account & 2FA Security"
      subtitle="Update your admin email, change your password, and set up or manage Authenticator 2FA."
    >
      {notice && (
        <div
          className={`mb-6 p-3.5 rounded-lg border text-xs ${
            notice.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
              : 'bg-red-950/60 border-red-800 text-red-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Email & Password */}
        <form
          onSubmit={handleSaveCredentials}
          className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4"
        >
          <div className="flex items-center gap-2 text-luxury-gold">
            <KeyRound className="w-4 h-4" />
            <h2 className="font-serif text-xl font-bold">Admin Email &amp; Password</h2>
          </div>

          <div>
            <label className="block uppercase font-semibold text-neutral-300 mb-1">Display Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
          </div>

          <div>
            <label className="block uppercase font-semibold text-neutral-300 mb-1">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-800 space-y-3">
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">
                New Password (leave blank to keep current)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>

            {newPassword && (
              <div>
                <label className="block uppercase font-semibold text-neutral-300 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                />
              </div>
            )}

            <div>
              <label className="block uppercase font-semibold text-luxury-gold mb-1">
                Current Password (required to save) *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingCreds}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold uppercase tracking-wider disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{savingCreds ? 'Updating...' : 'Save Credentials'}</span>
          </button>
        </form>

        {/* Authenticator 2FA Management */}
        <div className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-luxury-gold">
              <ShieldCheck className="w-4 h-4" />
              <h2 className="font-serif text-xl font-bold">Two-Factor Authentication (2FA)</h2>
            </div>
            <span
              className={`px-2.5 py-1 rounded text-[10px] uppercase font-bold ${
                profile.twoFactorEnabled
                  ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                  : 'bg-amber-900/40 text-amber-300 border border-amber-700'
              }`}
            >
              {profile.twoFactorEnabled ? 'Enabled' : 'Not Enabled'}
            </span>
          </div>

          {profile.twoFactorEnabled ? (
            <form onSubmit={handleDisable2FA} className="space-y-4 pt-2">
              <p className="text-neutral-300 leading-relaxed">
                Authenticator App 2FA is active. You will be prompted for a 6-digit verification code on every admin sign-in.
              </p>
              <div>
                <label className="block uppercase font-semibold text-neutral-300 mb-1">
                  Current Password (to disable 2FA)
                </label>
                <input
                  type="password"
                  required
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                />
              </div>
              <button
                type="submit"
                disabled={busy2fa}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-800 bg-red-950/40 hover:bg-red-900/50 text-red-200 font-semibold uppercase tracking-wider disabled:opacity-50"
              >
                <ShieldOff className="w-4 h-4" />
                <span>{busy2fa ? 'Disabling...' : 'Disable 2FA'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4 pt-2">
              <p className="text-neutral-300 leading-relaxed">
                Protect your studio admin portal by linking an Authenticator App (Google Authenticator, Authy, or 1Password).
              </p>

              {!qrCodeDataUrl ? (
                <button
                  type="button"
                  onClick={handleStart2FASetup}
                  disabled={busy2fa}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold uppercase tracking-wider disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{busy2fa ? 'Generating QR...' : 'Set Up Authenticator 2FA'}</span>
                </button>
              ) : (
                <form onSubmit={handleEnable2FA} className="space-y-4">
                  <div className="p-4 rounded-xl bg-white text-luxury-black text-center space-y-2">
                    <p className="font-semibold">
                      Scan this QR code with your Authenticator App:
                    </p>
                    <img src={qrCodeDataUrl} alt="2FA Setup QR" className="w-44 h-44 mx-auto" />
                    {manualKey && (
                      <p className="text-[11px] font-mono bg-neutral-100 p-2 rounded break-all">
                        Manual Key: {manualKey}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block uppercase font-semibold text-neutral-300 mb-1">
                      Enter 6-Digit Verification Code *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="000000"
                      className="w-full text-center tracking-[0.45em] font-mono text-xl py-2.5 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={busy2fa || totpCode.replace(/\s+/g, '').length < 6}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold uppercase tracking-wider disabled:opacity-50"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{busy2fa ? 'Verifying...' : 'Verify & Enable 2FA'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQrCodeDataUrl(null);
                        setManualKey(null);
                      }}
                      className="px-4 py-2.5 rounded-lg border border-neutral-700 text-neutral-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
