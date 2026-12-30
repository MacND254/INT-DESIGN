'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { getThemePreset, hexToRgbChannels, THEME_PRESETS } from '@/lib/themes';
import { Loader2, Palette, Save, Send, Share2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [form, setForm] = useState<any>(null);
  const [smtpPassword, setSmtpPassword] = useState('');
  const [tiktokAccessToken, setTiktokAccessToken] = useState('');
  const [instagramAccessToken, setInstagramAccessToken] = useState('');
  const [facebookAccessToken, setFacebookAccessToken] = useState('');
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
          ...(tiktokAccessToken ? { tiktokAccessToken } : {}),
          ...(instagramAccessToken ? { instagramAccessToken } : {}),
          ...(facebookAccessToken ? { facebookAccessToken } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.');
      setForm(data.item);
      setSmtpPassword('');
      setTiktokAccessToken('');
      setInstagramAccessToken('');
      setFacebookAccessToken('');

      const activeTheme = getThemePreset(data.item?.themePreset);
      const root = document.documentElement;
      root.style.setProperty('--luxury-black', activeTheme.colors.black);
      root.style.setProperty('--luxury-gold', activeTheme.colors.gold);
      root.style.setProperty('--luxury-gold-light', activeTheme.colors.goldLight);
      root.style.setProperty('--luxury-gold-dark', activeTheme.colors.goldDark);
      root.style.setProperty('--luxury-white', activeTheme.colors.white);
      root.style.setProperty('--luxury-cream', activeTheme.colors.cream);
      root.style.setProperty('--luxury-black-rgb', hexToRgbChannels(activeTheme.colors.black));
      root.style.setProperty('--luxury-gold-rgb', hexToRgbChannels(activeTheme.colors.gold));
      root.style.setProperty('--luxury-gold-light-rgb', hexToRgbChannels(activeTheme.colors.goldLight));
      root.style.setProperty('--luxury-gold-dark-rgb', hexToRgbChannels(activeTheme.colors.goldDark));
      root.style.setProperty('--luxury-white-rgb', hexToRgbChannels(activeTheme.colors.white));
      root.style.setProperty('--luxury-cream-rgb', hexToRgbChannels(activeTheme.colors.cream));

      setNotice('Studio settings, color theme, social links & Mail Gateway saved successfully.');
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

        {/* Color Grading Theme */}
        <section className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-luxury-gold" />
            <h2 className="font-serif text-xl font-bold text-luxury-gold">
              Web App Color Grading Theme
            </h2>
          </div>
          <p className="text-neutral-400">
            Select the studio color grading palette applied across the public storefront and admin portal.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {THEME_PRESETS.map((preset) => {
              const isSelected = (form.themePreset || 'luxury-gold') === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setForm({ ...form, themePreset: preset.id })}
                  className={`text-left p-4 rounded-xl border transition ${
                    isSelected
                      ? 'border-luxury-gold bg-luxury-gold/10'
                      : 'border-neutral-800 bg-luxury-black hover:border-neutral-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-semibold text-white">{preset.name}</span>
                    <div className="flex items-center gap-1">
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.colors.black }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.colors.gold }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.colors.cream }}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Business Social Media & Auto-Post */}
        <section className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-5">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-luxury-gold" />
            <h2 className="font-serif text-xl font-bold text-luxury-gold">
              Business Social Media &amp; Auto-Post Adverts
            </h2>
          </div>
          <p className="text-neutral-400">
            Link your TikTok, Instagram, and Facebook business accounts. When a new product is listed in the catalogue, an advert post is automatically published to enabled platforms.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* TikTok */}
            <div className="p-4 rounded-xl border border-neutral-800 bg-luxury-black space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white text-sm">TikTok Business</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-luxury-gold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.tiktokAutoPost)}
                    onChange={(e) => setForm({ ...form, tiktokAutoPost: e.target.checked })}
                  />
                  <span>Auto-Post</span>
                </label>
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">Profile URL</label>
                <input
                  value={form.tiktokUrl || ''}
                  onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
                  placeholder="https://tiktok.com/@aurelia"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white"
                />
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">
                  TikTok Access Token {form.hasTiktokToken ? '(Linked)' : ''}
                </label>
                <input
                  type="password"
                  value={tiktokAccessToken}
                  onChange={(e) => setTiktokAccessToken(e.target.value)}
                  placeholder="Bearer token (leave blank to keep)"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white"
                />
              </div>
            </div>

            {/* Instagram */}
            <div className="p-4 rounded-xl border border-neutral-800 bg-luxury-black space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white text-sm">Instagram Business</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-luxury-gold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.instagramAutoPost)}
                    onChange={(e) => setForm({ ...form, instagramAutoPost: e.target.checked })}
                  />
                  <span>Auto-Post</span>
                </label>
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">Profile URL</label>
                <input
                  value={form.instagramUrl || ''}
                  onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                  placeholder="https://instagram.com/aurelia"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white"
                />
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">IG Business Account ID</label>
                <input
                  value={form.instagramAccountId || ''}
                  onChange={(e) => setForm({ ...form, instagramAccountId: e.target.value })}
                  placeholder="17841400000000000"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white font-mono"
                />
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">
                  Meta Graph Access Token {form.hasInstagramToken ? '(Linked)' : ''}
                </label>
                <input
                  type="password"
                  value={instagramAccessToken}
                  onChange={(e) => setInstagramAccessToken(e.target.value)}
                  placeholder="Access token (leave blank to keep)"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white"
                />
              </div>
            </div>

            {/* Facebook */}
            <div className="p-4 rounded-xl border border-neutral-800 bg-luxury-black space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white text-sm">Facebook Page</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-luxury-gold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.facebookAutoPost)}
                    onChange={(e) => setForm({ ...form, facebookAutoPost: e.target.checked })}
                  />
                  <span>Auto-Post</span>
                </label>
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">Page URL</label>
                <input
                  value={form.facebookUrl || ''}
                  onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                  placeholder="https://facebook.com/aurelia"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white"
                />
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">Facebook Page ID</label>
                <input
                  value={form.facebookPageId || ''}
                  onChange={(e) => setForm({ ...form, facebookPageId: e.target.value })}
                  placeholder="100000000000000"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white font-mono"
                />
              </div>
              <div>
                <label className="block uppercase font-semibold text-neutral-400 mb-1">
                  Page Access Token {form.hasFacebookToken ? '(Linked)' : ''}
                </label>
                <input
                  type="password"
                  value={facebookAccessToken}
                  onChange={(e) => setFacebookAccessToken(e.target.value)}
                  placeholder="Access token (leave blank to keep)"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-neutral-950 text-white"
                />
              </div>
            </div>
          </div>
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
