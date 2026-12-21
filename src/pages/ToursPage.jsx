import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Route, ArrowRight, Compass, CheckCircle2 } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { PhotoSection, ScrollReveal } from '../components/ScrollReveal';

export function ToursPage() {
  const { tours } = useSite();
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set(tours.map((t) => t.category));
    return ['All', ...set];
  }, [tours]);

  const filtered = useMemo(() => {
    if (category === 'All') return tours;
    return tours.filter((t) => t.category === category);
  }, [tours, category]);

  return (
    <div className="bg-navy text-white">
      <PhotoSection
        image="/images/hero/hero-ella-train.jpg"
        overlay="bg-gradient-to-b from-navy-950/82 via-navy/74 to-navy"
        className="pb-20 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="section-label">Curated Journeys</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-6xl">
            Sri Lanka Tours &amp; Itineraries
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-white/82 sm:text-lg">
            Every private itinerary below can be tailored around your exact dates, preferred hotel category, and pace of travel.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                  category === cat
                    ? 'bg-gold text-navy shadow-gold'
                    : 'border border-white/25 bg-white/10 text-white hover:border-gold hover:text-gold-light'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </PhotoSection>

      <section className="bg-white py-20 text-navy">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            {filtered.map((tour, idx) => (
              <ScrollReveal key={tour.id} delay={idx * 0.06}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-navy text-white shadow-card transition duration-500 hover:-translate-y-1.5 hover:shadow-luxury">
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={tour.main_image_url}
                      alt={tour.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
                    <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy">
                        <Clock className="h-3 w-3" />
                        {tour.duration_label}
                      </span>
                      <span className="rounded-full border border-white/25 bg-navy/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                        {tour.category}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-6 right-6">
                      <h2 className="font-display text-2xl font-bold leading-snug sm:text-3xl">{tour.title}</h2>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <p className="text-sm leading-relaxed text-white/80">{tour.description}</p>
                      <div className="mt-4 flex flex-wrap gap-4 text-xs text-gold-light">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {tour.starting_location} → {tour.ending_location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Route className="h-3.5 w-3.5" />
                          {tour.days?.length || tour.duration_days} Days Planned
                        </span>
                      </div>

                      {tour.highlights?.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-white/10 pt-5 text-xs text-white/82">
                          {tour.highlights.slice(0, 3).map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-white/55">Investment</div>
                        <div className="font-display text-xl font-bold text-gold-light">
                          {tour.price_mode === 'fixed' && tour.price_from
                            ? `From ${tour.currency} ${Number(tour.price_from).toLocaleString()}`
                            : 'Request a Quote'}
                        </div>
                      </div>
                      <div className="flex gap-2.5">
                        <Link
                          to={`/book?tour=${encodeURIComponent(tour.title)}`}
                          className="rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-gold hover:text-gold-light"
                        >
                          Book
                        </Link>
                        <Link
                          to={`/tours/${tour.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-navy transition hover:bg-gold-light"
                        >
                          Full Itinerary
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          {/* Custom Tour Banner */}
          <div className="mt-16 overflow-hidden rounded-3xl bg-navy p-8 text-center text-white shadow-luxury sm:p-12">
            <span className="section-label">Prefer Your Own Route?</span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Build a Completely Custom Itinerary
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-white/78">
              Choose the exact destinations you wish to visit on our interactive 3D Sri Lanka map and submit your custom route for a bespoke proposal.
            </p>
            <Link to="/tailor-made" className="btn-luxury-gold mt-7">
              <Compass className="h-4 w-4" />
              Create Your Dream Tour
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
