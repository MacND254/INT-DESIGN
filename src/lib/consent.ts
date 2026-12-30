'use client';

export interface CookieConsentState {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
  version: number;
}

export const CONSENT_STORAGE_KEY = 'aurelia_cookie_consent_v1';
export const CONSENT_COOKIE_NAME = 'aurelia_cookie_consent';
export const VISITOR_COOKIE_NAME = 'aurelia_vid';
export const PREF_CATEGORY_COOKIE = 'aurelia_pref_category';
export const REFERRAL_COOKIE_NAME = 'aurelia_ref';
export const CONSENT_VERSION = 1;

function setBrowserCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

function getBrowserCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

function deleteBrowserCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function getCookieConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.analytics === 'boolean') {
        return {
          necessary: true,
          functional: Boolean(parsed.functional),
          analytics: Boolean(parsed.analytics),
          marketing: Boolean(parsed.marketing),
          updatedAt: String(parsed.updatedAt || new Date().toISOString()),
          version: Number(parsed.version || CONSENT_VERSION),
        };
      }
    }
    const cookieVal = getBrowserCookie(CONSENT_COOKIE_NAME);
    if (cookieVal) {
      const parsed = JSON.parse(cookieVal);
      if (typeof parsed?.analytics === 'boolean') {
        return {
          necessary: true,
          functional: Boolean(parsed.functional),
          analytics: Boolean(parsed.analytics),
          marketing: Boolean(parsed.marketing),
          updatedAt: String(parsed.updatedAt || new Date().toISOString()),
          version: Number(parsed.version || CONSENT_VERSION),
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function syncConsentCookies(state: CookieConsentState) {
  if (!state.functional) {
    deleteBrowserCookie(PREF_CATEGORY_COOKIE);
  }
  if (!state.analytics && !state.marketing) {
    deleteBrowserCookie(VISITOR_COOKIE_NAME);
  }
  if (!state.marketing) {
    deleteBrowserCookie(REFERRAL_COOKIE_NAME);
  }
}

export function saveCookieConsent(prefs: {
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}): CookieConsentState {
  const next: CookieConsentState = {
    necessary: true,
    functional: prefs.functional,
    analytics: prefs.analytics,
    marketing: prefs.marketing,
    updatedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  };

  setBrowserCookie(CONSENT_COOKIE_NAME, JSON.stringify(next), 60 * 60 * 24 * 180);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
  }

  syncConsentCookies(next);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aurelia:consent-updated', { detail: next }));
  }

  // Record anonymized consent audit
  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'consent_audit',
      functional: next.functional,
      analytics: next.analytics,
      marketing: next.marketing,
    }),
    keepalive: true,
  }).catch(() => {});

  return next;
}

export function getOrCreateVisitorId(): string | null {
  const consent = getCookieConsent();
  if (!consent || (!consent.analytics && !consent.marketing)) {
    return null;
  }
  const existing = getBrowserCookie(VISITOR_COOKIE_NAME);
  if (existing) return existing;

  const vid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  setBrowserCookie(VISITOR_COOKIE_NAME, vid, 60 * 60 * 24 * 90);
  return vid;
}

export function getFunctionalCategory(): string | null {
  const consent = getCookieConsent();
  if (!consent?.functional) return null;
  return getBrowserCookie(PREF_CATEGORY_COOKIE);
}

export function setFunctionalCategory(category: string) {
  const consent = getCookieConsent();
  if (!consent?.functional) return;
  setBrowserCookie(PREF_CATEGORY_COOKIE, category, 60 * 60 * 24 * 30);
}

export function getReferralAttribution(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
} | null {
  const consent = getCookieConsent();
  if (!consent?.marketing) return null;
  try {
    const raw = getBrowserCookie(REFERRAL_COOKIE_NAME);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setReferralAttribution(data: {
  utmSource: string;
  utmMedium?: string;
  utmCampaign?: string;
}) {
  const consent = getCookieConsent();
  if (!consent?.marketing) return;
  setBrowserCookie(REFERRAL_COOKIE_NAME, JSON.stringify(data), 60 * 60 * 24 * 30);
}

export function trackAnalyticsEvent(payload: {
  eventType: 'page_view' | 'category_filter' | 'product_view' | 'whatsapp_click' | 'social_referral';
  path?: string;
  productId?: string;
  productName?: string;
  category?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}) {
  const consent = getCookieConsent();
  if (!consent) return;

  const requiresMarketing = payload.eventType === 'social_referral';
  if (requiresMarketing && !consent.marketing) return;
  if (!requiresMarketing && !consent.analytics) return;

  const visitorId = getOrCreateVisitorId();
  const ref = getReferralAttribution();

  const body = JSON.stringify({
    type: 'event',
    visitorId,
    eventType: payload.eventType,
    path: payload.path || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    productId: payload.productId,
    productName: payload.productName,
    category: payload.category,
    utmSource: payload.utmSource || ref?.utmSource,
    utmMedium: payload.utmMedium || ref?.utmMedium,
    utmCampaign: payload.utmCampaign || ref?.utmCampaign,
  });

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([body], { type: 'application/json' });
    navigator.sendBeacon('/api/analytics', blob);
    return;
  }

  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}
