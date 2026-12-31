import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Aurelia Interiors database...');

  const existingAdmins = await prisma.adminUser.count();
  if (existingAdmins === 0) {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@aureliainteriors.com').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword || adminPassword.length < 12) {
      throw new Error('Set ADMIN_PASSWORD to a unique password of at least 12 characters before seeding.');
    }
    const adminName = process.env.ADMIN_NAME || 'Studio Director';

    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        twoFactorEnabled: false,
      },
    });
  }

  await prisma.studioSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      studioName: 'AURELIA INTERIORS',
      slogan: 'Sculpted Spaces. Timeless Architectural Luxury.',
    },
  });

  await prisma.documentSequence.upsert({
    where: { id: 'QUOTE' },
    update: {},
    create: { id: 'QUOTE', nextNumber: 1001 },
  });

  await prisma.documentSequence.upsert({
    where: { id: 'INVOICE' },
    update: {},
    create: { id: 'INVOICE', nextNumber: 1001 },
  });

  const existingSlides = await prisma.heroSlide.count();
  if (existingSlides === 0) {
    await prisma.heroSlide.createMany({
      data: [
        {
          title: 'AURELIA INTERIORS',
          subtitle: 'Sculpted Spaces. Timeless Architectural Luxury.',
          imageUrl: '/images/seed/wall-unit.jpeg',
          displayOrder: 1,
          isActive: true,
        },
        {
          title: 'BESPOKE MILLWORK & CABINETRY',
          subtitle: 'Precision Joinery Crafted for Modern Residences & Executive Suites.',
          imageUrl: '/images/seed/kitchen-cabinets.jpeg',
          displayOrder: 2,
          isActive: true,
        },
        {
          title: 'EXECUTIVE WORKSPACES',
          subtitle: 'Architectural Desks & Storage Designed for Quiet Authority.',
          imageUrl: '/images/seed/office-desk.jpeg',
          displayOrder: 3,
          isActive: true,
        },
      ],
    });
  }

  const existingPortfolio = await prisma.portfolioProject.count();
  if (existingPortfolio === 0) {
    await prisma.portfolioProject.createMany({
      data: [
        {
          title: 'The Onyx Residence Living Wall',
          category: 'Residential',
          location: 'Karen, Nairobi',
          description: 'Custom floor-to-ceiling fluted timber wall unit with concealed warm LED coves and brushed brass inlays.',
          imageUrl: '/images/seed/wall-unit.jpeg',
          displayOrder: 1,
          isFeatured: true,
        },
        {
          title: 'Kileleshwa Minimalist Culinary Suite',
          category: 'Residential',
          location: 'Kileleshwa, Nairobi',
          description: 'Handleless matte-lacquer kitchen cabinetry paired with monolithic quartz surfacing and integrated pantry storage.',
          imageUrl: '/images/seed/kitchen-cabinets.jpeg',
          displayOrder: 2,
          isFeatured: true,
        },
        {
          title: 'Riverside Master Dressing Room',
          category: 'Residential',
          location: 'Riverside, Nairobi',
          description: 'Walk-in wardrobe ensemble with smoked-glass vitrines, velvet-lined accessory drawers, and sensor lighting.',
          imageUrl: '/images/seed/wardrobe.jpeg',
          displayOrder: 3,
          isFeatured: true,
        },
        {
          title: 'Westlands Executive Boardroom Suite',
          category: 'Commercial',
          location: 'Westlands, Nairobi',
          description: 'Bespoke executive desk and architectural credenza finished in smoked oak veneer with concealed cable management.',
          imageUrl: '/images/seed/office-desk.jpeg',
          displayOrder: 4,
          isFeatured: true,
        },
        {
          title: 'Kilimani Private Law Chambers',
          category: 'Commercial',
          location: 'Kilimani, Nairobi',
          description: 'Floor-to-ceiling acoustic archiving cabinetry and tailored partner workstations.',
          imageUrl: '/images/seed/office-cabinet.jpg',
          displayOrder: 5,
          isFeatured: false,
        },
        {
          title: 'Lavington Private Study & Atelier',
          category: 'Residential',
          location: 'Lavington, Nairobi',
          description: 'Ergonomic study desk and floating shelving tailored for focused residential work.',
          imageUrl: '/images/seed/study-desk.webp',
          displayOrder: 6,
          isFeatured: false,
        },
      ],
    });
  }

  const seedProducts = [
    {
      name: 'Aurelia Fluted Media Wall Unit',
      slug: 'aurelia-fluted-media-wall-unit',
      description: 'Architectural floor-to-ceiling media wall unit with concealed push-latch cabinetry and warm LED accent channels.',
      price: 185000,
      priceOnRequest: false,
      category: 'Living Room',
      imageUrl: '/images/seed/wall-unit.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      name: 'Noir Atelier Executive Desk',
      slug: 'noir-atelier-executive-desk',
      description: 'Statement executive desk in dark walnut veneer with integrated brass grommets and soft-close pedestal storage.',
      price: 95000,
      priceOnRequest: false,
      category: 'Executive Office',
      imageUrl: '/images/seed/office-desk.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      name: 'Sovereign Custom Wardrobe System',
      slug: 'sovereign-custom-wardrobe-system',
      description: 'Full-height modular wardrobe featuring matte-finished doors, interior LED rails, and bespoke drawer dividers.',
      price: null,
      priceOnRequest: true,
      category: 'Bedroom',
      imageUrl: '/images/seed/wardrobe.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      name: 'Monolith Bespoke Kitchen Cabinetry',
      slug: 'monolith-bespoke-kitchen-cabinetry',
      description: 'Precision-engineered contemporary kitchen cabinetry with German soft-close hardware and moisture-resistant carcasses.',
      price: null,
      priceOnRequest: true,
      category: 'Kitchen',
      imageUrl: '/images/seed/kitchen-cabinets.jpeg',
      inStock: true,
      isFeatured: true,
    },
    {
      name: 'Meridian Executive Storage Cabinet',
      slug: 'meridian-executive-storage-cabinet',
      description: 'High-capacity commercial office credenza and shelving unit with lockable compartments and satin hardware.',
      price: 78000,
      priceOnRequest: false,
      category: 'Executive Office',
      imageUrl: '/images/seed/office-cabinet.jpg',
      inStock: true,
      isFeatured: false,
    },
    {
      name: 'Vault Architectural Filing Cabinet',
      slug: 'vault-architectural-filing-cabinet',
      description: 'Refined multi-drawer filing cabinet engineered for executive suites and architectural studios.',
      price: 42000,
      priceOnRequest: false,
      category: 'Executive Office',
      imageUrl: '/images/seed/filling-cabinets.jpeg',
      inStock: true,
      isFeatured: false,
    },
    {
      name: 'Verona Minimalist Study Desk',
      slug: 'verona-minimalist-study-desk',
      description: 'Clean-lined study workstation with integrated hutch shelving and durable matte laminate finish.',
      price: 54000,
      priceOnRequest: false,
      category: 'Study & Home Office',
      imageUrl: '/images/seed/study-desk.webp',
      inStock: true,
      isFeatured: false,
    },
    {
      name: 'Atelier Compact Working Desk',
      slug: 'atelier-compact-working-desk',
      description: 'Versatile studio working desk with minimalist steel-and-timber silhouette for modern apartments.',
      price: 38500,
      priceOnRequest: false,
      category: 'Study & Home Office',
      imageUrl: '/images/seed/working-desk.jpg',
      inStock: true,
      isFeatured: false,
    },
    {
      name: 'Entryway Gallery Shoe Console',
      slug: 'entryway-gallery-shoe-console',
      description: 'Slim-profile luxury foyer shoe cabinet with ventilated shelving and marble-look display top.',
      price: 32000,
      priceOnRequest: false,
      category: 'Entryway',
      imageUrl: '/images/seed/shoe-rack-1.jpeg',
      inStock: true,
      isFeatured: false,
    },
    {
      name: 'Bespoke Hallway Shoe & Bench Rack',
      slug: 'bespoke-hallway-shoe-bench-rack',
      description: 'Dual-tier entryway shoe organizer with cushioned seating ledge and concealed side storage.',
      price: 36000,
      priceOnRequest: false,
      category: 'Entryway',
      imageUrl: '/images/seed/shoe-rack-2.jpg',
      inStock: true,
      isFeatured: false,
    },
  ];

  for (const item of seedProducts) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
