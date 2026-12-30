'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, X } from 'lucide-react';

export interface CookieConsentState {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
  version: number;
}

const CONSENT_STORAGE_KEY = 'aurelia_cookie_consent_v1';
const CONSENT_COOKIE_NAME = 'aurelia_cookie_consent';
const CONSENT_VERSION = 1;

function writeConsentCookie(state: CookieConsentState) {
  const encoded = encodeURIComponent(JSON.stringify(state));
  const maxAge = 60 * 60 * 24 * 180; // 180 days
  document.cookie = `${CONSENT_COOKIE_NAME}=${encoded}; path=/; max-age=${maxAge}; SameSite=Lax`;
  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
}

function readStoredConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.analytics !== 'boolean') return null;
    return {
      necessary: true,
      functional: Boolean(parsed.functional),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: String(parsed.updatedAt || new Date().toISOString()),
      version: Number(parsed.version || CONSENT_VERSION),
    };
  } catch {
    return null;
  }
}

export function openCookiePreferences() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aurelia:open-cookie-preferences'));
  }
}

export function CookieConsentManager() {
  const [showBanner, setShowBanner] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [functional, setFunctional] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const existing = readStoredConsent();
    if (!existing) {
      setShowBanner(true);
    } else {
      setFunctional(existing.functional);
      setAnalytics(existing.analytics);
      setMarketing(existing.marketing);
    }

    const handleOpen = () => {
      const latest = readStoredConsent();
      if (latest) {
        setFunctional(latest.functional);
        setAnalytics(latest.analytics);
        setMarketing(latest.marketing);
      }
      setModalOpen(true);
    };

    window.addEventListener('aurelia:open-cookie-preferences', handleOpen);
    return () => {
      window.removeEventListener('aurelia:open-cookie-preferences', handleOpen);
    };
  }, []);

  const savePreferences = (prefs: {
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
  }) => {
    const next: CookieConsentState = {
      necessary: true,
      functional: prefs.functional,
      analytics: prefs.analytics,
      marketing: prefs.marketing,
      updatedAt: new Date().toISOString(),
      version: CONSENT_VERSION,
    };
    writeConsentCookie(next);
    setFunctional(next.functional);
    setAnalytics(next.analytics);
    setMarketing(next.marketing);
    setShowBanner(false);
    setModalOpen(false);
  };

  return (
    <>
      {showBanner && !modalOpen && (
        <div
          role="dialog"
          aria-label="Cookie and Data Consent"
          className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 rounded-2xl border border-luxury-gold/40 bg-luxury-black text-white p-5 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <Cookie className="w-5 h-5 text-luxury-gold shrink-0 mt-0.5" />
            <div className="space-y-2 text-xs">
              <div className="font-serif text-base font-bold text-luxury-gold">
                Your Privacy &amp; Cookie Choices
              </div>
              <p className="text-neutral-300 leading-relaxed">
                We use essential cookies to keep this site secure and ask for your consent before
                enabling functional, analytics, or social media (TikTok, Instagram, Facebook) data
                collection. Read our{' '}
                <Link href="/privacy" className="text-luxury-gold underline">
                  Privacy Policy
                </Link>
                .
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    savePreferences({ functional: true, analytics: true, marketing: true })
                  }
                  className="px-3.5 py-2 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black font-semibold uppercase tracking-wider text-[11px] transition"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    savePreferences({ functional: false, analytics: false, marketing: false })
                  }
                  className="px-3.5 py-2 rounded-lg border border-neutral-700 hover:border-neutral-500 text-neutral-200 font-semibold uppercase tracking-wider text-[11px] transition"
                >
                  Reject Non-Essential
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold/10 font-semibold uppercase tracking-wider text-[11px] transition"
                >
                  Customize
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manage Cookie Preferences"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-luxury-gold/40 bg-luxury-black text-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-luxury-gold" />
                <h2 className="font-serif text-lg font-bold text-white">
                  Cookie &amp; Data Consent Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-neutral-400 hover:text-white"
                aria-label="Close cookie preferences"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
              <p className="text-neutral-300 leading-relaxed">
                Under the Kenya Data Protection Act, 2019, you control which optional cookies and
                data collection categories you permit. You can change or withdraw your consent at
                any time.
              </p>

              {/* Strictly Necessary */}
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-white">Strictly Necessary Cookies</div>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Required for site security, rate limiting, authentication sessions, and saving
                    your consent choices. Cannot be disabled.
                  </p>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded bg-luxury-gold/20 text-luxury-gold text-[10px] font-semibold uppercase">
                  Always On
                </span>
              </div>

              {/* Functional */}
              <label className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-white">Functional &amp; Preferences</div>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Remembers your selected catalogue filters, UI preferences, and inquiry form
                    convenience settings.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={functional}
                  onChange={(e) => setFunctional(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-luxury-gold"
                />
              </label>

              {/* Analytics */}
              <label className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-white">Analytics &amp; Performance</div>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Helps us understand which bespoke furniture pieces and portfolio rooms visitors
                    explore most so we can improve our studio showcase.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-luxury-gold"
                />
              </label>

              {/* Social & Marketing */}
              <label className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-white">
                    Social Media &amp; Marketing (TikTok, Instagram, Facebook)
                  </div>
                  <p className="text-neutral-400 mt-1 leading-relaxed">
                    Allows referral attribution from our TikTok, Instagram, and Facebook product
                    adverts and tailored promotional updates.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-luxury-gold"
                />
              </label>
            </div>

            <div className="px-6 py-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-2 bg-neutral-950">
              <button
                type="button"
                onClick={() =>
                  savePreferences({ functional: false, analytics: false, marketing: false })
                }
                className="px-3.5 py-2 rounded-lg border border-neutral-700 text-neutral-300 hover:border-neutral-500 text-[11px] font-semibold uppercase tracking-wider"
              >
                Reject Optional
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => savePreferences({ functional, analytics, marketing })}
                  className="px-4 py-2 rounded-lg border border-luxury-gold/60 text-luxury-gold hover:bg-luxury-gold/10 text-[11px] font-semibold uppercase tracking-wider"
                >
                  Save Choices
                </button>
                <button
                  type="button"
                  onClick={() =>
                    savePreferences({ functional: true, analytics: true, marketing: true })
                  }
                  className="px-4 py-2 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black text-[11px] font-semibold uppercase tracking-wider"
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
