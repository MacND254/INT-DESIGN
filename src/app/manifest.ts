import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/?app=user',
    name: 'Aurelia Interiors',
    short_name: 'Aurelia',
    description:
      'Bespoke residential & commercial interior architecture, custom millwork, and curated luxury furnishings.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#D4AF37',
    orientation: 'portrait-primary',
    shortcuts: [
      {
        name: 'Catalogue',
        short_name: 'Catalogue',
        description: 'Browse bespoke furniture & millwork catalogue',
        url: '/#catalogue',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Portfolio',
        short_name: 'Portfolio',
        description: 'Explore completed interior architecture projects',
        url: '/#portfolio',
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
}
