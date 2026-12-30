'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { MultiImageUploadField } from '@/components/admin/MultiImageUploadField';
import { formatCurrency } from '@/lib/format';
import { Plus, Edit2, Trash2, Loader2, X } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number | null;
  currency: string;
  priceOnRequest: boolean;
  category: string;
  imageUrl: string;
  imageUrls?: string[];
  inStock: boolean;
  isFeatured: boolean;
}

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  currency: 'KES',
  priceOnRequest: false,
  category: 'Living Room',
  imageUrl: '',
  imageUrls: [] as string[],
  inStock: true,
  isFeatured: false,
};

export default function AdminCataloguePage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    const urls =
      p.imageUrls && p.imageUrls.length > 0 ? p.imageUrls : p.imageUrl ? [p.imageUrl] : [];
    setForm({
      name: p.name,
      description: p.description,
      price: p.price !== null ? String(p.price) : '',
      currency: p.currency || 'KES',
      priceOnRequest: p.priceOnRequest,
      category: p.category,
      imageUrl: urls[0] || p.imageUrl,
      imageUrls: urls,
      inStock: p.inStock,
      isFeatured: p.isFeatured,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PATCH' : 'POST';
      const payload = {
        ...form,
        imageUrl: form.imageUrls[0] || form.imageUrl,
      };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product.');
      if (Array.isArray(data.socialResults) && data.socialResults.length > 0) {
        const active = data.socialResults.filter((r: any) => r.status !== 'skipped');
        if (active.length > 0) {
          setNotice(
            active
              .map((r: any) => `${r.platform.toUpperCase()}: ${r.message}`)
              .join(' | ')
          );
        }
      }
      setModalOpen(false);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" from catalogue?`)) return;
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Catalogue Management" subtitle="Create, edit, and organize studio furniture & millwork pieces.">
      <div className="flex justify-end mb-6">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black text-xs font-semibold uppercase tracking-wider transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {notice && (
        <div className="mb-5 p-3 rounded-lg bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 text-xs">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-white p-3 flex items-center justify-center relative">
                  <img
                    src={(p.imageUrls && p.imageUrls[0]) || p.imageUrl}
                    alt={p.name}
                    className="max-h-full max-w-full object-contain"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-luxury-black text-luxury-gold text-[10px] uppercase font-semibold">
                    {p.category}
                  </span>
                  {p.imageUrls && p.imageUrls.length > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-luxury-black/85 text-white text-[10px] font-semibold">
                      {p.imageUrls.length} photos
                    </span>
                  )}
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-serif text-lg font-bold text-white">{p.name}</h3>
                  <p className="text-xs text-neutral-400 line-clamp-2">{p.description}</p>
                  <div className="pt-1 text-sm font-semibold text-luxury-gold">
                    {p.priceOnRequest || p.price === null
                      ? 'Price on Request'
                      : formatCurrency(p.price, p.currency)}
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-neutral-800 flex items-center justify-between text-xs">
                <div className="flex gap-2">
                  <span className={p.inStock ? 'text-emerald-400' : 'text-neutral-500'}>
                    {p.inStock ? 'In Stock' : 'Made to Order'}
                  </span>
                  {p.isFeatured && <span className="text-luxury-gold">· Featured</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-1.5 rounded text-neutral-300 hover:text-luxury-gold"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id, p.name)}
                    className="p-1.5 rounded text-red-400 hover:text-red-300"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-950 border border-luxury-gold/40 rounded-2xl max-w-lg w-full p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-white">
                {editingId ? 'Edit Product' : 'New Catalogue Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs">{error}</div>}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                    Category
                  </label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                    Currency
                  </label>
                  <input
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                    Price
                  </label>
                  <input
                    type="number"
                    step="any"
                    disabled={form.priceOnRequest}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g. 95000"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white disabled:opacity-40"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-neutral-300 pb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.priceOnRequest}
                    onChange={(e) => setForm({ ...form, priceOnRequest: e.target.checked })}
                  />
                  <span>Price on Request</span>
                </label>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                />
              </div>

              <MultiImageUploadField
                label="Product Images *"
                value={form.imageUrls}
                onChange={(urls) =>
                  setForm({ ...form, imageUrls: urls, imageUrl: urls[0] || '' })
                }
                enableCamera
                autoRemoveBackground
              />

              <div className="flex items-center gap-6 pt-1 text-xs text-neutral-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  />
                  <span>In Stock</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  <span>Featured</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-700 text-xs text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-luxury-gold text-luxury-black text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
