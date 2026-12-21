import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  BedDouble,
  Navigation,
  ArrowLeft,
  ArrowRight,
  Phone,
  Sparkles,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { PhotoSection, ScrollReveal } from '../components/ScrollReveal';
import { buildWhatsAppUrl } from '../lib/api';

export function TourDetailPage() {
  const { slug } = useParams();
  const { tours, settings } = useSite();
  const tour = tours.find((t) => t.slug === slug);

  if (!tour) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-navy px-6 pt-32 text-center text-white">
        <h1 className="font-display text-4xl font-bold">Tour Not Found</h1>
        <p className="mt-3 text-white/75">This tour may have been updated or moved.</p>
        <Link to="/tours" className="btn-luxury-gold mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to All Tours
        </Link>
      </div>
    );
  }

  const waUrl = buildWhatsAppUrl(
    settings?.whatsapp_number || '94764029705',
    `Hello 3 Ceylon Tours! I am interested in the "${tour.title}" (${tour.duration_label}) itinerary.`
  );

  return (
    <div className="bg-navy text-white">
      <PhotoSection
        image={tour.main_image_url}
        overlay="bg-gradient-to-b from-navy-950/75 via-navy/68 to-navy"
        className="pb-20 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Link
            to="/tours"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-light hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Tours
          </Link>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <Clock className="h-3.5 w-3.5" />
              {tour.duration_label}
            </span>
            <span className="rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md">
              {tour.category}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            {tour.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-white/85">{tour.subtitle || tour.description}</p>

          <div className="mt-7 flex flex-wrap items-center gap-6 text-sm text-gold-light">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Start: {tour.starting_location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Navigation className="h-4 w-4" />
              End: {tour.ending_location}
            </span>
            <span className="font-display text-xl font-bold text-white">
              {tour.price_mode === 'fixed' && tour.price_from
                ? `From ${tour.currency} ${Number(tour.price_from).toLocaleString()}`
                : 'Request a Custom Quote'}
            </span>
          </div>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link to={`/book?tour=${encodeURIComponent(tour.title)}`} className="btn-luxury-gold">
              Book This Tour
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-luxury-outline">
              <Phone className="h-4 w-4" />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </PhotoSection>

      {/* Main Content */}
      <section className="bg-white py-20 text-navy">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-8">
          {/* Day-by-Day Itinerary */}
          <div className="lg:col-span-8">
            <span className="section-label-left text-gold-dark">Day-by-Day Plan</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
              Detailed Itinerary
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{tour.description}</p>

            <div className="mt-10 space-y-6">
              {(tour.days || []).map((day, idx) => (
                <ScrollReveal key={day.id || idx} delay={idx * 0.04}>
                  <article className="overflow-hidden rounded-3xl border border-navy/10 bg-slate-50 shadow-card">
                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {day.image_url && (
                        <div className="relative h-52 md:col-span-4 md:h-auto">
                          <img
                            src={day.image_url}
                            alt={`Day ${String(day.day_number).padStart(2, '0')} – ${day.heading}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute left-3.5 top-3.5 rounded-full bg-navy px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-gold-light">
                            DAY {String(day.day_number).padStart(2, '0')}
                          </div>
                        </div>
                      )}
                      <div className={`p-6 ${day.image_url ? 'md:col-span-8' : 'md:col-span-12'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-2xl font-bold text-navy">
                            DAY {String(day.day_number).padStart(2, '0')} – {day.heading}
                          </h3>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-700">{day.description}</p>

                        {day.activities?.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {day.activities.map((a) => (
                              <span
                                key={a}
                                className="rounded-full border border-navy/15 bg-white px-3 py-1 text-xs font-medium text-navy"
                              >
                                {a}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-navy/10 pt-3 text-xs text-slate-600">
                          {day.overnight_location && (
                            <span className="inline-flex items-center gap-1.5 font-medium text-navy">
                              <BedDouble className="h-3.5 w-3.5 text-gold-dark" />
                              Overnight: {day.overnight_location}
                            </span>
                          )}
                          {(day.distance_km || day.duration_text) && (
                            <span className="inline-flex items-center gap-1.5">
                              <Navigation className="h-3.5 w-3.5 text-gold-dark" />
                              {day.distance_km ? `${day.distance_km} km` : ''}
                              {day.distance_km && day.duration_text ? ' · ' : ''}
                              {day.duration_text}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Highlights */}
              {tour.highlights?.length > 0 && (
                <div className="rounded-3xl bg-navy p-7 text-white shadow-luxury">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.24em] text-gold-light">
                    <Sparkles className="h-4 w-4" />
                    Tour Highlights
                  </h3>
                  <ul className="mt-4 space-y-3 text-sm text-white/85">
                    {tour.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={`/book?tour=${encodeURIComponent(tour.title)}`}
                    className="btn-luxury-gold mt-7 w-full"
                  >
                    Request Quote / Book
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxury-outline mt-3 w-full"
                  >
                    <Phone className="h-4 w-4" />
                    WhatsApp Us
                  </a>
                </div>
              )}

              {/* Included */}
              {tour.included_services?.length > 0 && (
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
                  <h3 className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-emerald-900">
                    Included Services
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs text-emerald-950">
                    {tour.included_services.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Excluded */}
              {tour.excluded_services?.length > 0 && (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <h3 className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-slate-700">
                    Excluded Services
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
                    {tour.excluded_services.map((exc) => (
                      <li key={exc} className="flex items-start gap-2">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Gallery strip */}
        {tour.gallery_urls?.length > 0 && (
          <div className="mx-auto mt-16 max-w-7xl px-6 lg:px-8">
            <h3 className="font-display text-2xl font-bold text-navy">Journey Highlights Gallery</h3>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {tour.gallery_urls.map((url, idx) => (
                <img
                  key={url + idx}
                  src={url}
                  alt={`${tour.title} photo ${idx + 1}`}
                  loading="lazy"
                  className="h-48 w-full rounded-2xl object-cover shadow-card"
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
