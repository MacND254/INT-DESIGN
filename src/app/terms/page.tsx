import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicStudioData } from '@/lib/public-data';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicStudioData();
  return {
    title: `Terms of Service | ${settings.studioName}`,
    description: `Terms of Service governing the ${settings.studioName} web application, bespoke interior design services, and social media interactions under the Laws of Kenya.`,
  };
}

export default async function TermsOfServicePage() {
  const { settings } = await getPublicStudioData();
  const effectiveDate = 'December 30, 2026';

  return (
    <div className="min-h-screen flex flex-col bg-white text-luxury-black">
      <Navbar studioName={settings.studioName} logoUrl={settings.logoUrl} />

      <main className="flex-1">
        <section className="bg-luxury-black text-white py-16 sm:py-20 border-b border-luxury-gold/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold font-semibold">
              Legal &amp; Compliance
            </span>
            <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold tracking-wide">
              Terms of Service
            </h1>
            <p className="mt-4 text-sm text-neutral-300 leading-relaxed max-w-2xl">
              Governing your use of the {settings.studioName} web application, Progressive Web App (PWA),
              quotations, bespoke interior design &amp; millwork commissions, and official social media
              publications on TikTok, Instagram, and Facebook.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-luxury-gold/90">
              <span>Effective Date: {effectiveDate}</span>
              <span>•</span>
              <span>Governing Law: Republic of Kenya</span>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-luxury-cream">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-10 space-y-8 text-sm text-neutral-700 leading-relaxed">
              <div className="p-4 rounded-xl bg-luxury-cream/70 border border-luxury-gold/30 text-xs text-neutral-700">
                <strong>Important Notice:</strong> By accessing or using this web application, installing
                our Progressive Web App (PWA), submitting an inquiry, requesting a quotation, or
                interacting with our official product posts and advertisements on TikTok, Instagram, or
                Facebook, you agree to be bound by these Terms of Service and our{' '}
                <Link href="/privacy" className="text-luxury-gold-dark font-semibold underline">
                  Privacy Policy
                </Link>
                .
              </div>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  1. Definitions &amp; Studio Identity
                </h2>
                <p>
                  &ldquo;Studio&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo; refers
                  to <strong>{settings.studioName}</strong>, located at {settings.address}, reachable via{' '}
                  <a href={`mailto:${settings.contactEmail}`} className="text-luxury-gold-dark underline">
                    {settings.contactEmail}
                  </a>{' '}
                  and {settings.contactPhone}. &ldquo;User&rdquo;, &ldquo;Client&rdquo;, or
                  &ldquo;you&rdquo; refers to any visitor, prospective client, customer, or social media
                  user who views, interacts with, or commissions services through our website, PWA,
                  WhatsApp ordering channel, or linked social media accounts.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  2. Eligibility &amp; Lawful Use (Kenya Computer Misuse &amp; Cybercrimes Act, 2018)
                </h2>
                <p>
                  You must be at least 18 years of age and possess legal capacity to enter into binding
                  contracts under the Laws of Kenya. You agree not to:
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    Attempt unauthorized access to the Studio Admin portal, APIs, authentication tokens,
                    or database systems, or bypass rate limiting and Two-Factor Authentication (2FA)
                    controls, which constitute offences under the{' '}
                    <strong>Computer Misuse and Cybercrimes Act, 2018</strong>.
                  </li>
                  <li>
                    Scrape, harvest, reverse-engineer, or copy catalogue photographs, bespoke designs, or
                    client data without prior written authorization.
                  </li>
                  <li>
                    Submit false inquiries, impersonate any person or entity, or transmit malicious
                    payloads, spam, or defamatory content.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  3. Catalogue Listings, Quotations &amp; Consumer Protection (Consumer Protection Act, 2012)
                </h2>
                <p>
                  In accordance with the <strong>Consumer Protection Act, 2012</strong> and the{' '}
                  <strong>Sale of Goods Act (Cap 31)</strong> of Kenya:
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Informational Catalogue:</strong> Product descriptions, dimensions, finishes,
                    and indicative prices displayed on the web app or in social media posts are for
                    presentation purposes. Natural variations in timber grain, stone veining, fabric
                    dye-lots, and lighting may occur.
                  </li>
                  <li>
                    <strong>Formal Quotations &amp; Invoices:</strong> A binding order is formed only when
                    we issue an official written Quotation or Tax Invoice (including via PDF) and receive
                    the agreed commitment deposit. Quotations remain valid for the period stated on the
                    document.
                  </li>
                  <li>
                    <strong>Payment Terms &amp; Anti-Fraud Protection:</strong> Unless otherwise agreed in
                    writing, bespoke commissions require a 50% commitment deposit upon order confirmation
                    and 50% balance prior to delivery and installation. All applicable taxes (including
                    Value Added Tax under the <strong>Value Added Tax Act, 2013</strong> where
                    applicable) are itemized on official Quotations and Tax Invoices. For your
                    protection, payments must only be made to the verified Studio accounts listed on your
                    official Studio Invoice. We will never request payments through unverified personal
                    social media accounts or unsolicited direct messages.
                  </li>
                  <li>
                    <strong>Site Readiness &amp; Installation Access:</strong> Where installation is
                    included, the Client must ensure safe, unobstructed site access, power availability,
                    and disclosure of concealed plumbing, electrical conduits, or structural defects
                    prior to drilling or mounting. The Client or authorized representative shall inspect
                    and sign off on completed installation at handover.
                  </li>
                  <li>
                    <strong>Cancellations &amp; Refunds:</strong> In-stock standard items may be
                    cancelled prior to dispatch. Bespoke, custom-measured, or made-to-order millwork and
                    furnishings cannot be cancelled once fabrication has commenced, except where defective
                    or non-conforming under Kenyan consumer law.
                  </li>
                  <li>
                    <strong>Craftsmanship Warranty:</strong> Bespoke millwork carries a 24-month
                    craftsmanship warranty covering structural joinery defects under normal indoor
                    residential or commercial use. Damage caused by moisture exposure, misuse,
                    unauthorized modification, or force majeure is excluded.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  4. Social Media Publications, Adverts &amp; Platform Guidelines (TikTok, Instagram &amp; Facebook)
                </h2>
                <p>
                  When a product is listed in our catalogue, our web application may automatically publish
                  promotional product posts or advertisements to our linked official business accounts on{' '}
                  <strong>TikTok</strong>, <strong>Instagram</strong>, and <strong>Facebook</strong>. By
                  interacting with our content on these platforms, you acknowledge and agree that:
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Dual Governance:</strong> Your interactions (comments, likes, shares, tags,
                    direct messages, and shop/advert clicks) are governed by these Terms as well as the
                    applicable platform&apos;s own Terms of Service, Community Guidelines, and Commercial /
                    Branded Content Policies (including TikTok Terms of Service &amp; Community Guidelines,
                    Meta Terms of Service, Instagram Community Guidelines, and Meta Advertising Standards).
                  </li>
                  <li>
                    <strong>Commercial Transparency:</strong> Product posts published by {settings.studioName}{' '}
                    constitute commercial product showcases/adverts for our interior design and
                    furnishing services. Where required by platform rules or Kenyan law, promotional posts
                    are clearly presented as Studio offerings.
                  </li>
                  <li>
                    <strong>No Platform Endorsement:</strong> Our web application and promotions are not
                    sponsored, endorsed, or administered by TikTok Pte. Ltd. or Meta Platforms, Inc.
                    (Facebook / Instagram). Neither TikTok nor Meta is liable for any order, quotation, or
                    transaction between you and {settings.studioName}.
                  </li>
                  <li>
                    <strong>Conduct on Social Posts:</strong> You must not post unlawful, abusive,
                    harassing, infringing, or misleading comments, or attempt to scam other users in
                    comment sections. We reserve the right to hide, delete, or report violating comments
                    and block offending accounts in accordance with platform moderation tools and the{' '}
                    <strong>Computer Misuse and Cybercrimes Act, 2018</strong>.
                  </li>
                  <li>
                    <strong>User-Generated Content &amp; Tags:</strong> If you tag or mention our official
                    handles or submit installation photos for feedback, you retain ownership of your
                    content, and grant us a non-exclusive, revocable license to respond or, only with your
                    express consent, feature your testimonial or space.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  5. Intellectual Property Rights (Copyright Act, Cap 130)
                </h2>
                <p>
                  All architectural concepts, interior designs, bespoke furniture silhouettes, CAD/millwork
                  drawings, 3D renders, website copy, logos, and product photography published on this
                  web app or our social channels are the exclusive intellectual property of{' '}
                  {settings.studioName} or its licensors under the{' '}
                  <strong>Copyright Act (Cap 130)</strong> and <strong>Trademarks Act (Cap 506)</strong>{' '}
                  of Kenya. No part may be reproduced, resold, or used for competing commercial fabrication
                  without prior written consent.
                </p>
                <p>
                  If you believe any image or content published on our web app or social media infringes
                  your copyright, please notify us immediately at{' '}
                  <a href={`mailto:${settings.contactEmail}`} className="text-luxury-gold-dark underline">
                    {settings.contactEmail}
                  </a>{' '}
                  with proof of ownership and the specific URL so we can investigate and remove or credit
                  it promptly.
                </p>
                <p>
                  <strong>Client-Submitted Reference Materials:</strong> When you share room photos,
                  architectural floorplans, or inspiration images with us via the contact form, email,
                  WhatsApp, or social media DMs, you warrant that you own or have permission to share
                  those materials for design consultation and quotation purposes.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  6. Electronic Communications (Kenya Information &amp; Communications Act)
                </h2>
                <p>
                  Under the <strong>Kenya Information and Communications Act (Cap 411A)</strong>,
                  electronic inquiries, email quotations, PDF invoices, and WhatsApp order confirmations
                  sent by or to {settings.studioName} constitute valid electronic records. You consent to
                  receive transactional communications electronically regarding your active inquiries,
                  quotations, and orders.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  7. Limitation of Liability &amp; Force Majeure
                </h2>
                <p>
                  Nothing in these Terms limits liability for death or personal injury caused by
                  negligence, fraud, or any liability that cannot lawfully be excluded under Kenyan law.
                  Subject to the foregoing, {settings.studioName} shall not be liable for indirect,
                  incidental, or consequential losses arising from: (a) temporary unavailability of the web
                  app, PWA, or third-party platforms (TikTok, Instagram, Facebook, WhatsApp, or hosting
                  providers); (b) price or stock changes prior to written quotation acceptance; or (c)
                  force majeure events including supply chain disruptions, regulatory actions, or natural
                  events beyond our reasonable control.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  8. Indemnity
                </h2>
                <p>
                  You agree to indemnify and hold harmless {settings.studioName}, its directors,
                  artisans, and employees against claims, damages, or costs arising directly from your
                  breach of these Terms, misuse of our web app or social channels, or infringement of any
                  third-party intellectual property or statutory rights.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  9. Dispute Resolution &amp; Governing Law
                </h2>
                <p>
                  These Terms are governed by and construed in accordance with the{' '}
                  <strong>Laws of the Republic of Kenya</strong>. In the event of any dispute, the
                  parties shall first attempt amicable negotiation in good faith within 14 days of written
                  notice. If unresolved, either party may refer the dispute to mediation or arbitration in
                  Nairobi under the <strong>Arbitration Act (Cap 49)</strong>, without prejudice to a
                  consumer&apos;s statutory rights before Kenyan courts or competent tribunals.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  10. Severability, Waiver &amp; Entire Agreement
                </h2>
                <p>
                  If any provision of these Terms is held invalid or unenforceable by a Kenyan court of
                  competent jurisdiction, the remaining provisions shall continue in full force and
                  effect. Failure by {settings.studioName} to enforce any right shall not constitute a
                  waiver of that right. Clauses relating to intellectual property, payment obligations,
                  warranty limitations, indemnity, and governing law survive termination.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  11. Amendments &amp; Contact
                </h2>
                <p>
                  We may revise these Terms from time to time to reflect legal, operational, or social
                  platform policy updates. The updated effective date will be displayed at the top of this
                  page. For questions, legal notices, or customer support, contact{' '}
                  <a href={`mailto:${settings.contactEmail}`} className="text-luxury-gold-dark underline">
                    {settings.contactEmail}
                  </a>{' '}
                  or call {settings.contactPhone}.
                </p>
              </section>
            </div>
          </div>
        </section>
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
