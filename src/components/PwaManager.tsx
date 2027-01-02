'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __aureliaInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function PwaManager() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') ?? false;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      if (isAdmin) {
        navigator.serviceWorker
          .register('/admin-sw.js', { scope: '/admin/' })
          .catch(() => {});
      } else {
        navigator.serviceWorker
          .register('/sw.js', { scope: '/' })
          .catch(() => {});
      }
    }

    const handleBeforeInstall = (e: Event) => {
      window.__aureliaInstallPrompt = e as BeforeInstallPromptEvent;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, [isAdmin]);

  return null;
}
