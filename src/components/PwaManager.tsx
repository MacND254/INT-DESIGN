'use client';

import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'aurelia_pwa_install_dismissed';

export function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore service worker registration errors in unsupported environments
      });
    }

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) return;

    const wasDismissed = sessionStorage.getItem(DISMISS_KEY) === '1';
    setDismissed(wasDismissed);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === '1');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
    if (isIos && isSafari && !wasDismissed) {
      setShowIosHint(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosHint(false);
    sessionStorage.setItem(DISMISS_KEY, '1');
  };

  if (dismissed || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-xs rounded-xl border border-luxury-gold/40 bg-luxury-black/95 text-white p-3.5 shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-luxury-gold">
            Install Aurelia App
          </div>
          {deferredPrompt ? (
            <p className="text-[11px] text-neutral-300 leading-relaxed">
              Add Aurelia Interiors to your home screen for quick, app-like access.
            </p>
          ) : (
            <p className="text-[11px] text-neutral-300 leading-relaxed">
              Tap <span className="font-semibold text-white">Share</span> then{' '}
              <span className="font-semibold text-white">Add to Home Screen</span> to install.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-neutral-400 hover:text-white p-0.5"
          aria-label="Dismiss install prompt"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {deferredPrompt && (
        <button
          type="button"
          onClick={handleInstall}
          className="mt-3 w-full py-2 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install App</span>
        </button>
      )}
    </div>
  );
}
