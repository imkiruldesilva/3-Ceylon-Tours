import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { PhotoSection } from '../components/ScrollReveal';

const CATEGORIES = [
  'All',
  'Beaches',
  'Wildlife',
  'Mountains',
  'Cultural Heritage',
  'Adventure',
  'Sri Lankan Food',
  'Waterfalls',
  'Tea Plantations',
  'Hotels and Experiences',
];

export function GalleryPage() {
  const { gallery } = useSite();
  const [category, setCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const filtered = useMemo(() => {
    if (category === 'All') return gallery;
    return gallery.filter((g) => g.category === category);
  }, [gallery, category]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % filtered.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + filtered.length) % filtered.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const active = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="bg-navy text-white">
      <PhotoSection
        image="/images/hero/hero-tea.jpg"
        overlay="bg-gradient-to-b from-navy-950/84 via-navy/74 to-navy"
        className="pb-16 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="section-label">Authentic Sri Lanka</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-6xl">
            Sri Lanka Gallery
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/80">
            Real scenes from Sri Lanka’s sunlit coastlines, emerald hill country, wildlife sanctuaries, ancient cities, waterfalls, and culinary heritage.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-gold text-navy shadow-gold'
                    : 'border border-white/25 bg-white/10 text-white backdrop-blur-md hover:border-gold hover:text-gold-light'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </PhotoSection>

      <section className="bg-navy-950 py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="masonry-grid">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="masonry-item group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-navy text-left shadow-card focus:outline-none focus:ring-2 focus:ring-gold"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  className="w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/20 p-4 opacity-0 transition duration-300 group-hover:opacity-100">
                  <div className="flex justify-end">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/90 text-navy">
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gold-light">
                      {item.category}
                    </span>
                    <div className="font-display text-lg font-bold text-white">{item.title}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center text-white/70">
              No photographs in this category yet.
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-navy/80 text-white hover:bg-gold hover:text-navy"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
              }}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-navy/80 text-white hover:bg-gold hover:text-navy"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % filtered.length);
              }}
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-navy/80 text-white hover:bg-gold hover:text-navy"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] max-w-5xl flex-col items-center"
            >
              <img
                src={active.image_url}
                alt={active.title}
                className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-luxury"
              />
              <div className="mt-4 text-center">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold-light">
                  {active.category}
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">{active.title}</h2>
                {active.caption && <p className="mt-1 text-sm text-white/75">{active.caption}</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
