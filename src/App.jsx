import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useSite } from './context/SiteContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { Preloader } from './components/Preloader';

import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { ToursPage } from './pages/ToursPage';
import { TourDetailPage } from './pages/TourDetailPage';
import { TailorMadePage } from './pages/TailorMadePage';
import { GalleryPage } from './pages/GalleryPage';
import { BookPage } from './pages/BookPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { buildWhatsAppUrl, buildMailtoUrl } from './lib/api';

function RouteSeoUpdater() {
  const { pathname } = useLocation();
  const { tours } = useSite();

  useEffect(() => {
    const staticMeta = {
      '/': {
        title: '3 Ceylon Tours | Luxury Private Sri Lanka Tours & Tailor-Made Journeys',
        desc: 'Discover Sri Lanka with 3 Ceylon Tours in Galle. Explore Sigiriya, Ella, Kandy, Yala, Mirissa & Galle Fort with custom 3D tour planning and private chauffeur-guided journeys.',
      },
      '/about': {
        title: 'About Us | 3 Ceylon Tours – Galle, Sri Lanka',
        desc: 'Meet 3 Ceylon Tours in Galle, Sri Lanka. Learn about our story, travel experiences, and commitment to international travellers.',
      },
      '/destinations': {
        title: 'Sri Lanka Destinations | 3 Ceylon Tours',
        desc: 'Explore cultural heritage, misty hill country, golden beaches, and wildlife parks across Sri Lanka with 3 Ceylon Tours.',
      },
      '/tours': {
        title: 'Curated Sri Lanka Tours & Itineraries | 3 Ceylon Tours',
        desc: 'Browse private day-by-day Sri Lankan tour itineraries covering heritage, tea trails, wildlife safaris, and southern beaches.',
      },
      '/tailor-made': {
        title: 'Create My Dream Trip in Sri Lanka | 3 Ceylon Tours',
        desc: 'Pick the Sri Lankan destinations you want to visit, arrange your route order, and submit your tailor-made dream trip for a custom quotation.',
      },
      '/gallery': {
        title: 'Sri Lanka Photo Gallery | 3 Ceylon Tours',
        desc: 'Authentic photography from beaches, wildlife safaris, mountains, heritage sites, tea estates, waterfalls, and Sri Lankan cuisine.',
      },
      '/book': {
        title: 'Book Your Sri Lanka Journey | 3 Ceylon Tours',
        desc: 'Send a private booking enquiry to 3 Ceylon Tours in Galle, Sri Lanka for tailor-made tours and curated itineraries.',
      },
      '/contact': {
        title: 'Contact Us | 3 Ceylon Tours – Galle, Sri Lanka',
        desc: 'Reach 3 Ceylon Tours in Galle, Sri Lanka on WhatsApp (+94 76 402 9705) or email Info3ceylontours@gmail.com.',
      },
    };

    let meta = staticMeta[pathname];
    if (!meta && pathname.startsWith('/tours/')) {
      const slug = pathname.replace('/tours/', '');
      const tour = tours.find((t) => t.slug === slug);
      meta = tour
        ? {
            title: `${tour.title} (${tour.duration_label}) | 3 Ceylon Tours`,
            desc: tour.description,
          }
        : staticMeta['/tours'];
    } else if (!meta && pathname.startsWith('/admin')) {
      meta = {
        title: 'Admin Dashboard | 3 Ceylon Tours',
        desc: 'Protected management portal for 3 Ceylon Tours.',
      };
    } else if (!meta) {
      meta = staticMeta['/'];
    }

    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag && meta.desc) descTag.setAttribute('content', meta.desc);
  }, [pathname, tours]);

  return null;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function MaintenanceScreen({ settings }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-center text-white">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 bg-navy-700 font-display text-2xl font-bold text-gold-light">
        3C
      </div>
      <h1 className="font-display text-4xl font-bold">We’ll Be Right Back</h1>
      <p className="mt-4 max-w-lg text-white/80">
        {settings?.maintenance_message ||
          'We are currently updating our travel experiences. Please contact us directly via WhatsApp or email.'}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={buildWhatsAppUrl(settings?.whatsapp_number, 'Hello 3 Ceylon Tours!')}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-luxury-gold"
        >
          WhatsApp {settings?.whatsapp_display || '+94 76 402 9705'}
        </a>
        <a href={buildMailtoUrl(settings?.email)} className="btn-luxury-outline">
          Email Us
        </a>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const { settings, loading } = useSite();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const snowfallActive = Boolean(!isAdminRoute && settings?.seasonal?.active);

  if (loading && !isAdminRoute) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-navy text-white">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 font-display text-xl font-bold text-gold-light">
          3C
        </div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold-light/85">Loading 3 Ceylon Tours…</p>
      </div>
    );
  }

  if (!isAdminRoute && settings?.maintenance_mode) {
    return <MaintenanceScreen settings={settings} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <RouteSeoUpdater />
      <ScrollToTop />
      {!isAdminRoute && <Preloader />}
      {!isAdminRoute && <SnowfallOverlay active={snowfallActive} />}
      {!isAdminRoute && <Navbar />}

      <main className={isAdminRoute ? 'min-h-screen bg-slate-950' : 'min-h-screen'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/tours" element={<ToursPage />} />
          <Route path="/tours/:slug" element={<TourDetailPage />} />
          <Route path="/tailor-made" element={<TailorMadePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/book" element={<BookPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin/*" element={<AdminDashboardPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <FloatingWhatsApp />}
    </MotionConfig>
  );
}
