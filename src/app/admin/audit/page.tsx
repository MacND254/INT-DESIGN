'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { FileClock, Loader2, RefreshCw, Search } from 'lucide-react';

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

export default function AdminAuditTrailPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const loadLogs = async (action = actionFilter, q = search) => {
    setLoading(true);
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
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadLogs(actionFilter, search);
  };

  return (
    <AdminShell
      title="Security Audit Trail"
      subtitle="Track login attempts, credential & 2FA changes, session events, and quote/invoice PDF sharing & link access."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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

        <button
          type="button"
          onClick={() => loadLogs()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-800 hover:border-luxury-gold text-xs text-neutral-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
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
    </AdminShell>
  );
}
