'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import {
  FileClock,
  Globe,
  Loader2,
  Monitor,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

interface AuditLogItem {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: string | null;
  createdAt: string;
}

interface VisitLogItem {
  id: string;
  ipAddress: string;
  userAgent: string;
  deviceType: string;
  browser: string;
  os: string;
  country: string | null;
  city: string | null;
  path: string;
  referer: string | null;
  isAdminRoute: boolean;
  createdAt: string;
}

interface VisitStats {
  totalVisits: number;
  uniqueIps: number;
  mobileVisits: number;
  adminVisits: number;
}

const ACTION_OPTIONS = [
  'ALL',
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOGIN_RATE_LIMITED',
  'LOGOUT',
  '2FA_SUCCESS',
  '2FA_FAILED',
  '2FA_ENABLED',
  '2FA_DISABLED',
  '2FA_RECOVERY_USED',
  '2FA_RECOVERY_REGENERATED',
  'PASSWORD_RESET_REQUESTED',
  'PASSWORD_RESET_COMPLETED',
  'CREDENTIALS_UPDATED',
  'SESSION_REVOKED',
  'SESSION_IDLE_TIMEOUT',
  'DOC_LINK_ACCESSED',
  'DOC_LINK_DENIED',
  'DOC_LINK_UPDATED',
  'DOC_SHARED_EMAIL',
  'DOC_SHARED_WHATSAPP',
  'SECRETS_ROTATED',
];

const DEVICE_OPTIONS = ['ALL', 'Mobile', 'Desktop', 'Tablet', 'Bot'];

