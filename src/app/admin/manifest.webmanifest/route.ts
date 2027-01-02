import { NextResponse } from 'next/server';

export async function GET() {
  const manifest = {
    id: '/admin?app=admin',
    name: 'Aurelia Studio Admin',
    short_name: 'Aurelia Admin',
    description:
      'Studio management portal for catalogue, inquiries, quotes, invoices, security, and settings.',
    start_url: '/admin',
    scope: '/admin/',
    display: 'standalone',
    background_color: '#0A0A0A',
    theme_color: '#D4AF37',
    orientation: 'portrait-primary',
    shortcuts: [
      {
        name: 'Quotes & Invoices',
        short_name: 'Documents',
        url: '/admin/documents',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Catalogue',
        short_name: 'Catalogue',
        url: '/admin/catalogue',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Audit Trail',
        short_name: 'Audit',
        url: '/admin/audit',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  return NextResponse.json(manifest, {
    headers: {
      'Content-Type': 'application/manifest+json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
