import { prisma } from './prisma';

export interface PublicStudioData {
  settings: {
    studioName: string;
    slogan: string;
    aboutTitle: string;
    aboutStory: string;
    aboutImageUrl: string;
    contactEmail: string;
    contactPhone: string;
    whatsappNumber: string;
    address: string;
    currency: string;
    logoUrl: string;
    themePreset: string;
    instagramUrl: string;
    pinterestUrl: string;
    linkedinUrl: string;
    tiktokUrl: string;
    facebookUrl: string;
  };
  slides: Array<{
    id: string;
    title: string;
    subtitle: string;
    imageUrl: string;
  }>;
  portfolio: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    location: string | null;
    imageUrl: string;
  }>;
  products: Array<{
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
  }>;
}

const FALLBACK_DATA: PublicStudioData = {
  settings: {
    studioName: 'AURELIA INTERIORS',
    slogan: 'Sculpted Spaces. Timeless Architectural Luxury.',
    aboutTitle: 'Crafting Bespoke Interiors Where Form Meets Quiet Opulence',
    aboutStory:
      'Founded on a philosophy of refined minimalism and artisanal craftsmanship, Aurelia Interiors transforms residences, executive suites, and flagship commercial environments into enduring architectural statements.',
    aboutImageUrl: '/images/seed/wall-unit.jpeg',
    contactEmail: 'concierge@aureliainteriors.com',
    contactPhone: '+254 700 000 000',
    whatsappNumber: '254700000000',
    address: 'Riverside Drive, Westlands, Nairobi',
    currency: 'KES',
    logoUrl: '',
    themePreset: 'luxury-gold',
    instagramUrl: 'https://instagram.com',
    pinterestUrl: 'https://pinterest.com',
    linkedinUrl: 'https://linkedin.com',
    tiktokUrl: '',
    facebookUrl: '',
  },
  slides: [
    {
      id: 's1',
      title: 'AURELIA INTERIORS',
      subtitle: 'Sculpted Spaces. Timeless Architectural Luxury.',
      imageUrl: '/images/seed/wall-unit.jpeg',
    },
    {
      id: 's2',
      title: 'BESPOKE MILLWORK & CABINETRY',
      subtitle: 'Precision Joinery Crafted for Modern Residences & Executive Suites.',
      imageUrl: '/images/seed/kitchen-cabinets.jpeg',
    },
    {
      id: 's3',
      title: 'EXECUTIVE WORKSPACES',
      subtitle: 'Architectural Desks & Storage Designed for Quiet Authority.',
      imageUrl: '/images/seed/office-desk.jpeg',
    },
  ],
  portfolio: [
    {
      id: 'p1',
      title: 'The Onyx Residence Living Wall',
      category: 'Residential',
      location: 'Karen, Nairobi',
      description: 'Custom floor-to-ceiling fluted timber wall unit with concealed warm LED coves and brushed brass inlays.',
      imageUrl: '/images/seed/wall-unit.jpeg',
    },
    {
      id: 'p2',
      title: 'Kileleshwa Minimalist Culinary Suite',
      category: 'Residential',
      location: 'Kileleshwa, Nairobi',
      description: 'Handleless matte-lacquer kitchen cabinetry paired with monolithic quartz surfacing.',
      imageUrl: '/images/seed/kitchen-cabinets.jpeg',
    },
    {
      id: 'p3',
      title: 'Riverside Master Dressing Room',
      category: 'Residential',
      location: 'Riverside, Nairobi',
      description: 'Walk-in wardrobe ensemble with smoked-glass vitrines and velvet-lined accessory drawers.',
      imageUrl: '/images/seed/wardrobe.jpeg',
    },
    {
      id: 'p4',
      title: 'Westlands Executive Boardroom Suite',
      category: 'Commercial',
      location: 'Westlands, Nairobi',
      description: 'Bespoke executive desk and architectural credenza finished in smoked oak veneer.',
      imageUrl: '/images/seed/office-desk.jpeg',
    },
    {
      id: 'p5',
      title: 'Kilimani Private Law Chambers',
      category: 'Commercial',
      location: 'Kilimani, Nairobi',
      description: 'Floor-to-ceiling acoustic archiving cabinetry and tailored partner workstations.',
      imageUrl: '/images/seed/office-cabinet.jpg',
    },
    {
      id: 'p6',
      title: 'Lavington Private Study & Atelier',
      category: 'Residential',
      location: 'Lavington, Nairobi',
      description: 'Ergonomic study desk and floating shelving tailored for focused residential work.',
      imageUrl: '/images/seed/study-desk.webp',
    },
  ],
  products: [
    {
      id: 'pr1',
      name: 'Aurelia Fluted Media Wall Unit',
      slug: 'aurelia-fluted-media-wall-unit',
      description: 'Architectural floor-to-ceiling media wall unit with concealed push-latch cabinetry and warm LED accent channels.',
      price: 185000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Living Room',
      imageUrl: '/images/seed/wall-unit.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      id: 'pr2',
      name: 'Noir Atelier Executive Desk',
      slug: 'noir-atelier-executive-desk',
      description: 'Statement executive desk in dark walnut veneer with integrated brass grommets and soft-close pedestal storage.',
      price: 95000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Executive Office',
      imageUrl: '/images/seed/office-desk.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      id: 'pr3',
      name: 'Sovereign Custom Wardrobe System',
      slug: 'sovereign-custom-wardrobe-system',
      description: 'Full-height modular wardrobe featuring matte-finished doors, interior LED rails, and bespoke drawer dividers.',
      price: null,
      currency: 'KES',
      priceOnRequest: true,
      category: 'Bedroom',
      imageUrl: '/images/seed/wardrobe.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      id: 'pr4',
      name: 'Monolith Bespoke Kitchen Cabinetry',
      slug: 'monolith-bespoke-kitchen-cabinetry',
      description: 'Precision-engineered contemporary kitchen cabinetry with German soft-close hardware.',
      price: null,
      currency: 'KES',
      priceOnRequest: true,
      category: 'Kitchen',
      imageUrl: '/images/seed/kitchen-cabinets.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      id: 'pr5',
      name: 'Meridian Executive Storage Cabinet',
      slug: 'meridian-executive-storage-cabinet',
      description: 'High-capacity commercial office credenza and shelving unit with lockable compartments.',
      price: 78000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Executive Office',
      imageUrl: '/images/seed/office-cabinet.jpg',
      inStock: true,
      isFeatured: false,
    },
    {
      id: 'pr6',
      name: 'Vault Architectural Filing Cabinet',
      slug: 'vault-architectural-filing-cabinet',
      description: 'Refined multi-drawer filing cabinet engineered for executive suites and architectural studios.',
      price: 42000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Executive Office',
      imageUrl: '/images/seed/filling-cabinets.jpeg',
      inStock: true,
      isFeatured: false,
    },
    {
      id: 'pr7',
      name: 'Verona Minimalist Study Desk',
      slug: 'verona-minimalist-study-desk',
      description: 'Clean-lined study workstation with integrated hutch shelving and durable matte laminate finish.',
      price: 54000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Study & Home Office',
      imageUrl: '/images/seed/study-desk.webp',
      inStock: true,
      isFeatured: false,
    },
    {
      id: 'pr8',
      name: 'Atelier Compact Working Desk',
      slug: 'atelier-compact-working-desk',
      description: 'Versatile studio working desk with minimalist steel-and-timber silhouette.',
      price: 38500,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Study & Home Office',
      imageUrl: '/images/seed/working-desk.jpg',
      inStock: true,
      isFeatured: false,
    },
    {
      id: 'pr9',
      name: 'Entryway Gallery Shoe Console',
      slug: 'entryway-gallery-shoe-console',
      description: 'Slim-profile luxury foyer shoe cabinet with ventilated shelving and marble-look display top.',
      price: 32000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Entryway',
      imageUrl: '/images/seed/shoe-rack-1.jpeg',
      inStock: true,
      isFeatured: false,
    },
    {
      id: 'pr10',
      name: 'Bespoke Hallway Shoe & Bench Rack',
      slug: 'bespoke-hallway-shoe-bench-rack',
      description: 'Dual-tier entryway shoe organizer with cushioned seating ledge and concealed side storage.',
      price: 36000,
      currency: 'KES',
      priceOnRequest: false,
      category: 'Entryway',
      imageUrl: '/images/seed/shoe-rack-2.jpg',
      inStock: true,
      isFeatured: false,
    },
  ],
};

