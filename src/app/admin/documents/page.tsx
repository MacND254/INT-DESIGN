'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { formatCurrency, formatShortDate, sanitizeWhatsappNumber } from '@/lib/format';
import {
  Plus,
  Edit2,
  Trash2,
  FileDown,
  Eye,
  Mail,
  MessageCircle,
  ArrowRightLeft,
  Loader2,
  X,
  Link2Off,
  RefreshCw,
} from 'lucide-react';

interface DocItem {
  description: string;
  quantity: number | string;
  unitPrice: number | string;
}

interface StudioDoc {
  id: string;
  quoteNumber?: string;
  invoiceNumber?: string;
  publicToken: string;
  publicTokenRevoked?: boolean;
  publicTokenExpiresAt?: string | null;
  clientName: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  clientAddress?: string | null;
  issueDate: string;
  dueDate?: string | null;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
  taxRate: number;
  discount: number;
  notes?: string | null;
  terms?: string | null;
  convertedInvoiceId?: string | null;
  items: Array<{ description: string; quantity: number; unitPrice: number }>;
}

const EMPTY_DOC = {
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  clientAddress: '',
  issueDate: new Date().toISOString().split('T')[0],
  dueDate: '',
  status: 'DRAFT' as 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE',
  taxRate: 16,
  discount: 0,
  notes: '',
  terms: '',
  items: [{ description: '', quantity: 1, unitPrice: '' }] as DocItem[],
};

