'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function VisitLogger() {
  const pathname = usePathname();
  const lastLoggedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (lastLoggedRef.current === pathname) return;
    lastLoggedRef.current = pathname;

    const payload = JSON.stringify({ path: pathname });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/visit', blob);
      return;
    }

    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
