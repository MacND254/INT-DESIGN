import React from 'react';
import type { Metadata } from 'next';
import { getPublicStudioData } from '@/lib/public-data';
import { Navbar } from '@/components/public/Navbar';
import { HeroCarousel } from '@/components/public/HeroCarousel';
import { ServicesSection } from '@/components/public/ServicesSection';
import { AboutSection } from '@/components/public/AboutSection';
import { PortfolioSection } from '@/components/public/PortfolioSection';
import { CatalogueSection } from '@/components/public/CatalogueSection';
import { ContactSection } from '@/components/public/ContactSection';
import { Footer } from '@/components/public/Footer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicStudioData();
  return {
    title: `${settings.studioName} | Luxury Modern Interior Design Studio`,
    description: settings.slogan,
    openGraph: {
      title: `${settings.studioName} | Luxury Modern Interior Design Studio`,
      description: settings.aboutStory.slice(0, 155),
      type: 'website',
    },
  };
}

export default async function HomePage() {
  const { settings, slides, portfolio, products } = await getPublicStudioData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar studioName={settings.studioName} logoUrl={settings.logoUrl} />
      <main className="flex-1">
        <HeroCarousel
          slides={slides}
          brandName={settings.studioName}
          slogan={settings.slogan}
        />
        <ServicesSection />
        <AboutSection
          title={settings.aboutTitle}
          story={settings.aboutStory}
          imageUrl={settings.aboutImageUrl}
        />
        <PortfolioSection projects={portfolio} />
        <CatalogueSection
          products={products}
          whatsappNumber={settings.whatsappNumber}
        />
        <ContactSection />
      </main>
      <Footer
        studioName={settings.studioName}
        slogan={settings.slogan}
        address={settings.address}
        contactPhone={settings.contactPhone}
        contactEmail={settings.contactEmail}
        instagramUrl={settings.instagramUrl}
        pinterestUrl={settings.pinterestUrl}
        linkedinUrl={settings.linkedinUrl}
        tiktokUrl={settings.tiktokUrl}
        facebookUrl={settings.facebookUrl}
      />
    </div>
  );
}
