'use client';

import React, { useEffect, useState } from 'react';

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
}

export function HeroCarousel({
  slides,
  brandName,
  slogan,
}: {
  slides: Slide[];
  brandName: string;
  slogan: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const active = slides[index] || slides[0];

  return (
    <section
      id="top"
      className="relative w-full h-[78vh] min-h-[520px] max-h-[820px] overflow-hidden bg-luxury-black flex items-center justify-center"
    >
      {/* Stacked slides for smooth 5-second fade/scale transitions */}
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            idx === index ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
        >
          <img
            src={slide.imageUrl}
            alt={slide.title || brandName}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />
        </div>
      ))}

      {/* Centered Brand Name & Slogan (No buttons per spec) */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-5">
        <div className="w-16 h-[2px] bg-luxury-gold mx-auto" />
        <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[0.12em] text-white uppercase drop-shadow-md">
          {active?.title || brandName}
        </h1>
        <p className="text-base sm:text-xl text-luxury-cream/90 font-light tracking-wide max-w-2xl mx-auto leading-relaxed">
          {active?.subtitle || slogan}
        </p>
        <div className="w-16 h-[2px] bg-luxury-gold mx-auto" />
      </div>

      {/* Subtle slide indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5">
          {slides.map((s, idx) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                idx === index ? 'w-8 bg-luxury-gold' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
