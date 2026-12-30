'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftRight, Smartphone } from 'lucide-react';

export function AdminQuickAppActions() {
  const router = useRouter();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleToggleUserSide = () => {
    router.push('/');
  };

  const handleInstallApp = async () => {
    const promptEvent = typeof window !== 'undefined' ? window.__aureliaInstallPrompt : null;
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') {
        window.__aureliaInstallPrompt = null;
        setStatusMsg('App installed! Both User & Admin shortcuts are available.');
      }
      return;
    }

    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true);

    if (isStandalone) {
      setStatusMsg('Already running in installed app mode.');
    } else {
      setStatusMsg('Use the Install icon in your browser address bar (or Share → Add to Home Screen on iOS).');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleToggleUserSide}
        className="p-3.5 rounded-lg border border-neutral-800 hover:border-luxury-gold text-neutral-200 transition flex items-center gap-2 text-left"
      >
        <ArrowLeftRight className="w-4 h-4 text-luxury-gold shrink-0" />
        <span>Switch to User Side</span>
      </button>

      <button
        type="button"
        onClick={handleInstallApp}
        className="p-3.5 rounded-lg border border-neutral-800 hover:border-luxury-gold text-neutral-200 transition flex items-center gap-2 text-left"
      >
        <Smartphone className="w-4 h-4 text-luxury-gold shrink-0" />
        <span>Install Studio App</span>
      </button>

      {statusMsg && (
        <p className="sm:col-span-2 text-[11px] text-luxury-gold/90 pt-1">{statusMsg}</p>
      )}
    </>
  );
}
