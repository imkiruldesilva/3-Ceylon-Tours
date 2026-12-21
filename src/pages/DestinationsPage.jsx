import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar, Plus, Check, X, ArrowRight, Sparkles } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDreamTour } from '../context/DreamTourContext';
import { PhotoSection, ScrollReveal } from '../components/ScrollReveal';

const CATEGORIES = [
  'All',
  'Cultural & Historical',
  'Hill Country',
  'Beach Destinations',
  'Wildlife & Nature',
];

export function DestinationsPage() {
  const { destinations } = useSite();
  const { selectedIds, toggleDestination } = useDreamTour();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const focusSlug = searchParams.get('focus');

  const [category, setCategory] = useState(CATEGORIES.includes(initialCat) ? initialCat : 'All');
  const [modalDest, setModalDest] = useState(null);

  useEffect(() => {
    if (focusSlug && destinations.length > 0) {
      const found = destinations.find((d) => d.slug === focusSlug);
      if (found) {
        setModalDest(found);
      }
    }
  }, [focusSlug, destinations]);

  const filtered = useMemo(() => {
    if (category === 'All') return destinations;
    return destinations.filter((d) => d.category === category);
  }, [destinations, category]);

  const handleCategory = (cat) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    next.delete('focus');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="bg-navy text-white">
      <PhotoSection
        image="/images/destinations/sigiriya.jpg"
        overlay="bg-gradient-to-b from-navy-950/82 via-navy/74 to-navy"
        className="pb-20 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="section-label">Explore Every Region</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-6xl">
            Sri Lankan Destinations
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-white/82 sm:text-lg">
            Discover sacred ancient cities, misty tea hills, golden coastal coves, and wild national parks—add any destination directly to your custom Dream Tour.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategory(cat)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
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

      {/* Destinations Grid */}
      <section className="bg-white py-20 text-navy">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((dest, idx) => {
              const inRoute = selectedIds.includes(dest.id);
              return (
                <ScrollReveal key={dest.id} delay={(idx % 6) * 0.05}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-navy/10 bg-navy text-white shadow-card transition duration-500 hover:-translate-y-1.5 hover:shadow-luxury">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={dest.image_url}
                        alt={`${dest.name}, Sri Lanka`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
                      <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-navy/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-light backdrop-blur-md">
                        {dest.category}
                      </span>
                      <div className="absolute bottom-4 left-5 right-5">
                        <h2 className="font-display text-2xl font-bold text-white">{dest.name}</h2>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-white/78">
                          <MapPin className="h-3.5 w-3.5 text-gold" />
                          {dest.region}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-sm leading-relaxed text-white/80">{dest.short_description}</p>
                        {dest.best_time && (
                          <p className="mt-3 flex items-start gap-2 text-xs text-gold-light/95">
                            <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>Best time: {dest.best_time}</span>
                          </p>
                        )}
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/10 pt-5">
                        <button
                          type="button"
                          onClick={() => setModalDest(dest)}
                          className="flex-1 rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-gold hover:text-gold-light"
                        >
                          Explore Destination
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleDestination(dest)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                            inRoute
                              ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                              : 'bg-gold text-navy hover:bg-gold-light'
                          }`}
                        >
                          {inRoute ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          {inRoute ? 'In Dream Tour' : 'Add to Dream Tour'}
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Custom Trip Callout */}
      <section className="bg-navy-950 py-16 text-center">
        <div className="mx-auto max-w-3xl px-6">
          <span className="section-label">Tailor-Made Sri Lanka</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Ready to Combine Your Selected Places?
          </h2>
          <p className="mt-3 text-sm text-white/75">
            Arrange your chosen Sri Lankan destinations in your preferred travel order and request a custom itinerary quote.
          </p>
          <Link to="/tailor-made" className="btn-luxury-gold mt-7">
            Create My Dream Trip ({selectedIds.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Detail Modal */}
      <AnimatePresence>
        {modalDest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalDest(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-gold/40 bg-navy text-white shadow-luxury"
            >
              <div className="relative h-64 sm:h-80">
                <img src={modalDest.image_url} alt={modalDest.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/35 to-transparent" />
                <button
                  type="button"
                  onClick={() => setModalDest(null)}
                  aria-label="Close destination details"
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-navy/80 text-white hover:bg-gold hover:text-navy"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="absolute bottom-5 left-6 right-6">
                  <span className="inline-block rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy">
                    {modalDest.category}
                  </span>
                  <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{modalDest.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-white/80">
                    <MapPin className="h-4 w-4 text-gold" />
                    {modalDest.region} · {modalDest.latitude.toFixed(3)}°N, {modalDest.longitude.toFixed(3)}°E
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-base leading-relaxed text-white/85">{modalDest.detailed_description}</p>

                {modalDest.activities?.length > 0 && (
                  <div className="mt-7">
                    <h3 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.24em] text-gold-light">
                      <Sparkles className="h-4 w-4" />
                      Experiences &amp; Activities
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {modalDest.activities.map((act) => (
                        <span
                          key={act}
                          className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs text-white/90"
                        >
                          {act}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {modalDest.best_time && (
                  <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/10 p-4 text-sm text-gold-light">
                    <strong>Best time to visit:</strong> {modalDest.best_time}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => toggleDestination(modalDest)}
                    className="btn-luxury-gold flex-1"
                  >
                    {selectedIds.includes(modalDest.id) ? (
                      <>
                        <Check className="h-4 w-4" />
                        Added to My Dream Tour
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Add to My Dream Tour
                      </>
                    )}
                  </button>
                  <Link to="/tailor-made" onClick={() => setModalDest(null)} className="btn-luxury-outline">
                    Create My Dream Trip
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
