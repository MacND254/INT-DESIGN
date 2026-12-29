'use client';

import React, { useMemo, useState } from 'react';
import { Expand, MapPin, X } from 'lucide-react';

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string | null;
  imageUrl: string;
}

export function PortfolioSection({ projects }: { projects: PortfolioItem[] }) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const [activeCategory, setActiveCategory] = useState('All');
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <section id="portfolio" className="py-20 sm:py-24 bg-white text-luxury-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold-dark font-semibold">
              Selected Works
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-bold">
              Curated Portfolio
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-luxury-black text-luxury-gold border border-luxury-black'
                    : 'bg-luxury-cream text-neutral-700 hover:bg-neutral-200 border border-transparent'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelected(proj)}
              className="group text-left rounded-xl overflow-hidden border border-neutral-200 bg-luxury-cream/50 hover:border-luxury-gold transition-all shadow-sm hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-luxury-black">
                <img
                  src={proj.imageUrl}
                  alt={proj.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-luxury-black/85 text-luxury-gold text-xs font-semibold uppercase tracking-wider">
                    <Expand className="w-3.5 h-3.5" /> View Project
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-widest text-luxury-gold-dark font-semibold mb-1.5">
                  <span>{proj.category}</span>
                  {proj.location && (
                    <span className="inline-flex items-center gap-1 text-neutral-500 normal-case tracking-normal">
                      <MapPin className="w-3 h-3" /> {proj.location}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl font-bold text-luxury-black group-hover:text-luxury-gold-dark transition-colors">
                  {proj.title}
                </h3>
                <p className="mt-1.5 text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                  {proj.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-luxury-black text-white rounded-2xl overflow-hidden border border-luxury-gold/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close project preview"
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/70 text-white hover:text-luxury-gold transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-[16/10] w-full bg-black flex items-center justify-center overflow-hidden">
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-6 sm:p-8 border-t border-luxury-gold/20">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest text-luxury-gold font-semibold mb-2">
                <span>{selected.category}</span>
                {selected.location && <span className="text-neutral-400">· {selected.location}</span>}
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold">{selected.title}</h3>
              <p className="mt-2 text-sm text-neutral-300 leading-relaxed">{selected.description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
