'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { formatShortDate } from '@/lib/format';
import { Loader2, Trash2, Mail, Phone } from 'lucide-react';

interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  status: 'UNREAD' | 'READ' | 'CONTACTED';
  createdAt: string;
}

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inquiries');
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: 'UNREAD' | 'READ' | 'CONTACTED') => {
    await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm('Delete this customer inquiry?')) return;
    await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <AdminShell title="Customer Inquiries" subtitle="Track consultation requests submitted via the public contact form.">
      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 rounded-xl border border-neutral-800 bg-neutral-950 text-center text-sm text-neutral-400">
          No customer inquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((inq) => (
            <div
              key={inq.id}
              className={`p-5 rounded-xl border bg-neutral-950 transition ${
                inq.status === 'UNREAD' ? 'border-luxury-gold/60' : 'border-neutral-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-serif text-lg font-bold text-white">{inq.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                        inq.status === 'UNREAD'
                          ? 'bg-luxury-gold text-luxury-black'
                          : inq.status === 'CONTACTED'
                          ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                          : 'bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-luxury-gold" /> {inq.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-luxury-gold" /> {inq.email}
                    </span>
                    <span>Received: {formatShortDate(inq.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => updateStatus(inq.id, e.target.value as any)}
                    className="px-3 py-1.5 rounded-lg border border-neutral-800 bg-luxury-black text-xs text-white"
                  >
                    <option value="UNREAD">Unread</option>
                    <option value="READ">Read</option>
                    <option value="CONTACTED">Contacted</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteInquiry(inq.id)}
                    className="p-2 rounded-lg text-red-400 hover:bg-red-950/40"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-neutral-300 bg-luxury-black/60 p-4 rounded-lg border border-neutral-800/80 whitespace-pre-wrap">
                {inq.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
