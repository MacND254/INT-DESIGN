'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { Loader2, Save, Send } from 'lucide-react';

export default function AdminSettingsPage() {
  const [form, setForm] = useState<any>(null);
  const [smtpPassword, setSmtpPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setForm(d.item))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          ...(smtpPassword ? { smtpPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.');
      setForm(data.item);
      setSmtpPassword('');
      setNotice('Studio settings & Mail Gateway saved successfully.');
    } catch (err: any) {
      alert(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: form.contactEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Test email failed.');
      setNotice(data.message);
    } catch (err: any) {
      alert(err.message || 'Failed to send test email.');
    } finally {
      setTestingEmail(false);
    }
  };

  if (loading || !form) {
    return (
      <AdminShell title="Settings & Mail Gateway">
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title="Studio Settings & Mail Gateway"
      subtitle="Configure studio profile, WhatsApp order receiver, PDF branding, and SMTP email delivery."
    >
      {notice && (
        <div className="mb-6 p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs">
          {notice}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8 text-xs">
        {/* Studio Profile & WhatsApp */}
        <section className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <h2 className="font-serif text-xl font-bold text-luxury-gold">Studio Profile &amp; WhatsApp</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Studio Name</label>
              <input
                value={form.studioName || ''}
                onChange={(e) => setForm({ ...form, studioName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Slogan</label>
              <input
                value={form.slogan || ''}
                onChange={(e) => setForm({ ...form, slogan: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Contact Email (Admin Alerts)</label>
              <input
                type="email"
                value={form.contactEmail || ''}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Display Phone</label>
              <input
                value={form.contactPhone || ''}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">
                WhatsApp Receiver Number (Digits w/ Country Code)
              </label>
              <input
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="254700000000"
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white font-mono"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Physical Address</label>
              <input
                value={form.address || ''}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
          </div>
        </section>

        {/* PDF Branding */}
        <section className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <h2 className="font-serif text-xl font-bold text-luxury-gold">PDF Branding &amp; Terms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Business Tax / KRA PIN</label>
              <input
                value={form.taxPin || ''}
                onChange={(e) => setForm({ ...form, taxPin: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Currency</label>
              <input
                value={form.currency || 'KES'}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">PDF Accent Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.pdfAccentColor || '#D4AF37'}
                  onChange={(e) => setForm({ ...form, pdfAccentColor: e.target.value })}
                  className="h-9 w-12 rounded border border-neutral-800 bg-luxury-black"
                />
                <input
                  value={form.pdfAccentColor || '#D4AF37'}
                  onChange={(e) => setForm({ ...form, pdfAccentColor: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white font-mono"
                />
              </div>
            </div>
          </div>

          <ImageUploadField
            label="Studio Logo (for Navbar & PDFs)"
            value={form.logoUrl || ''}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Default Payment Terms</label>
              <textarea
                rows={2}
                value={form.pdfTerms || ''}
                onChange={(e) => setForm({ ...form, pdfTerms: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">PDF Footer Note</label>
              <textarea
                rows={2}
                value={form.pdfFooterNote || ''}
                onChange={(e) => setForm({ ...form, pdfFooterNote: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
          </div>
        </section>

        {/* SMTP Mail Gateway */}
        <section className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-bold text-luxury-gold">SMTP Mail Gateway</h2>
            <button
              type="button"
              onClick={handleSendTestEmail}
              disabled={testingEmail}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold/10 font-semibold uppercase tracking-wider disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{testingEmail ? 'Sending...' : 'Send Test Email'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">SMTP Host</label>
              <input
                value={form.smtpHost || ''}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com"
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">SMTP Port</label>
              <input
                type="number"
                value={form.smtpPort || 587}
                onChange={(e) => setForm({ ...form, smtpPort: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">SMTP Username</label>
              <input
                value={form.smtpUser || ''}
                onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">
                SMTP Password {form.hasSmtpPassword ? '(Saved — leave blank to keep)' : ''}
              </label>
              <input
                type="password"
                value={smtpPassword}
                onChange={(e) => setSmtpPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Sender Name</label>
              <input
                value={form.smtpFromName || ''}
                onChange={(e) => setForm({ ...form, smtpFromName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
            <div>
              <label className="block uppercase font-semibold text-neutral-300 mb-1">Sender Email</label>
              <input
                type="email"
                value={form.smtpFromEmail || ''}
                onChange={(e) => setForm({ ...form, smtpFromEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.smtpSecure)}
              onChange={(e) => setForm({ ...form, smtpSecure: e.target.checked })}
            />
            <span>Use Implicit SSL/TLS (Port 465)</span>
          </label>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold uppercase tracking-wider disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
