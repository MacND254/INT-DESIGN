import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Aurelia Studio Admin',
  description: 'Aurelia Interiors administration and security console.',
  manifest: '/admin/manifest.webmanifest',
  applicationName: 'Aurelia Studio Admin',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Aurelia Admin',
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
