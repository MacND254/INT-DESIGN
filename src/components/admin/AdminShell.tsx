'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Images,
  Inbox,
  FileText,
  Settings,
  ShieldCheck,
  FileClock,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/catalogue', label: 'Catalogue', icon: Package },
  { href: '/admin/portfolio', label: 'Portfolio & Hero', icon: Images },
  { href: '/admin/inquiries', label: 'Inquiries', icon: Inbox },
  { href: '/admin/documents', label: 'Quotes & Invoices', icon: FileText },
  { href: '/admin/settings', label: 'Settings & Mail', icon: Settings },
  { href: '/admin/account', label: 'Account & 2FA', icon: ShieldCheck },
  { href: '/admin/audit', label: 'Audit Trail & Logs', icon: FileClock },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;

    const verifyActiveSession = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.status === 401 && active) {
          router.replace('/admin/login?reason=session_expired');
        }
      } catch {
        // Ignore transient network errors
      }
    };

    verifyActiveSession();
    const interval = setInterval(verifyActiveSession, 60 * 1000);
    window.addEventListener('focus', verifyActiveSession);

    const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST' });
        } finally {
          if (active) {
            router.replace('/admin/login?reason=timeout');
          }
        }
      }, IDLE_TIMEOUT_MS);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', verifyActiveSession);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-neutral-800">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg border border-luxury-gold/60 bg-luxury-gold/10 flex items-center justify-center font-serif text-lg font-bold text-luxury-gold">
            A
          </div>
          <div>
            <div className="font-serif text-base font-bold tracking-wider text-white">AURELIA</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold">Studio Admin</div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition ${
                active
                  ? 'bg-luxury-gold text-luxury-black'
                  : 'text-neutral-300 hover:bg-neutral-900 hover:text-luxury-gold'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-800 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs text-neutral-300 hover:bg-neutral-900 hover:text-luxury-gold transition"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs text-red-400 hover:bg-red-950/40 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-luxury-black text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-neutral-950 border-r border-neutral-800">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-neutral-950 border-r border-neutral-800 h-full">
            {navContent}
          </div>
          <div className="flex-1 bg-black/70" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-neutral-800 bg-neutral-950/70 backdrop-blur px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-neutral-300 hover:text-luxury-gold"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-lg sm:text-2xl font-bold text-white truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-neutral-400 truncate">{subtitle}</p>}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
