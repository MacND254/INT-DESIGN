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
    title: `Privacy Policy | ${settings.studioName}`,
    description: `Privacy Policy for ${settings.studioName} in compliance with the Kenya Data Protection Act, 2019 and TikTok, Instagram, and Facebook platform policies.`,
  };
}

export default async function PrivacyPolicyPage() {
  const { settings } = await getPublicStudioData();
  const effectiveDate = 'December 30, 2026';

  return (
    <div className="min-h-screen flex flex-col bg-white text-luxury-black">
      <Navbar studioName={settings.studioName} logoUrl={settings.logoUrl} />

      <main className="flex-1">
        <section className="bg-luxury-black text-white py-16 sm:py-20 border-b border-luxury-gold/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="text-xs uppercase tracking-[0.28em] text-luxury-gold font-semibold">
              Data Protection &amp; Privacy
            </span>
            <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold tracking-wide">
              Privacy Policy
            </h1>
            <p className="mt-4 text-sm text-neutral-300 leading-relaxed max-w-2xl">
              How {settings.studioName} collects, uses, stores, and protects personal data in
              compliance with the <strong>Kenya Data Protection Act, 2019</strong>, the Data
              Protection (General) Regulations, 2021, and TikTok, Instagram, and Facebook (Meta)
              platform data rules.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-luxury-gold/90">
              <span>Effective Date: {effectiveDate}</span>
              <span>•</span>
              <span>Controller: {settings.studioName}</span>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-luxury-cream">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-10 space-y-8 text-sm text-neutral-700 leading-relaxed">
              <div className="p-4 rounded-xl bg-luxury-cream/70 border border-luxury-gold/30 text-xs text-neutral-700">
                <strong>Your Privacy Commitment:</strong> We do not sell, rent, or trade your personal
                information to third parties. Read this Policy alongside our{' '}
                <Link href="/terms" className="text-luxury-gold-dark font-semibold underline">
                  Terms of Service
                </Link>
                .
              </div>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  1. Data Controller &amp; Contact Information
                </h2>
                <p>
                  For the purposes of the <strong>Kenya Data Protection Act, 2019 (DPA)</strong>, the
                  Data Controller responsible for your personal data is{' '}
                  <strong>{settings.studioName}</strong>, {settings.address}. Privacy inquiries and
                  Data Subject requests may be sent to{' '}
                  <a href={`mailto:${settings.contactEmail}`} className="text-luxury-gold-dark underline">
                    {settings.contactEmail}
                  </a>{' '}
                  or {settings.contactPhone}.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  2. Personal Data We Collect
                </h2>
                <p>We collect only data that is adequate, relevant, and limited to what is necessary:</p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Inquiry &amp; Client Contact Data:</strong> Name, email address, phone /
                    WhatsApp number, physical delivery or site address, and project message submitted via
                    our contact form, email, or WhatsApp ordering links.
                  </li>
                  <li>
                    <strong>Quotation &amp; Invoice Records:</strong> Billing name, email, phone, address,
                    line-item specifications, tax/KRA details where applicable, and payment status.
                  </li>
                  <li>
                    <strong>Technical &amp; Security Data:</strong> IP address and request timestamps
                    processed transiently for rate-limiting, brute-force protection, and service
                    integrity, plus essential HTTP-only authentication cookies for Studio Admin sessions
                    (and local browser storage for PWA installation state).
                  </li>
                  <li>
                    <strong>Social Media Interaction Data:</strong> When you engage with our automated
                    product posts or advertisements on <strong>TikTok</strong>,{' '}
                    <strong>Instagram</strong>, or <strong>Facebook</strong> (such as comments, direct
                    messages, or profile handles), we receive only the information you choose to share
                    with us or that is visible under your privacy settings on those platforms.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  3. Lawful Basis &amp; Purpose of Processing (Section 30, DPA 2019)
                </h2>
                <p>We process your personal data strictly on lawful bases recognized under the DPA 2019:</p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Contractual Necessity / Pre-Contractual Steps:</strong> Responding to your
                    inquiries, preparing quotations and invoices, fabricating bespoke millwork, and
                    coordinating delivery and installation.
                  </li>
                  <li>
                    <strong>Consent:</strong> Where you opt in to receive studio updates or initiate a
                    WhatsApp or social media DM conversation with us. You may withdraw consent at any
                    time.
                  </li>
                  <li>
                    <strong>Legal Obligation:</strong> Retaining tax invoices, accounting records, and
                    statutory compliance records required under Kenyan tax and commercial laws.
                  </li>
                  <li>
                    <strong>Legitimate Interests:</strong> Securing our web application against
                    unauthorized access (rate limiting, session enforcement, 2FA) and promoting our
                    catalogue responsibly.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  4. Social Media Integrations (TikTok, Instagram &amp; Facebook)
                </h2>
                <p>
                  Our Studio uses official APIs (Meta Graph API for Facebook/Instagram and TikTok Content
                  Posting API) solely to publish Studio-owned product listings and promotional adverts
                  from our catalogue to our own linked business accounts:
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>No Unsolicited Scraping:</strong> We do not scrape, harvest, or sell
                    follower lists, private profiles, or third-party user data from TikTok, Instagram, or
                    Facebook.
                  </li>
                  <li>
                    <strong>Credential Security:</strong> Social media business access tokens are stored
                    encrypted at rest using authenticated encryption and are never exposed in public web
                    responses.
                  </li>
                  <li>
                    <strong>Independent Platform Policies:</strong> When you interact with our posts on
                    TikTok, Instagram, or Facebook, those platforms independently collect and process your
                    data under their own Privacy Policies. We encourage you to review TikTok&apos;s
                    Privacy Policy and Meta&apos;s Privacy Policy to manage your ad and privacy
                    preferences.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  5. Data Sharing, Processors &amp; Cross-Border Transfers (Section 48, DPA 2019)
                </h2>
                <p>
                  To operate a modern cloud web application, we rely on trusted infrastructure providers
                  (such as Vercel for hosting/blob storage, Neon PostgreSQL for encrypted database
                  storage, and configured SMTP email gateways). Where personal data is processed on
                  servers outside Kenya, we ensure appropriate safeguards consistent with Section 48 of
                  the Kenya Data Protection Act, 2019 (including TLS encryption in transit, access
                  controls, and contractual data protection commitments).
                </p>
                <p>
                  We may disclose data only where required by Kenyan law, court order, or lawful
                  regulatory request.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  6. Data Retention &amp; Security Measures
                </h2>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Retention:</strong> General inquiries are retained for up to 24 months unless
                    converted into an active client project. Quotations, invoices, and warranty records are
                    retained for up to 7 years to satisfy Kenyan statutory tax and warranty obligations.
                  </li>
                  <li>
                    <strong>Security Safeguards:</strong> We enforce HTTPS/TLS encryption, bcrypt password
                    hashing, HTTP-only signed session cookies, single active admin session limits,
                    inactivity timeouts, rate limiting, optional TOTP Two-Factor Authentication (2FA), and
                    AES encryption for stored gateway/social credentials.
                  </li>
                  <li>
                    <strong>Breach Notification (Section 43, DPA 2019):</strong> In the unlikely event
                    of a personal data breach likely to result in real risk of harm, we will notify the
                    Office of the Data Protection Commissioner (ODPC) within 72 hours of becoming aware
                    and notify affected individuals promptly as required by Kenyan law.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  7. Your Rights Under the Kenya Data Protection Act, 2019 (Section 26)
                </h2>
                <p>As a Data Subject in Kenya, you have the right to:</p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>Be informed of the use to which your personal data is put;</li>
                  <li>Access your personal data held by {settings.studioName};</li>
                  <li>Request correction or deletion of false, misleading, or outdated personal data;</li>
                  <li>Object to the processing of all or part of your personal data, including direct marketing;</li>
                  <li>Request restriction of processing or data portability in a structured format; and</li>
                  <li>
                    Lodge a complaint with the{' '}
                    <strong>Office of the Data Protection Commissioner (ODPC)</strong> of Kenya if you
                    believe your data protection rights have been infringed.
                  </li>
                </ul>
                <p>
                  To exercise any of these rights (including requesting permanent deletion of your inquiry
                  or social interaction data for Meta/Facebook/Instagram/TikTok compliance), email{' '}
                  <a href={`mailto:${settings.contactEmail}`} className="text-luxury-gold-dark underline">
                    {settings.contactEmail}
                  </a>{' '}
                  with the subject line <em>&ldquo;Data Subject / Deletion Request&rdquo;</em> and your
                  identifying contact details (name, email, phone, or social handle). We will verify
                  your identity and complete or respond to your request within 14 to 30 days as
                  prescribed under the Data Protection (General) Regulations, 2021. You may also
                  contact the <strong>Office of the Data Protection Commissioner (ODPC)</strong>,
                  Britam Tower, Hospital Road, Upper Hill, Nairobi, or via{' '}
                  <span className="font-mono text-xs">odpc.go.ke</span>.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  8. Cookies, Consent Management &amp; Automated Decision-Making
                </h2>
                <p>
                  We give you granular control over optional cookies and data collection through our
                  Cookie &amp; Data Consent banner and the <strong>Cookie Preferences</strong> link in
                  the website footer:
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>
                    <strong>Strictly Necessary Cookies (Always Active):</strong> Essential HTTP-only
                    authentication cookies for Studio Admin sessions, security rate-limiting integrity,
                    and storing your cookie consent preference (`aurelia_cookie_consent`).
                  </li>
                  <li>
                    <strong>Functional &amp; Preferences (Opt-In):</strong> Remembers your preferred
                    catalogue filters and convenience settings.
                  </li>
                  <li>
                    <strong>Analytics &amp; Performance (Opt-In):</strong> Measures catalogue and room
                    engagement only when you grant consent.
                  </li>
                  <li>
                    <strong>Social Media &amp; Marketing (Opt-In):</strong> Tracks referral attribution
                    from TikTok, Instagram, and Facebook product adverts only when you grant consent.
                  </li>
                </ul>
                <p>
                  <strong>Automated Decision-Making (Section 35, DPA 2019):</strong> {settings.studioName}{' '}
                  does not subject users to decisions based solely on automated processing or profiling
                  that produce legal or similarly significant effects. All quotations, design
                  consultations, and orders are reviewed by our human studio team.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  9. Children&apos;s Privacy
                </h2>
                <p>
                  Our services and web application are not directed to individuals under 18 years of age,
                  and we do not knowingly collect personal data from children without verified
                  parental or guardian consent in accordance with Section 33 of the DPA 2019.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-luxury-black">
                  10. Updates to This Policy
                </h2>
                <p>
                  We may update this Privacy Policy to reflect changes in Kenyan law, ODPC guidance, or
                  platform requirements (TikTok, Instagram, Facebook). Any updates take effect when
                  posted on this page with a revised Effective Date.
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