export default function AdminDocumentsPage() {
  const [tab, setTab] = useState<'quotes' | 'invoices'>('quotes');
  const [quotes, setQuotes] = useState<StudioDoc[]>([]);
  const [invoices, setInvoices] = useState<StudioDoc[]>([]);
  const [currency, setCurrency] = useState('KES');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_DOC);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [qRes, iRes, sRes] = await Promise.all([
        fetch('/api/admin/quotes'),
        fetch('/api/admin/invoices'),
        fetch('/api/admin/settings'),
      ]);
      const [qData, iData, sData] = await Promise.all([qRes.json(), iRes.json(), sRes.json()]);
      setQuotes(qData.items || []);
      setInvoices(iData.items || []);
      if (sData.item?.currency) setCurrency(sData.item.currency);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeList = tab === 'quotes' ? quotes : invoices;

  const calcTotals = (doc: { items: Array<{ quantity: any; unitPrice: any }>; discount: number; taxRate: number }) => {
    const subtotal = doc.items.reduce(
      (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0),
      0
    );
    const taxable = Math.max(0, subtotal - (Number(doc.discount) || 0));
    const tax = (taxable * (Number(doc.taxRate) || 0)) / 100;
    return { subtotal, tax, total: taxable + tax };
  };

  const openNew = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_DOC,
      issueDate: new Date().toISOString().split('T')[0],
      items: [{ description: '', quantity: 1, unitPrice: '' }],
    });
    setModalOpen(true);
  };

  const openEdit = (doc: StudioDoc) => {
    setEditingId(doc.id);
    setForm({
      clientName: doc.clientName,
      clientEmail: doc.clientEmail || '',
      clientPhone: doc.clientPhone || '',
      clientAddress: doc.clientAddress || '',
      issueDate: formatShortDate(doc.issueDate),
      dueDate: doc.dueDate ? formatShortDate(doc.dueDate) : '',
      status: doc.status,
      taxRate: doc.taxRate,
      discount: doc.discount,
      notes: doc.notes || '',
      terms: doc.terms || '',
      items: doc.items.map((i) => ({
        description: i.description,
        quantity: i.quantity,
        unitPrice: i.unitPrice === 0 ? '' : i.unitPrice,
      })),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const base = tab === 'quotes' ? '/api/admin/quotes' : '/api/admin/invoices';
      const url = editingId ? `${base}/${editingId}` : base;
      const method = editingId ? 'PATCH' : 'POST';

      const payload = {
        ...form,
        items: form.items.map((i) => ({
          description: i.description,
          quantity: Number(i.quantity) || 1,
          unitPrice: Number(i.unitPrice) || 0,
        })),
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save document.');
      setModalOpen(false);
      await loadAll();
    } catch (err: any) {
      alert(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document permanently?')) return;
    const base = tab === 'quotes' ? '/api/admin/quotes' : '/api/admin/invoices';
    await fetch(`${base}/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  const handleConvert = async (quoteId: string) => {
    setActionMsg('Converting quotation to invoice...');
    try {
      const res = await fetch(`/api/admin/quotes/${quoteId}/convert`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Conversion failed.');
      await loadAll();
      setTab('invoices');
      setActionMsg(`Converted to Invoice ${data.item.invoiceNumber}`);
    } catch (err: any) {
      alert(err.message);
      setActionMsg(null);
    }
  };

  const handleSendEmail = async (doc: StudioDoc) => {
    const base = tab === 'quotes' ? '/api/admin/quotes' : '/api/admin/invoices';
    setActionMsg(`Sending email with PDF attachment to ${doc.clientEmail || 'client'}...`);
    try {
      const res = await fetch(`${base}/${doc.id}/send-email`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Email send failed.');
      setActionMsg(data.message);
      await loadAll();
    } catch (err: any) {
      setActionMsg(null);
      alert(err.message || 'Failed to send email.');
    }
  };

  const handleUpdatePublicLink = async (
    doc: StudioDoc,
    patch: {
      publicTokenRevoked?: boolean;
      expiryDays?: number;
      regeneratePublicToken?: boolean;
    }
  ) => {
    const base = tab === 'quotes' ? '/api/admin/quotes' : '/api/admin/invoices';
    try {
      const res = await fetch(`${base}/${doc.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error('Failed to update document link.');
      setActionMsg('Updated public PDF link settings.');
      await loadAll();
    } catch (err: any) {
      alert(err.message || 'Failed to update link.');
    }
  };

  const handleSendWhatsApp = (doc: StudioDoc) => {
    const type = tab === 'quotes' ? 'quote' : 'invoice';
    const docNum = doc.quoteNumber || doc.invoiceNumber || '';
    const { total } = calcTotals(doc);
    const pdfUrl = `${window.location.origin}/api/documents/${type}/${doc.publicToken}/pdf`;
    const itemsList = doc.items
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.description} (x${i.quantity} @ ${formatCurrency(i.unitPrice, currency)})`
      )
      .join('\n');

    const text = `Hello ${doc.clientName},\n\nHere is your ${type === 'quote' ? 'Quotation' : 'Invoice'} *${docNum}*:\n${itemsList}\n\n*Total: ${formatCurrency(total, currency)}*\n\nView / Download PDF:\n${pdfUrl}`;
    const phone = doc.clientPhone ? sanitizeWhatsappNumber(doc.clientPhone) : '';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPdf = async (doc: StudioDoc) => {
    const type = tab === 'quotes' ? 'quote' : 'invoice';
    const docNum = doc.quoteNumber || doc.invoiceNumber || type;
    const pdfUrl = `/api/documents/${type}/${doc.publicToken}/pdf?download=1`;
    setActionMsg(`Generating ${docNum}.pdf...`);
    try {
      const res = await fetch(pdfUrl, { cache: 'no-store' });
      if (!res.ok) {
        let message = 'Failed to generate PDF.';
        try {
          const errData = await res.json();
          if (errData?.error) message = errData.error;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(message);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${docNum}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      setActionMsg(null);
    } catch (err: any) {
      setActionMsg(null);
      alert(err.message || 'Failed to download PDF.');
    }
  };

  const { subtotal, tax, total } = calcTotals(form);

  return (
    <AdminShell title="Quotes & Invoices" subtitle="Generate sequential quotes & invoices, convert to invoices, export PDFs, and send via Email or WhatsApp.">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-2 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
          <button
            type="button"
            onClick={() => setTab('quotes')}
            className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              tab === 'quotes' ? 'bg-luxury-gold text-luxury-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Quotes ({quotes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('invoices')}
            className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              tab === 'invoices' ? 'bg-luxury-gold text-luxury-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Invoices ({invoices.length})
          </button>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black text-xs font-semibold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>{tab === 'quotes' ? 'Create Quote' : 'Create Invoice'}</span>
        </button>
      </div>

      {actionMsg && (
        <div className="mb-4 p-3 rounded-lg bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold text-xs flex items-center justify-between">
          <span>{actionMsg}</span>
          <button type="button" onClick={() => setActionMsg(null)} className="text-neutral-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
        </div>
      ) : activeList.length === 0 ? (
        <div className="p-12 rounded-xl border border-neutral-800 bg-neutral-950 text-center text-sm text-neutral-400">
          No {tab} created yet.
        </div>
      ) : (
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="bg-luxury-black text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="p-4">Number</th>
                <th className="p-4">Client</th>
                <th className="p-4">Issue Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Total</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {activeList.map((doc) => {
                const docNum = doc.quoteNumber || doc.invoiceNumber || '';
                const docTotals = calcTotals(doc);
                const pdfUrl = `/api/documents/${tab === 'quotes' ? 'quote' : 'invoice'}/${doc.publicToken}/pdf`;

                return (
                  <tr key={doc.id} className="hover:bg-neutral-900/50">
                    <td className="p-4 font-mono font-bold text-luxury-gold whitespace-nowrap">{docNum}</td>
                    <td className="p-4">
                      <div className="font-semibold text-white">{doc.clientName}</div>
                      <div className="text-[11px] text-neutral-400">{doc.clientEmail || doc.clientPhone || '—'}</div>
                    </td>
                    <td className="p-4 font-mono">{formatShortDate(doc.issueDate)}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-neutral-800 text-[10px] uppercase font-bold text-neutral-200">
                        {doc.status}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                        {doc.publicTokenRevoked ? (
                          <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800/60">
                            Link Revoked
                          </span>
                        ) : doc.publicTokenExpiresAt &&
                          new Date(doc.publicTokenExpiresAt) < new Date() ? (
                          <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/60">
                            Link Expired
                          </span>
                        ) : (
                          <span className="text-emerald-400">
                            {doc.publicTokenExpiresAt
                              ? `Expires ${formatShortDate(doc.publicTokenExpiresAt)}`
                              : 'Link Active'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-white whitespace-nowrap">
                      {formatCurrency(docTotals.total, currency)}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {tab === 'quotes' && !doc.convertedInvoiceId && (
                          <button
                            type="button"
                            onClick={() => handleConvert(doc.id)}
                            className="px-2.5 py-1.5 rounded bg-emerald-900/50 border border-emerald-700 text-emerald-300 hover:bg-emerald-800 text-[11px] font-semibold inline-flex items-center gap-1"
                            title="Convert Quote to Invoice"
                          >
                            <ArrowRightLeft className="w-3 h-3" /> Convert
                          </button>
                        )}
                        <a
                          href={pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded border border-neutral-800 hover:border-luxury-gold text-neutral-300 hover:text-luxury-gold"
                          title="View PDF"
                        >
                          <Eye className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(doc)}
                          className="p-1.5 rounded border border-neutral-800 hover:border-luxury-gold text-neutral-300 hover:text-luxury-gold"
                          title="Download PDF"
                        >
                          <FileDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendEmail(doc)}
                          className="p-1.5 rounded border border-neutral-800 hover:border-luxury-gold text-neutral-300 hover:text-luxury-gold"
                          title="Send Email with PDF"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendWhatsApp(doc)}
                          className="p-1.5 rounded border border-neutral-800 hover:border-emerald-500 text-emerald-400"
                          title="Send via WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePublicLink(doc, {
                              publicTokenRevoked: !doc.publicTokenRevoked,
                            })
                          }
                          className={`p-1.5 rounded border border-neutral-800 ${
                            doc.publicTokenRevoked
                              ? 'text-emerald-400 hover:border-emerald-500'
                              : 'text-amber-300 hover:border-amber-500'
                          }`}
                          title={doc.publicTokenRevoked ? 'Restore Public PDF Link' : 'Revoke Public PDF Link'}
                        >
                          <Link2Off className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePublicLink(doc, {
                              regeneratePublicToken: true,
                              expiryDays: 30,
                            })
                          }
                          className="p-1.5 rounded border border-neutral-800 hover:border-luxury-gold text-neutral-300 hover:text-luxury-gold"
                          title="Rotate PDF Link & Set 30-Day Expiry"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(doc)}
                          className="p-1.5 rounded border border-neutral-800 hover:border-luxury-gold text-neutral-300 hover:text-luxury-gold"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 rounded border border-neutral-800 hover:border-red-500 text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-950 border border-luxury-gold/40 rounded-2xl max-w-3xl w-full p-6 space-y-4 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-white">
                {editingId
                  ? `Edit ${tab === 'quotes' ? 'Quotation' : 'Invoice'}`
                  : `New ${tab === 'quotes' ? 'Quotation' : 'Invoice'}`}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Client Name *</label>
                  <input
                    required
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Client Email</label>
                  <input
                    type="email"
                    value={form.clientEmail}
                    onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Client Phone (WhatsApp)</label>
                  <input
                    value={form.clientPhone}
                    onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                    placeholder="+2547..."
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Client Address</label>
                  <input
                    value={form.clientAddress}
                    onChange={(e) => setForm({ ...form, clientAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Due Date / Valid Until</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="SENT">Sent</option>
                    <option value="PAID">Paid</option>
                    <option value="OVERDUE">Overdue</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block uppercase font-semibold text-neutral-300 mb-1">Tax / VAT (%)</label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={form.taxRate}
                      onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                    />
                  </div>
                  <div>
                    <label className="block uppercase font-semibold text-neutral-300 mb-1">Discount ({currency})</label>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={form.discount}
                      onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Line Items */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="uppercase font-bold text-luxury-gold">Line Items</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        items: [...form.items, { description: '', quantity: 1, unitPrice: '' }],
                      })
                    }
                    className="px-3 py-1 rounded border border-luxury-gold/50 text-luxury-gold hover:bg-luxury-gold/10"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {form.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        required
                        placeholder="Item / Service description"
                        value={item.description}
                        onChange={(e) => {
                          const next = [...form.items];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setForm({ ...form, items: next });
                        }}
                        className="col-span-6 px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                      />
                      <input
                        type="number"
                        step="any"
                        min={0}
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => {
                          const next = [...form.items];
                          next[idx] = { ...next[idx], quantity: e.target.value };
                          setForm({ ...form, items: next });
                        }}
                        className="col-span-2 px-2 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white text-center"
                      />
                      <input
                        type="number"
                        step="any"
                        min={0}
                        placeholder="Unit Price"
                        value={item.unitPrice}
                        onChange={(e) => {
                          const next = [...form.items];
                          next[idx] = { ...next[idx], unitPrice: e.target.value };
                          setForm({ ...form, items: next });
                        }}
                        className="col-span-3 px-2 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white text-right font-mono"
                      />
                      <button
                        type="button"
                        disabled={form.items.length === 1}
                        onClick={() =>
                          setForm({
                            ...form,
                            items: form.items.filter((_, i) => i !== idx),
                          })
                        }
                        className="col-span-1 text-center text-red-400 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4 mx-auto" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-luxury-black border border-neutral-800 flex flex-wrap justify-between gap-2 text-xs">
                <span>Subtotal: {formatCurrency(subtotal, currency)}</span>
                <span>Tax: {formatCurrency(tax, currency)}</span>
                <span className="font-bold text-luxury-gold">Grand Total: {formatCurrency(total, currency)}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
                <div>
                  <label className="block uppercase font-semibold text-neutral-300 mb-1">Payment Terms</label>
                  <textarea
                    rows={2}
                    value={form.terms}
                    onChange={(e) => setForm({ ...form, terms: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-700 text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-luxury-gold text-luxury-black font-semibold uppercase tracking-wider disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