export default function AdminAuditTrailPage() {
  const [tab, setTab] = useState<'visits' | 'audit'>('visits');

  // Security Audit State
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [auditLoading, setAuditLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [auditSearch, setAuditSearch] = useState('');

  // Device & IP Visit Logs State
  const [visits, setVisits] = useState<VisitLogItem[]>([]);
  const [visitStats, setVisitStats] = useState<VisitStats>({
    totalVisits: 0,
    uniqueIps: 0,
    mobileVisits: 0,
    adminVisits: 0,
  });
  const [visitsLoading, setVisitsLoading] = useState(true);
  const [deviceFilter, setDeviceFilter] = useState('ALL');
  const [visitSearch, setVisitSearch] = useState('');

  const loadAuditLogs = async (action = actionFilter, q = auditSearch) => {
    setAuditLoading(true);
    try {
      const params = new URLSearchParams();
      if (action && action !== 'ALL') params.set('action', action);
      if (q.trim()) params.set('q', q.trim());
      params.set('limit', '150');
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setLogs(data.items || []);
    } finally {
      setAuditLoading(false);
    }
  };

  const loadVisitLogs = async (device = deviceFilter, q = visitSearch) => {
    setVisitsLoading(true);
    try {
      const params = new URLSearchParams();
      if (device && device !== 'ALL') params.set('device', device);
      if (q.trim()) params.set('q', q.trim());
      params.set('limit', '150');
      const res = await fetch(`/api/admin/visit-logs?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setVisits(data.items || []);
      if (data.stats) setVisitStats(data.stats);
    } finally {
      setVisitsLoading(false);
    }
  };

  useEffect(() => {
    loadVisitLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceFilter]);

  useEffect(() => {
    loadAuditLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionFilter]);

  return (
    <AdminShell
      title="Audit Trail & Logs"
      subtitle="Monitor every device & IP visiting the application alongside security events, logins, and document access."
    >
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-2 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
          <button
            type="button"
            onClick={() => setTab('visits')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              tab === 'visits'
                ? 'bg-luxury-gold text-luxury-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Device &amp; IP Visit Logs</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              tab === 'audit'
                ? 'bg-luxury-gold text-luxury-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security Audit Trail</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => (tab === 'visits' ? loadVisitLogs() : loadAuditLogs())}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-800 hover:border-luxury-gold text-xs text-neutral-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {tab === 'visits' ? (
        <div className="space-y-6">
          {/* Visit Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950">
              <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                Total Logged Visits
              </div>
              <div className="mt-1 font-serif text-2xl font-bold text-white">
                {visitStats.totalVisits}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950">
              <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                Unique IP Addresses
              </div>
              <div className="mt-1 font-serif text-2xl font-bold text-luxury-gold">
                {visitStats.uniqueIps}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950">
              <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                Mobile Devices
              </div>
              <div className="mt-1 font-serif text-2xl font-bold text-white">
                {visitStats.mobileVisits}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950">
              <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                Admin Portal Hits
              </div>
              <div className="mt-1 font-serif text-2xl font-bold text-white">
                {visitStats.adminVisits}
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadVisitLogs(deviceFilter, visitSearch);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={visitSearch}
                onChange={(e) => setVisitSearch(e.target.value)}
                placeholder="Search IP, browser, OS, path, city..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-xs text-white focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-xs text-white focus:outline-none focus:border-luxury-gold"
            >
              {DEVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'ALL' ? 'All Devices' : opt}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-luxury-gold text-luxury-black text-xs font-semibold uppercase tracking-wider"
            >
              Filter
            </button>
          </form>

          {visitsLoading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
            </div>
          ) : visits.length === 0 ? (
            <div className="p-12 rounded-xl border border-neutral-800 bg-neutral-950 text-center text-sm text-neutral-400">
              <Monitor className="w-8 h-8 text-luxury-gold/60 mx-auto mb-2" />
              No device or IP visit logs found yet.
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-[10px] uppercase tracking-wider text-neutral-400">
                    <th className="p-3.5">Time</th>
                    <th className="p-3.5">IP Address</th>
                    <th className="p-3.5">Device</th>
                    <th className="p-3.5">OS / Browser</th>
                    <th className="p-3.5">Path</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">User Agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/80">
                  {visits.map((v) => (
                    <tr key={v.id} className="hover:bg-neutral-900/50">
                      <td className="p-3.5 whitespace-nowrap text-neutral-400">
                        {new Date(v.createdAt).toLocaleString()}
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-luxury-gold whitespace-nowrap">
                        {v.ipAddress}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-200">
                          {v.deviceType === 'Mobile' ? (
                            <Smartphone className="w-3 h-3 text-luxury-gold" />
                          ) : (
                            <Monitor className="w-3 h-3 text-luxury-gold" />
                          )}
                          <span>{v.deviceType}</span>
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap text-neutral-200">
                        {v.os} · {v.browser}
                      </td>
                      <td className="p-3.5 font-mono whitespace-nowrap">
                        <span
                          className={
                            v.isAdminRoute ? 'text-amber-300 font-semibold' : 'text-neutral-300'
                          }
                        >
                          {v.path}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap text-neutral-300">
                        {[v.city, v.country].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td
                        className="p-3.5 text-neutral-400 max-w-xs truncate"
                        title={v.userAgent}
                      >
                        {v.userAgent}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadAuditLogs(actionFilter, auditSearch);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search email, IP, doc number, details..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-xs text-white focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-xs text-white focus:outline-none focus:border-luxury-gold"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'ALL' ? 'All Events' : opt}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-luxury-gold text-luxury-black text-xs font-semibold uppercase tracking-wider"
            >
              Filter
            </button>
          </form>

          {auditLoading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 rounded-xl border border-neutral-800 bg-neutral-950 text-center text-sm text-neutral-400">
              <FileClock className="w-8 h-8 text-luxury-gold/60 mx-auto mb-2" />
              No audit events found matching your filter.
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-[10px] uppercase tracking-wider text-neutral-400">
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Action</th>
                    <th className="p-3.5">Actor</th>
                    <th className="p-3.5">Target</th>
                    <th className="p-3.5">IP Address</th>
                    <th className="p-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/80">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-neutral-900/50">
                      <td className="p-3.5 whitespace-nowrap text-neutral-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-luxury-gold whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="p-3.5 text-neutral-200">{log.actorEmail || 'public'}</td>
                      <td className="p-3.5 text-neutral-300 whitespace-nowrap">
                        {log.targetType ? `${log.targetType}` : '—'}
                      </td>
                      <td className="p-3.5 font-mono text-neutral-300 whitespace-nowrap">
                        {log.ipAddress || '—'}
                      </td>
                      <td className="p-3.5 text-neutral-400 max-w-md break-all">
                        {log.metadata || log.targetId || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
