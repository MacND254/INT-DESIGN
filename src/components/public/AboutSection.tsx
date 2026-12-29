import React from 'react';

interface AboutProps {
  title: string;
  story: string;
  imageUrl: string;
}

export function AboutSection({ title, story, imageUrl }: AboutProps) {
  return (
    <section id="about" className="py-20 sm:py-24 bg-luxury-cream text-luxury-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: High-res project/studio image */}
          <div className="relative">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-luxury-gold/30 shadow-xl bg-luxury-black">
              <img
                src={imageUrl}
                alt="Aurelia Interiors Studio Craftsmanship"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-4 -right-4 w-32 h-32 border-r-2 border-b-2 border-luxury-gold rounded-br-xl pointer-events-none" />
          </div>

          {/* Right: Story & Design Philosophy */}
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold-dark font-semibold">
              About The Studio
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-luxury-black">
              {title}
            </h2>
            <div className="w-16 h-[2px] bg-luxury-gold" />
            <p className="text-base text-neutral-700 leading-relaxed whitespace-pre-line">
              {story}
            </p>
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-neutral-300/80">
              <div>
                <div className="font-serif text-2xl sm:text-3xl font-bold text-luxury-black">120+</div>
                <div className="text-xs uppercase tracking-wider text-neutral-600 mt-1">Bespoke Spaces</div>
              </div>
              <div>
                <div className="font-serif text-2xl sm:text-3xl font-bold text-luxury-black">100%</div>
                <div className="text-xs uppercase tracking-wider text-neutral-600 mt-1">Custom Joinery</div>
              </div>
              <div>
                <div className="font-serif text-2xl sm:text-3xl font-bold text-luxury-black">24 Mo</div>
                <div className="text-xs uppercase tracking-wider text-neutral-600 mt-1">Craft Warranty</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
