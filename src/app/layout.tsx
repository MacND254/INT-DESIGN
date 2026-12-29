import type { Metadata, Viewport } from 'next';
import { PwaManager } from '@/components/PwaManager';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#D4AF37',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Aurelia Interiors | Luxury Modern Interior Design Studio',
  description:
    'Bespoke residential and commercial interior architecture, custom millwork, and curated luxury furnishings.',
  applicationName: 'Aurelia Interiors',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Aurelia Interiors',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Aurelia Interiors | Luxury Modern Interior Design Studio',
    description:
      'Sculpted spaces and timeless architectural luxury crafted for modern residences and executive suites.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=El+Messiri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-white text-luxury-black selection:bg-luxury-gold/30 selection:text-luxury-black">
        {children}
        <PwaManager />
      </body>
    </html>
  );
}
