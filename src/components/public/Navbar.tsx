'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  studioName: string;
  logoUrl?: string;
}

const NAV_LINKS = [
  { label: 'Services', href: '/#services' },
  { label: 'About', href: '/#about' },
  { label: 'Portfolio', href: '/#portfolio' },
  { label: 'Catalogue', href: '/#catalogue' },
  { label: 'Contact', href: '/#contact' },
];

export function Navbar({ studioName, logoUrl }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-luxury-black text-white border-b border-luxury-gold/30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={studioName}
              className="h-10 w-10 object-contain rounded border border-luxury-gold/40 bg-white/10 p-0.5"
            />
          ) : (
            <div className="h-10 w-10 rounded border border-luxury-gold/70 bg-luxury-gold/10 flex items-center justify-center font-serif text-lg font-bold text-luxury-gold group-hover:bg-luxury-gold group-hover:text-luxury-black transition-colors">
              {studioName.slice(0, 1)}
            </div>
          )}
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.14em] text-white group-hover:text-luxury-gold transition-colors">
            {studioName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs uppercase tracking-[0.18em] text-white/90 hover:text-luxury-gold transition-colors font-semibold"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 rounded-md text-neutral-200 hover:text-luxury-gold focus:outline-none"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {open && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-luxury-black border-t border-luxury-gold/20 px-6 py-5 space-y-4"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block text-sm uppercase tracking-[0.18em] text-neutral-200 hover:text-luxury-gold transition-colors py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
