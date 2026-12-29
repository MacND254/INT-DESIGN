'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';

export function ContactSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    setLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, message, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send inquiry.');
      }

      setToast({
        type: 'success',
        text: data.message || 'Your inquiry has been received. Our studio will reach out shortly.',
      });
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      setToast({
        type: 'error',
        text: err.message || 'Unable to submit your inquiry right now.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 bg-white text-luxury-black">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold-dark font-semibold">
            Private Consultation
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-bold">
            Begin Your Project
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-600">
            Share your space requirements or request a custom quotation from our design team.
          </p>
        </div>

        {toast && (
          <div
            role="status"
            className={`mb-6 p-4 rounded-xl border flex items-center gap-3 text-sm ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-10 rounded-2xl bg-luxury-cream border border-luxury-gold/30 shadow-sm space-y-5"
        >
          {/* Honeypot anti-spam field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website-field">Website</label>
            <input
              id="website-field"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amara Kamau"
                className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm focus:outline-none focus:border-luxury-gold"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-700 mb-1.5">
                Phone / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254 7XX XXX XXX"
                className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm focus:outline-none focus:border-luxury-gold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-700 mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm focus:outline-none focus:border-luxury-gold"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-700 mb-1.5">
              Project Details / Message *
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your residence, commercial space, or custom furniture requirements..."
              className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm focus:outline-none focus:border-luxury-gold"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-lg bg-luxury-black hover:bg-luxury-gold text-luxury-gold hover:text-luxury-black font-semibold text-xs uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Sending Inquiry...' : 'Submit Consultation Request'}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
