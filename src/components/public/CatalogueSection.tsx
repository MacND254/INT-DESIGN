'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { buildWhatsappProductUrl, formatCurrency } from '@/lib/format';
import {
  getFunctionalCategory,
  setFunctionalCategory,
  trackAnalyticsEvent,
} from '@/lib/consent';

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
  imageUrls?: string[];
  inStock: boolean;
  isFeatured: boolean;
}

function ProductImageSlider({ product }: { product: CatalogueProduct }) {
  const images = useMemo(() => {
    const list = Array.isArray(product.imageUrls)
      ? product.imageUrls.filter((u) => Boolean(u && u.trim()))
      : [];
    if (list.length > 0) return list;
    return product.imageUrl ? [product.imageUrl] : [];
  }, [product.imageUrl, product.imageUrls]);

  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const swipeStartX = useRef<number | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [images.length, tick]);

  const goPrev = () => {
    if (images.length <= 1) return;
    setIndex((prev) => (prev - 1 + images.length) % images.length);
    setTick((t) => t + 1);
  };

  const goNext = () => {
    if (images.length <= 1) return;
    setIndex((prev) => (prev + 1) % images.length);
    setTick((t) => t + 1);
  };

  const handleSwipeStart = (clientX: number) => {
    swipeStartX.current = clientX;
  };

  const handleSwipeEnd = (clientX: number) => {
    if (swipeStartX.current === null || images.length <= 1) return;
    const delta = clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) < 35) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  return (
    <div
      className="relative aspect-[4/3] w-full bg-white p-4 flex items-center justify-center overflow-hidden border-b border-neutral-100 select-none touch-pan-y"
      onTouchStart={(e) => handleSwipeStart(e.touches[0].clientX)}
      onTouchEnd={(e) => handleSwipeEnd(e.changedTouches[0].clientX)}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse') handleSwipeStart(e.clientX);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === 'mouse') handleSwipeEnd(e.clientX);
      }}
    >
      {images.map((src, idx) => (
        <img
          key={`${product.id}-${idx}`}
          src={src}
          alt={`${product.name} (${idx + 1}/${images.length})`}
          draggable={false}
          className={`absolute inset-0 m-auto max-h-[85%] max-w-[88%] object-contain transition-all duration-500 ${
            idx === index
              ? 'opacity-100 scale-100 group-hover:scale-105'
              : 'opacity-0 scale-95 pointer-events-none'
          }`}
          loading="lazy"
        />
      ))}

      <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-luxury-black/85 text-luxury-gold text-[10px] uppercase tracking-widest font-semibold">
        {product.category}
      </span>

      {!product.inStock && (
        <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded bg-neutral-800 text-white text-[10px] uppercase tracking-wider font-semibold">
          Made to Order
        </span>
      )}

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous product image"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-luxury-black/65 hover:bg-luxury-black text-white opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next product image"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-luxury-black/65 hover:bg-luxury-black text-white opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-luxury-black/60 px-2 py-1 rounded-full">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(idx);
                  setTick((t) => t + 1);
                }}
                aria-label={`View image ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? 'w-4 bg-luxury-gold' : 'w-1.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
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

  useEffect(() => {
    const saved = getFunctionalCategory();
    if (saved && categories.includes(saved)) {
      setActiveCategory(saved);
    }
  }, [categories]);

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    setFunctionalCategory(cat);
    trackAnalyticsEvent({
      eventType: 'category_filter',
      category: cat,
    });
  };

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const handleOrderWhatsApp = (product: CatalogueProduct) => {
    trackAnalyticsEvent({
      eventType: 'whatsapp_click',
      productId: product.id,
      productName: product.name,
      category: product.category,
    });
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
                onClick={() => handleSelectCategory(cat)}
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
                  <ProductImageSlider product={product} />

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
