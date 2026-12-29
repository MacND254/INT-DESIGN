'use client';

import React, { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsappProductUrl, formatCurrency } from '@/lib/format';

export interface CatalogueProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | null;
  currency: string;
  priceOnRequest: boolean;
  category: string;
  imageUrl: string;
  inStock: boolean;
  isFeatured: boolean;
}

export function CatalogueSection({
  products,
  whatsappNumber,
}: {
  products: CatalogueProduct[];
  whatsappNumber: string;
}) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const handleOrderWhatsApp = (product: CatalogueProduct) => {
    const pageUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/#catalogue`
        : process.env.NEXT_PUBLIC_SITE_URL || '';
    const priceText =
      product.priceOnRequest || product.price === null
        ? 'Price on Request'
        : formatCurrency(product.price, product.currency);
    const url = buildWhatsappProductUrl(whatsappNumber, product.name, priceText, pageUrl);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="catalogue" className="py-20 sm:py-24 bg-luxury-cream text-luxury-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold-dark font-semibold">
              Studio Collection
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-bold">
              Furniture &amp; Millwork Catalogue
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-luxury-black text-luxury-gold'
                    : 'bg-white text-neutral-700 hover:bg-neutral-200 border border-neutral-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((product) => {
            const priceLabel =
              product.priceOnRequest || product.price === null
                ? 'Price on Request'
                : formatCurrency(product.price, product.currency);

            return (
              <article
                key={product.id}
                className="group rounded-xl bg-white border border-neutral-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-luxury-gold/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full bg-white p-4 flex items-center justify-center overflow-hidden border-b border-neutral-100">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-luxury-black/85 text-luxury-gold text-[10px] uppercase tracking-widest font-semibold">
                      {product.category}
                    </span>
                    {!product.inStock && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-neutral-800 text-white text-[10px] uppercase tracking-wider font-semibold">
                        Made to Order
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="font-serif text-xl font-bold text-luxury-black">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-xs text-neutral-600 leading-relaxed line-clamp-3">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">
                      Investment
                    </div>
                    <div className="font-serif text-lg font-bold text-luxury-black">
                      {priceLabel}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOrderWhatsApp(product)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-luxury-black hover:bg-luxury-gold text-luxury-gold hover:text-luxury-black text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Order on WhatsApp</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
