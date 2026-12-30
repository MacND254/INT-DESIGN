'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  getCookieConsent,
  setReferralAttribution,
  trackAnalyticsEvent,
} from '@/lib/consent';

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);
  const referralTrackedRef = useRef(false);

  const runTracking = () => {
    if (!pathname || pathname.startsWith('/admin')) return;
    const consent = getCookieConsent();
    if (!consent) return;

    if (consent.marketing && !referralTrackedRef.current && typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const utmSource =
        params.get('utm_source') ||
        (params.has('fbclid') ? 'facebook' : params.has('ttclid') ? 'tiktok' : params.has('igshid') ? 'instagram' : '');
      if (utmSource) {
        referralTrackedRef.current = true;
        const utmMedium = params.get('utm_medium') || undefined;
        const utmCampaign = params.get('utm_campaign') || undefined;
        setReferralAttribution({ utmSource, utmMedium, utmCampaign });
        trackAnalyticsEvent({
          eventType: 'social_referral',
          path: pathname,
          utmSource,
          utmMedium,
          utmCampaign,
        });
      }
    }

    if (consent.analytics && lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      trackAnalyticsEvent({
        eventType: 'page_view',
        path: pathname,
      });
    }
  };

  useEffect(() => {
    runTracking();
    const handleConsentUpdate = () => {
      runTracking();
    };
    window.addEventListener('aurelia:consent-updated', handleConsentUpdate);
    return () => {
      window.removeEventListener('aurelia:consent-updated', handleConsentUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
