import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminQuickAppActions } from '@/components/admin/AdminQuickAppActions';
import { Package, Images, Inbox, FileText, Settings } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const [productsCount, portfolioCount, unreadInquiries, quotesCount, invoicesCount] =
    await Promise.all([
      prisma.product.count().catch(() => 0),
      prisma.portfolioProject.count().catch(() => 0),
      prisma.inquiry.count({ where: { status: 'UNREAD' } }).catch(() => 0),
      prisma.quote.count().catch(() => 0),
      prisma.invoice.count().catch(() => 0),
    ]);

  const cards = [
    { label: 'Catalogue Products', value: productsCount, href: '/admin/catalogue', icon: Package },
    { label: 'Portfolio Projects', value: portfolioCount, href: '/admin/portfolio', icon: Images },
    { label: 'Unread Inquiries', value: unreadInquiries, href: '/admin/inquiries', icon: Inbox },
    { label: 'Quotes Issued', value: quotesCount, href: '/admin/documents', icon: FileText },
    { label: 'Invoices Issued', value: invoicesCount, href: '/admin/documents', icon: FileText },
  ];

  return (
    <AdminShell
      title="Studio Overview"
      subtitle="Manage catalogue, portfolio, client inquiries, quotes, invoices, and mail gateway."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="p-5 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-luxury-gold/60 transition group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">
                  {c.label}
                </span>
                <Icon className="w-4 h-4 text-luxury-gold" />
              </div>
              <div className="font-serif text-3xl font-bold text-white group-hover:text-luxury-gold transition-colors">
                {c.value}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-3">
          <h2 className="font-serif text-xl font-bold text-luxury-gold">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-semibold">
            <Link
              href="/admin/catalogue"
              className="p-3.5 rounded-lg border border-neutral-800 hover:border-luxury-gold text-neutral-200 transition"
            >
              + Add Catalogue Product
            </Link>
            <Link
              href="/admin/documents"
              className="p-3.5 rounded-lg border border-neutral-800 hover:border-luxury-gold text-neutral-200 transition"
            >
              + Draft Quote / Invoice
            </Link>
            <Link
              href="/admin/portfolio"
              className="p-3.5 rounded-lg border border-neutral-800 hover:border-luxury-gold text-neutral-200 transition"
            >
              Update Hero &amp; Portfolio
            </Link>
            <Link
              href="/admin/settings"
              className="p-3.5 rounded-lg border border-neutral-800 hover:border-luxury-gold text-neutral-200 transition flex items-center gap-2"
            >
              <Settings className="w-4 h-4 text-luxury-gold" />
              <span>Configure SMTP &amp; PDF</span>
            </Link>
            <AdminQuickAppActions />
          </div>
        </div>

        <div className="p-6 rounded-xl border border-neutral-800 bg-neutral-950 space-y-3">
          <h2 className="font-serif text-xl font-bold text-white">Security &amp; Account</h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Your admin session is secured with HTTP-only JWT cookies. Manage your admin email, password, and Authenticator App 2FA from Account &amp; 2FA.
          </p>
          <div className="pt-1">
            <Link
              href="/admin/account"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold/10 text-xs font-semibold"
            >
              Manage Email, Password &amp; 2FA
            </Link>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
