'use client';

import React from 'react';
import { openCookiePreferences } from '@/components/CookieConsentManager';

export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openCookiePreferences}
      className={className || 'hover:text-luxury-gold transition-colors'}
    >
      Cookie Preferences
    </button>
  );
}
