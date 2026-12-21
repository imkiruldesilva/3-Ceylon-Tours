import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Compass, Phone, Snowflake } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDreamTour } from '../context/DreamTourContext';
import { buildWhatsAppUrl } from '../lib/api';

const NAV_ITEMS = [
  { to: '/', label: 'HOME', end: true },
  { to: '/about', label: 'ABOUT US' },
  { to: '/destinations', label: 'DESTINATIONS' },
  { to: '/tours', label: 'TOURS' },
  { to: '/tailor-made', label: 'TAILOR-MADE TOURS', badge: true },
  { to: '/gallery', label: 'GALLERY' },
  { to: '/contact', label: 'CONTACT' },
];

export function BrandLogo({ compact = false }) {
  return (
    <Link to="/" className="group flex items-center gap-3 focus:outline-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/70 bg-gradient-to-br from-navy-600 to-navy-900 shadow-gold transition-transform duration-300 group-hover:scale-105">
        <span className="font-display text-base font-bold tracking-tight text-gold-light">3C</span>
        <span className="absolute -inset-0.5 rounded-full border border-gold/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-lg font-bold tracking-[0.14em] text-white uppercase">
            3 Ceylon Tours
          </div>
          <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.28em] text-gold-light/90">
            Galle · Sri Lanka
          </div>
        </div>
      )}
    </Link>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useSite();
  const { selectedIds } = useDreamTour();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const christmas = Boolean(settings?.seasonal?.christmas_theme);
  const bannerOn = Boolean(settings?.seasonal?.seasonal_banner_enabled && settings?.seasonal?.seasonal_banner_text);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const solidBg = scrolled || !isHome || mobileOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50 transition-all duration-500">
      {christmas && <div className="christmas-ribbon w-full" />}
      {bannerOn && (
        <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-navy-900 via-[#122e6b] to-navy-900 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-gold-light border-b border-gold/25">
          <Snowflake className="h-3.5 w-3.5 shrink-0 text-gold-light" />
          <span>{settings.seasonal.seasonal_banner_text}</span>
          <Snowflake className="h-3.5 w-3.5 shrink-0 text-gold-light" />
        </div>
      )}

      <nav
        className={`w-full transition-all duration-500 ${
          solidBg ? 'glass-nav py-3 shadow-luxury' : 'glass-nav-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          {/* Desktop nav */}
          <div className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative px-3 py-2 text-[11px] font-semibold tracking-[0.14em] transition-colors whitespace-nowrap ${
                    isActive ? 'text-gold-light' : 'text-white/90 hover:text-gold-light'
                  }`
                }
              >
                {({ isActive }) => (
                  <span className="inline-flex items-center gap-1.5">
                    {item.label}
                    {item.badge && selectedIds.length > 0 && (
                      <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy">
                        {selectedIds.length}
                      </span>
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                  </span>
                )}
              </NavLink>
            ))}

            <Link
              to="/book"
              className="ml-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#DFC281] via-[#C8A45E] to-[#B08940] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-navy shadow-gold transition-all duration-300 hover:scale-105 hover:shadow-xl whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" />
              BOOK NOW
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-2 xl:hidden">
            <Link
              to="/book"
              className="hidden rounded-full bg-gold px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-navy sm:inline-flex"
            >
              Book Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:border-gold hover:text-gold-light"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
            className="glass-nav border-t border-white/10 px-6 pb-7 pt-4 shadow-luxury xl:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold tracking-wider transition ${
                      isActive
                        ? 'bg-gold/15 text-gold-light border border-gold/30'
                        : 'text-white/90 hover:bg-white/10'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.badge && selectedIds.length > 0 && (
                    <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-navy">
                      {selectedIds.length} selected
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link to="/book" className="btn-luxury-gold w-full">
                <Compass className="h-4 w-4" />
                BOOK NOW
              </Link>
              <a
                href={buildWhatsAppUrl(settings?.whatsapp_number, 'Hello 3 Ceylon Tours! I would like to plan a trip to Sri Lanka.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury-outline w-full"
              >
                <Phone className="h-4 w-4" />
                WhatsApp Us
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
