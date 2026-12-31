'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import {
  Loader2,
  Save,
  ShieldCheck,
  ShieldOff,
  KeyRound,
  Mail,
  User,
  Monitor,
  Trash2,
  RefreshCw,
  FileClock,
} from 'lucide-react';

interface AdminProfile {
  id: string;
  email: string;
  name: string;
  twoFactorEnabled: boolean;
  recoveryCodesRemaining?: number;
}

interface AdminSessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  lastActiveAt: string;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
  isCurrent: boolean;
}

interface AuditLogItem {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  ipAddress: string | null;
  metadata: string | null;
  createdAt: string;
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
  const [regenPassword, setRegenPassword] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [busy2fa, setBusy2fa] = useState(false);

  // Sessions & Audit Logs
  const [sessions, setSessions] = useState<AdminSessionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [rotatingSecrets, setRotatingSecrets] = useState(false);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const [accRes, sessRes, auditRes] = await Promise.all([
        fetch('/api/admin/account'),
        fetch('/api/admin/sessions'),
        fetch('/api/admin/audit-logs'),
      ]);
      const data = await accRes.json();
      if (data.user) {
        setProfile(data.user);
        setName(data.user.name);
        setEmail(data.user.email);
      }
      if (sessRes.ok) {
        const sessData = await sessRes.json();
        setSessions(sessData.items || []);
      }
      if (auditRes.ok) {
        const auditData = await auditRes.json();
        setAuditLogs(auditData.items || []);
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
      if (Array.isArray(data.recoveryCodes)) {
        setRecoveryCodes(data.recoveryCodes);
      }
      setProfile((p) =>
        p
          ? {
              ...p,
              twoFactorEnabled: true,
              recoveryCodesRemaining: data.recoveryCodesRemaining ?? 8,
            }
          : p
      );
      setNotice({ type: 'success', text: data.message || 'Two-Factor Authentication enabled.' });
      await loadProfile();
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
      setRecoveryCodes(null);
      setProfile((p) =>
        p ? { ...p, twoFactorEnabled: false, recoveryCodesRemaining: 0 } : p
      );
      setNotice({ type: 'success', text: data.message || 'Two-Factor Authentication disabled.' });
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to disable 2FA.' });
    } finally {
      setBusy2fa(false);
    }
  };

  const handleRegenerateRecoveryCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy2fa(true);
    try {
      const res = await fetch('/api/admin/account/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'regenerate-recovery',
          currentPassword: regenPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to regenerate recovery codes.');
      setRegenPassword('');
      setRecoveryCodes(data.recoveryCodes || []);
      setProfile((p) =>
        p ? { ...p, recoveryCodesRemaining: data.recoveryCodesRemaining ?? 8 } : p
      );
      setNotice({ type: 'success', text: data.message });
      await loadProfile();
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to regenerate recovery codes.' });
    } finally {
      setBusy2fa(false);
    }
  };

  const handleRevokeSession = async (sessionId?: string, revokeAll = false) => {
    setNotice(null);
    try {
      const res = await fetch('/api/admin/sessions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, revokeAll }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to revoke session.');
      if (data.signedOut) {
        window.location.href = '/admin/login?reason=session_expired';
        return;
      }
      setNotice({ type: 'success', text: 'Session revoked.' });
      await loadProfile();
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to revoke session.' });
    }
  };

  const handleRotateSecrets = async () => {
    setNotice(null);
    setRotatingSecrets(true);
    try {
      const res = await fetch('/api/admin/security/rotate-secrets', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to rotate secrets.');
      setNotice({ type: 'success', text: data.message });
      await loadProfile();
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Failed to rotate secrets.' });
    } finally {
      setRotatingSecrets(false);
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
            <div className="space-y-5 pt-2">
              <p className="text-neutral-300 leading-relaxed">
                Authenticator App 2FA is active. Remaining one-time recovery codes:{' '}
                <strong className="text-luxury-gold">
                  {profile.recoveryCodesRemaining ?? 0}
                </strong>
              </p>

              {recoveryCodes && recoveryCodes.length > 0 && (
                <div className="p-4 rounded-xl border border-amber-700/60 bg-amber-950/30 space-y-2">
                  <div className="font-semibold text-amber-200">
                    Save These One-Time 2FA Recovery Codes
                  </div>
                  <p className="text-[11px] text-amber-200/80">
                    Each code can be used once on the 2FA screen if you lose your authenticator device. They will not be shown again.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs">
                    {recoveryCodes.map((rc) => (
                      <div
                        key={rc}
                        className="px-2.5 py-1.5 rounded bg-luxury-black border border-neutral-800 text-center text-white"
                      >
                        {rc}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleRegenerateRecoveryCodes} className="space-y-3 pt-1">
                <label className="block uppercase font-semibold text-neutral-300">
                  Regenerate Recovery Codes
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    required
                    value={regenPassword}
                    onChange={(e) => setRegenPassword(e.target.value)}
                    placeholder="Current password"
                    className="flex-1 px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                  <button
                    type="submit"
                    disabled={busy2fa}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold/10 font-semibold uppercase tracking-wider disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Regenerate Codes</span>
                  </button>
                </div>
              </form>

              <form onSubmit={handleDisable2FA} className="space-y-3 pt-3 border-t border-neutral-800">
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
            </div>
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

        {/* Active Sessions & Key Rotation */}
        <div className="lg:col-span-2 p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-luxury-gold">
              <Monitor className="w-4 h-4" />
              <h2 className="font-serif text-xl font-bold">
                Admin Sessions &amp; Secret Encryption
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRotateSecrets}
                disabled={rotatingSecrets}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold/10 font-semibold uppercase tracking-wider disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${rotatingSecrets ? 'animate-spin' : ''}`} />
                <span>Encrypt / Rotate Secrets</span>
              </button>
              <button
                type="button"
                onClick={() => handleRevokeSession(undefined, true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-800 bg-red-950/40 hover:bg-red-900/50 text-red-200 font-semibold uppercase tracking-wider"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Revoke All Sessions</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {sessions.map((s) => {
              const isActive = !s.revokedAt && new Date(s.expiresAt) > new Date();
              return (
                <div
                  key={s.id}
                  className="p-3.5 rounded-lg border border-neutral-800 bg-luxury-black flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-white font-semibold">
                        {s.ipAddress || 'unknown'}
                      </span>
                      {s.isCurrent && (
                        <span className="px-2 py-0.5 rounded bg-luxury-gold/20 text-luxury-gold text-[10px] font-bold uppercase">
                          Current
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isActive
                            ? 'bg-emerald-900/50 text-emerald-300'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {isActive ? 'Active' : 'Revoked / Expired'}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-400 truncate max-w-xl">
                      {s.userAgent || 'Unknown device'}
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      Last active: {new Date(s.lastActiveAt).toLocaleString()} • Expires:{' '}
                      {new Date(s.expiresAt).toLocaleString()}
                    </div>
                  </div>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(s.id, false)}
                      className="px-3 py-1.5 rounded border border-red-800/70 text-red-300 hover:bg-red-950/50 text-[11px] font-semibold"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Security Audit Trail */}
        <div className="lg:col-span-2 p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex items-center gap-2 text-luxury-gold">
            <FileClock className="w-4 h-4" />
            <h2 className="font-serif text-xl font-bold">Security Audit Trail</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 uppercase">
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Actor</th>
                  <th className="py-2 pr-3">IP</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/70">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="text-neutral-300">
                    <td className="py-2 pr-3 whitespace-nowrap text-neutral-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2 pr-3 font-mono font-semibold text-luxury-gold whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2 pr-3">{log.actorEmail || 'public'}</td>
                    <td className="py-2 pr-3 font-mono">{log.ipAddress || '—'}</td>
                    <td className="py-2 text-neutral-400 max-w-xs truncate">
                      {log.metadata || (log.targetType ? `${log.targetType} ${log.targetId || ''}` : '—')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
