'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { Plus, Edit2, Trash2, Loader2, X } from 'lucide-react';

export default function AdminPortfolioPage() {
  const [tab, setTab] = useState<'portfolio' | 'hero'>('portfolio');
  const [projects, setProjects] = useState<any[]>([]);
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [projForm, setProjForm] = useState({
    title: '',
    category: 'Residential',
    location: '',
    description: '',
    imageUrl: '',
    displayOrder: 0,
    isFeatured: false,
  });

  const [slideForm, setSlideForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    displayOrder: 0,
    isActive: true,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        fetch('/api/admin/portfolio'),
        fetch('/api/admin/hero-slides'),
      ]);
      const [pData, sData] = await Promise.all([pRes.json(), sRes.json()]);
      setProjects(pData.items || []);
      setSlides(sData.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openNew = () => {
    setEditingId(null);
    if (tab === 'portfolio') {
      setProjForm({
        title: '',
        category: 'Residential',
        location: '',
        description: '',
        imageUrl: '',
        displayOrder: projects.length + 1,
        isFeatured: false,
      });
    } else {
      setSlideForm({
        title: '',
        subtitle: '',
        imageUrl: '',
        displayOrder: slides.length + 1,
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingId(item.id);
    if (tab === 'portfolio') {
      setProjForm({
        title: item.title,
        category: item.category,
        location: item.location || '',
        description: item.description,
        imageUrl: item.imageUrl,
        displayOrder: item.displayOrder || 0,
        isFeatured: Boolean(item.isFeatured),
      });
    } else {
      setSlideForm({
        title: item.title,
        subtitle: item.subtitle,
        imageUrl: item.imageUrl,
        displayOrder: item.displayOrder || 0,
        isActive: Boolean(item.isActive),
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const base = tab === 'portfolio' ? '/api/admin/portfolio' : '/api/admin/hero-slides';
      const url = editingId ? `${base}/${editingId}` : base;
      const method = editingId ? 'PATCH' : 'POST';
      const payload = tab === 'portfolio' ? projForm : slideForm;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Save failed');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err: any) {
      alert(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    const base = tab === 'portfolio' ? '/api/admin/portfolio' : '/api/admin/hero-slides';
    await fetch(`${base}/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  return (
    <AdminShell title="Portfolio & Hero Carousel" subtitle="Manage public hero slides and portfolio showcase projects.">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-2 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
          <button
            type="button"
            onClick={() => setTab('portfolio')}
            className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              tab === 'portfolio' ? 'bg-luxury-gold text-luxury-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Portfolio Projects ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('hero')}
            className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition ${
              tab === 'hero' ? 'bg-luxury-gold text-luxury-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Hero Slides ({slides.length})
          </button>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black text-xs font-semibold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>{tab === 'portfolio' ? 'Add Project' : 'Add Hero Slide'}</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-luxury-gold" />
        </div>
      ) : tab === 'portfolio' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <div key={p.id} className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-hidden">
              <div className="aspect-[4/3] bg-black overflow-hidden">
                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 space-y-1.5">
                <div className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold">
                  {p.category} {p.location ? `· ${p.location}` : ''}
                </div>
                <h3 className="font-serif text-lg font-bold text-white">{p.title}</h3>
                <p className="text-xs text-neutral-400 line-clamp-2">{p.description}</p>
                <div className="pt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => openEdit(p)} className="p-1.5 text-neutral-300 hover:text-luxury-gold">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(p.id)} className="p-1.5 text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {slides.map((s) => (
            <div key={s.id} className="rounded-xl border border-neutral-800 bg-neutral-950 overflow-hidden">
              <div className="aspect-[16/9] bg-black relative">
                <img src={s.imageUrl} alt={s.title} className="w-full h-full object-cover" />
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded text-[10px] uppercase font-semibold ${
                    s.isActive ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-neutral-300'
                  }`}
                >
                  {s.isActive ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-serif text-lg font-bold text-white">{s.title}</h3>
                <p className="text-xs text-neutral-400">{s.subtitle}</p>
                <div className="pt-3 flex justify-between items-center text-xs text-neutral-500">
                  <span>Order: {s.displayOrder}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(s)} className="p-1.5 text-neutral-300 hover:text-luxury-gold">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(s.id)} className="p-1.5 text-red-400 hover:text-red-300">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-950 border border-luxury-gold/40 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-white">
                {editingId
                  ? tab === 'portfolio'
                    ? 'Edit Portfolio Project'
                    : 'Edit Hero Slide'
                  : tab === 'portfolio'
                  ? 'New Portfolio Project'
                  : 'New Hero Slide'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {tab === 'portfolio' ? (
                <>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Project Title *</label>
                    <input
                      required
                      value={projForm.title}
                      onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Category</label>
                      <select
                        value={projForm.category}
                        onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                        <option value="Hospitality">Hospitality</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Location</label>
                      <input
                        value={projForm.location}
                        onChange={(e) => setProjForm({ ...projForm, location: e.target.value })}
                        placeholder="e.g. Karen, Nairobi"
                        className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Description *</label>
                    <textarea
                      required
                      rows={3}
                      value={projForm.description}
                      onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                    />
                  </div>
                  <ImageUploadField
                    label="Project Photo *"
                    value={projForm.imageUrl}
                    onChange={(url) => setProjForm({ ...projForm, imageUrl: url })}
                  />
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Headline / Brand Title *</label>
                    <input
                      required
                      value={slideForm.title}
                      onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Slogan / Subtitle</label>
                    <input
                      value={slideForm.subtitle}
                      onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-xs uppercase font-semibold text-neutral-300 mb-1">Order</label>
                      <input
                        type="number"
                        value={slideForm.displayOrder}
                        onChange={(e) => setSlideForm({ ...slideForm, displayOrder: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-sm text-white"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-neutral-300 pt-5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slideForm.isActive}
                        onChange={(e) => setSlideForm({ ...slideForm, isActive: e.target.checked })}
                      />
                      <span>Active on Carousel</span>
                    </label>
                  </div>
                  <ImageUploadField
                    label="Slide Image *"
                    value={slideForm.imageUrl}
                    onChange={(url) => setSlideForm({ ...slideForm, imageUrl: url })}
                  />
                </>
              )}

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
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
