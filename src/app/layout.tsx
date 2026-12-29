import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aurelia Interiors | Luxury Modern Interior Design Studio',
  description:
    'Bespoke residential and commercial interior architecture, custom millwork, and curated luxury furnishings.',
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
      </body>
    </html>
  );
}
