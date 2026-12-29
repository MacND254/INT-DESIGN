import React from 'react';

const SERVICES = [
  {
    title: 'Architectural Interior Design',
    description:
      'Comprehensive spatial planning, bespoke material curation, lighting choreography, and turnkey luxury residential & commercial transformations.',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9 text-luxury-gold" aria-hidden="true">
        <path d="M5 30V13L18 5L31 13V30" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13 30V20H23V30" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 30H33" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Bespoke Millwork & Joinery',
    description:
      'Precision-crafted wardrobes, architectural wall units, executive desks, and monolithic kitchen cabinetry tailored to exact millimeter tolerances.',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9 text-luxury-gold" aria-hidden="true">
        <rect x="5" y="6" width="26" height="24" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M18 6V30M5 18H31" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="14" cy="14" r="1.2" fill="currentColor" />
        <circle cx="22" cy="14" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: 'Curated Styling & Fit-Out',
    description:
      'End-to-end project procurement, custom furniture sourcing, stone & brass detailing, and white-glove installation for effortless handover.',
    icon: (
      <svg viewBox="0 0 36 36" fill="none" className="w-9 h-9 text-luxury-gold" aria-hidden="true">
        <path d="M18 4L22 12L31 13.5L24.5 19.8L26 29L18 24.5L10 29L11.5 19.8L5 13.5L14 12L18 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-20 sm:py-24 bg-luxury-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold font-semibold">
            Our Expertise
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-bold text-white">
            Tailored Design Disciplines
          </h2>
          <p className="mt-4 text-sm sm:text-base text-neutral-400 leading-relaxed">
            Every commission balances timeless materiality, sculptural form, and functional precision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="group p-8 rounded-xl border border-luxury-gold/25 bg-neutral-950 hover:border-luxury-gold transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-lg bg-luxury-gold/10 border border-luxury-gold/30 flex items-center justify-center mb-6 group-hover:bg-luxury-gold/20 transition-colors">
                {service.icon}
              </div>
              <h3 className="font-serif text-2xl font-semibold text-white mb-3">
                {service.title}
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
