import type { Metadata, Viewport } from 'next';
import { PwaManager } from '@/components/PwaManager';
import { CookieConsentManager } from '@/components/CookieConsentManager';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import { VisitLogger } from '@/components/VisitLogger';
import { prisma } from '@/lib/prisma';
import { getThemePreset, hexToRgbChannels } from '@/lib/themes';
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

async function getActiveThemeVars(): Promise<React.CSSProperties> {
  let themeId = 'luxury-gold';
  try {
    const settings = await prisma.studioSettings.findUnique({
      where: { id: 'default' },
      select: { themePreset: true },
    });
    if (settings?.themePreset) {
      themeId = settings.themePreset;
    }
  } catch {
    // Fallback to default luxury-gold theme if DB is unreachable during static build
  }
  const theme = getThemePreset(themeId);
  return {
    '--luxury-black': theme.colors.black,
    '--luxury-gold': theme.colors.gold,
    '--luxury-gold-light': theme.colors.goldLight,
    '--luxury-gold-dark': theme.colors.goldDark,
    '--luxury-white': theme.colors.white,
    '--luxury-cream': theme.colors.cream,
    '--luxury-black-rgb': hexToRgbChannels(theme.colors.black),
    '--luxury-gold-rgb': hexToRgbChannels(theme.colors.gold),
    '--luxury-gold-light-rgb': hexToRgbChannels(theme.colors.goldLight),
    '--luxury-gold-dark-rgb': hexToRgbChannels(theme.colors.goldDark),
    '--luxury-white-rgb': hexToRgbChannels(theme.colors.white),
    '--luxury-cream-rgb': hexToRgbChannels(theme.colors.cream),
  } as React.CSSProperties;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeVars = await getActiveThemeVars();

  return (
    <html lang="en" className="scroll-smooth" style={themeVars}>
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
        <CookieConsentManager />
        <AnalyticsTracker />
        <VisitLogger />
      </body>
    </html>
  );
}