export async function getPublicStudioData(): Promise<PublicStudioData> {
  try {
    const [settings, slides, portfolio, products] = await Promise.all([
      prisma.studioSettings.findUnique({ where: { id: 'default' } }),
      prisma.heroSlide.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      prisma.portfolioProject.findMany({
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.product.findMany({
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      }),
    ]);

    return {
      settings: settings
        ? {
            studioName: settings.studioName,
            slogan: settings.slogan,
            aboutTitle: settings.aboutTitle,
            aboutStory: settings.aboutStory,
            aboutImageUrl: settings.aboutImageUrl,
            contactEmail: settings.contactEmail,
            contactPhone: settings.contactPhone,
            whatsappNumber: settings.whatsappNumber,
            address: settings.address,
            currency: settings.currency,
            logoUrl: settings.logoUrl,
            themePreset: settings.themePreset || 'luxury-gold',
            instagramUrl: settings.instagramUrl,
            pinterestUrl: settings.pinterestUrl,
            linkedinUrl: settings.linkedinUrl,
            tiktokUrl: settings.tiktokUrl || '',
            facebookUrl: settings.facebookUrl || '',
          }
        : FALLBACK_DATA.settings,
      slides: slides.length > 0 ? slides : FALLBACK_DATA.slides,
      portfolio: portfolio.length > 0 ? portfolio : FALLBACK_DATA.portfolio,
      products:
        products.length > 0
          ? products.map((p) => ({
              ...p,
              price: p.price !== null ? Number(p.price) : null,
            }))
          : FALLBACK_DATA.products,
    };
  } catch {
    return FALLBACK_DATA;
  }
}
