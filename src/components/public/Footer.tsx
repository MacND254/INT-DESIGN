import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CookiePreferencesButton } from '@/components/public/CookiePreferencesButton';

interface FooterProps {
  studioName: string;
  slogan: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  instagramUrl?: string;
  pinterestUrl?: string;
  linkedinUrl?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
}

export function Footer({
  studioName,
  slogan,
  address,
  contactPhone,
  contactEmail,
  instagramUrl,
  pinterestUrl,
  linkedinUrl,
  tiktokUrl,
  facebookUrl,
}: FooterProps) {
  return (
    <footer className="bg-luxury-black text-white border-t border-luxury-gold/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Studio Info */}
        <div className="space-y-3">
          <h3 className="font-serif text-2xl font-bold tracking-[0.14em] text-luxury-gold">
            {studioName}
          </h3>
          <p className="text-sm text-neutral-400 leading-relaxed">{slogan}</p>
        </div>

        {/* Contact & Location */}
        <div className="space-y-3 text-sm text-neutral-300">
          <h4 className="text-xs uppercase tracking-[0.22em] text-luxury-gold font-semibold">
            Studio &amp; Atelier
          </h4>
          <p className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />
            <span>{address}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-luxury-gold shrink-0" />
            <span>{contactPhone}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-luxury-gold shrink-0" />
            <span>{contactEmail}</span>
          </p>
        </div>

        {/* Quick Links & Social */}
        <div className="space-y-3 text-sm">
          <h4 className="text-xs uppercase tracking-[0.22em] text-luxury-gold font-semibold">
            Explore
          </h4>
          <div className="grid grid-cols-2 gap-2 text-neutral-300">
            <a href="/#services" className="hover:text-luxury-gold transition-colors">Services</a>
            <a href="/#about" className="hover:text-luxury-gold transition-colors">About Us</a>
            <a href="/#portfolio" className="hover:text-luxury-gold transition-colors">Portfolio</a>
            <a href="/#catalogue" className="hover:text-luxury-gold transition-colors">Catalogue</a>
            <a href="/#contact" className="hover:text-luxury-gold transition-colors">Contact</a>
            <Link href="/admin/login" className="hover:text-luxury-gold transition-colors">Studio Admin</Link>
            <Link href="/terms" className="hover:text-luxury-gold transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-luxury-gold transition-colors">Privacy Policy</Link>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-3 text-xs uppercase tracking-wider text-neutral-400">
            {instagramUrl && (
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="hover:text-luxury-gold">
                Instagram
              </a>
            )}
            {tiktokUrl && (
              <a href={tiktokUrl} target="_blank" rel="noreferrer" className="hover:text-luxury-gold">
                TikTok
              </a>
            )}
            {facebookUrl && (
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="hover:text-luxury-gold">
                Facebook
              </a>
            )}
            {pinterestUrl && (
              <a href={pinterestUrl} target="_blank" rel="noreferrer" className="hover:text-luxury-gold">
                Pinterest
              </a>
            )}
            {linkedinUrl && (
              <a href={linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-luxury-gold">
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-neutral-500 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
        <span>© {new Date().getFullYear()} {studioName}. All rights reserved.</span>
        <span className="hidden sm:inline">•</span>
        <div className="flex items-center gap-4">
          <Link href="/terms" className="hover:text-luxury-gold transition-colors">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-luxury-gold transition-colors">
            Privacy Policy
          </Link>
          <CookiePreferencesButton className="hover:text-luxury-gold transition-colors" />
        </div>
      </div>
    </footer>
  );
}
