import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Instagram, ExternalLink, Compass, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { buildMailtoUrl, buildWhatsAppUrl } from '../lib/api';
import { BrandLogo } from './Navbar';

export function Footer() {
  const { settings } = useSite();
  const waNum = settings?.whatsapp_number || '94764029705';
  const waDisplay = settings?.whatsapp_display || '+94 76 402 9705';
  const email = settings?.email || 'Info3ceylontours@gmail.com';
  const instagramUrl = settings?.instagram_url || 'https://www.instagram.com/3ceylontours/';
  const tripadvisorUrl =
    settings?.tripadvisor_url ||
    'https://www.tripadvisor.com/Attraction_Review-g297896-d34309567-Reviews-3_Ceylon_Tours-Galle_Galle_District_Southern_Province.html';
  const location = settings?.location || 'Galle, Sri Lanka';

  return (
    <footer className="relative overflow-hidden border-t border-gold/25 bg-navy-950 text-white">
      {/* Subtle authentic photographic backdrop */}
      <img
        src="/images/destinations/galle-fort.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.12] mix-blend-luminosity"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy/95 via-navy-950/92 to-[#000512]" />

      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <BrandLogo />
            <p className="mt-5 text-sm leading-relaxed text-white/75">
              {settings?.footer_description ||
                'Private, tailor-made Sri Lankan journeys crafted with care in Galle, Sri Lanka. Discover heritage, misty highlands, wildlife, and serene tropical coastlines.'}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="3 Ceylon Tours on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-gold hover:bg-gold hover:text-navy"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={tripadvisorUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="3 Ceylon Tours on TripAdvisor"
                className="flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 text-xs font-semibold text-white transition hover:border-gold hover:bg-gold hover:text-navy"
              >
                <span>TripAdvisor</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.26em] text-gold-light">
              Explore Sri Lanka
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-white/75">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About 3 Ceylon Tours' },
                { to: '/destinations', label: 'Destinations' },
                { to: '/tours', label: 'Curated Tours' },
                { to: '/tailor-made', label: 'Create Your Dream Tour' },
                { to: '/gallery', label: 'Photography Gallery' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition hover:text-gold-light hover:pl-1">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Regions */}
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.26em] text-gold-light">
              Signature Regions
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-white/75">
              {[
                'Cultural & Historical',
                'Hill Country',
                'Beach Destinations',
                'Wildlife & Nature',
              ].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/destinations?category=${encodeURIComponent(cat)}`}
                    className="transition hover:text-gold-light hover:pl-1"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/book" className="inline-flex items-center gap-1.5 font-medium text-gold-light transition hover:underline">
                  <Compass className="h-3.5 w-3.5" />
                  Request a Private Quote
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.26em] text-gold-light">
              Direct Contact
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{location}</span>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours! I would like to enquire about a Sri Lanka tour.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 transition hover:text-gold-light"
                >
                  <Phone className="h-4 w-4 shrink-0 text-gold" />
                  <span>{waDisplay} (WhatsApp)</span>
                </a>
              </li>
              <li>
                <a
                  href={buildMailtoUrl(email, 'Tour Enquiry – 3 Ceylon Tours')}
                  className="flex items-center gap-3 break-all transition hover:text-gold-light"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold" />
                  <span>{email}</span>
                </a>
              </li>
            </ul>
            <a
              href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours! Let us plan my dream Sri Lanka itinerary.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-gold-light transition hover:bg-gold hover:text-navy"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row">
          <p>{settings?.footer_copyright || '© 2026 3 Ceylon Tours. All rights reserved.'}</p>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="transition hover:text-gold-light">
              Contact Us
            </Link>
            <Link to="/admin" className="inline-flex items-center gap-1 transition hover:text-gold-light">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
