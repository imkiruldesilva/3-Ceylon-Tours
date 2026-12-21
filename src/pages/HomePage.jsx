import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Compass,
  MapPin,
  Clock,
  Star,
  Sparkles,
  Shield,
  HeartHandshake,
  Route,
  Instagram,
  ExternalLink,
  Mail,
  Phone,
  Plus,
  Check,
  ChevronRight,
  Binoculars,
  Waves,
  Mountain,
  Landmark,
  UtensilsCrossed,
  Trees,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDreamTour } from '../context/DreamTourContext';
import { ScrollReveal, PhotoSection } from '../components/ScrollReveal';
import { buildMailtoUrl, buildWhatsAppUrl } from '../lib/api';

const EXPERIENCES = [
  {
    title: 'Ancient Heritage & Temples',
    description: 'Sacred stupas, rock fortresses, and living cultural ceremonies across UNESCO World Heritage sites.',
    image: '/images/destinations/sigiriya.jpg',
    icon: Landmark,
  },
  {
    title: 'Scenic Tea Trails & Rail',
    description: 'Misty highland estates, hand-picked Ceylon teas, and iconic mountain rail journeys past Nine Arch Bridge.',
    image: '/images/hero/hero-ella-train.jpg',
    icon: Mountain,
  },
  {
    title: 'Wild Elephants & Leopards',
    description: 'Private 4x4 safaris into Yala, Udawalawe, Minneriya, and tranquil northern lakes of Wilpattu.',
    image: '/images/destinations/yala.jpg',
    icon: Binoculars,
  },
  {
    title: 'Golden Indian Ocean Bays',
    description: 'Unwind along Mirissa, Unawatuna, Bentota, Trincomalee, and historic coastal ramparts of Galle Fort.',
    image: '/images/destinations/mirissa.jpg',
    icon: Waves,
  },
  {
    title: 'Rainforest & Waterfalls',
    description: 'Guided treks inside UNESCO Sinharaja Forest Reserve and cascading falls across the central hills.',
    image: '/images/gallery/waterfall-ravana.jpg',
    icon: Trees,
  },
  {
    title: 'Authentic Sri Lankan Cuisine',
    description: 'Vibrant spice-infused rice and curry, crisp hoppers, street flavours, and warm home hospitality.',
    image: '/images/gallery/food-rice-curry.jpg',
    icon: UtensilsCrossed,
  },
];

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { settings, destinations, tours, gallery, reviews } = useSite();
  const { selectedIds, toggleDestination } = useDreamTour();
  const [heroIndex, setHeroIndex] = useState(0);
  const heroTextRef = useRef(null);

  useEffect(() => {
    if (!heroTextRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(heroTextRef.current, {
        yPercent: -14,
        opacity: 0.72,
        ease: 'none',
        scrollTrigger: {
          trigger: heroTextRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroTextRef);
    return () => ctx.revert();
  }, []);

  const heroImages =
    settings?.hero_images?.length > 0
      ? settings.hero_images
      : [
          '/images/hero/hero-sigiriya.jpg',
          '/images/hero/hero-ella-train.jpg',
          '/images/hero/hero-tea.jpg',
          '/images/hero/hero-coast.jpg',
          '/images/hero/hero-wildlife.jpg',
        ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const sections = settings?.sections || {};
  const show = (key) => sections[key] !== false;

  const popularDestinations = destinations.filter((d) => d.is_popular).slice(0, 8);
  const featuredTours = (tours.filter((t) => t.is_featured).length > 0 ? tours.filter((t) => t.is_featured) : tours).slice(0, 4);
  const instagramPhotos = (gallery.filter((g) => g.is_instagram).length > 0 ? gallery.filter((g) => g.is_instagram) : gallery).slice(0, 6);
  const approvedReviews = reviews.slice(0, 6);
  const bg = settings?.section_backgrounds || {};

  const waNum = settings?.whatsapp_number || '94764029705';
  const waDisplay = settings?.whatsapp_display || '+94 76 402 9705';
  const email = settings?.email || 'Info3ceylontours@gmail.com';
  const instagramUrl = settings?.instagram_url || 'https://www.instagram.com/3ceylontours/';
  const tripadvisorUrl =
    settings?.tripadvisor_url ||
    'https://www.tripadvisor.com/Attraction_Review-g297896-d34309567-Reviews-3_Ceylon_Tours-Galle_Galle_District_Southern_Province.html';

  return (
    <div className="bg-navy text-white">
      {/* 1. CINEMATIC FULL-SCREEN HERO */}
      {show('hero') && (
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
          <AnimatePresence mode="sync">
            <motion.img
              key={heroImages[heroIndex]}
              src={heroImages[heroIndex]}
              alt="Authentic Sri Lankan landscape showcased by 3 Ceylon Tours"
              initial={{ opacity: 0, scale: 1.09 }}
              animate={{ opacity: 1, scale: 1.01 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* Luxury deep navy cinematic gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/72 via-navy/48 to-navy-950/92" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/60 via-transparent to-navy-950/45" />

          <div ref={heroTextRef} className="relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-32 text-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/45 bg-navy/55 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-light backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Private Sri Lankan Journeys · Galle
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.12 }}
              className="font-display text-4xl font-bold leading-[1.08] tracking-wide text-white drop-shadow-2xl sm:text-6xl lg:text-7xl"
            >
              {settings?.hero_heading || 'DISCOVER THE MAGIC OF SRI LANKA'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28 }}
              className="mx-auto mt-6 max-w-2xl text-lg font-light leading-relaxed text-white/90 sm:text-xl"
            >
              {settings?.hero_subheading || 'Your Journey, Our Passion. Experience Sri Lanka Beyond Expectations.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.42 }}
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link to="/tours" className="btn-luxury-gold w-full sm:w-auto">
                EXPLORE TOURS
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/tailor-made" className="btn-luxury-outline w-full sm:w-auto">
                <Compass className="h-4 w-4" />
                PLAN YOUR DREAM TOUR
              </Link>
            </motion.div>

            {/* Slideshow indicators */}
            <div className="mt-14 flex items-center justify-center gap-2.5">
              {heroImages.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  aria-label={`View hero slide ${i + 1}`}
                  onClick={() => setHeroIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === heroIndex ? 'w-10 bg-gold' : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Scroll cue */}
          <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/60 sm:flex">
            <span>Scroll to Explore</span>
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="h-8 w-5 rounded-full border border-white/35 p-1"
            >
              <div className="mx-auto h-1.5 w-1 rounded-full bg-gold-light" />
            </motion.div>
          </div>
        </section>
      )}

      {/* 2. WELCOME TO 3 CEYLON TOURS */}
      {show('welcome') && (
        <PhotoSection
          image={bg.welcome || '/images/destinations/galle-fort.jpg'}
          overlay="bg-gradient-to-br from-navy/93 via-navy/88 to-navy-900/95"
          className="py-24 lg:py-28"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:px-8">
            <ScrollReveal className="lg:col-span-6">
              <span className="section-label-left">Warm Ayubowan</span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
                {settings?.welcome_title || 'Welcome to 3 Ceylon Tours'}
              </h2>
              <p className="mt-3 text-base font-medium text-gold-light">
                {settings?.welcome_subtitle || 'Curated from Galle, Sri Lanka for Discerning World Travellers'}
              </p>
              <p className="mt-6 text-base leading-relaxed text-white/82">
                {settings?.welcome_body}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/about" className="btn-luxury-gold">
                  Our Story
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours! I would love to discuss a Sri Lanka trip.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-outline"
                >
                  Speak With Our Team
                </a>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.15} className="lg:col-span-6">
              <div className="relative grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-3xl border border-gold/30 shadow-luxury">
                    <img
                      src="/images/destinations/galle-fort.jpg"
                      alt="Galle Dutch Fort and Lighthouse in Sri Lanka"
                      loading="lazy"
                      className="h-56 w-full object-cover transition duration-700 hover:scale-105 sm:h-64"
                    />
                  </div>
                  <div className="rounded-3xl border border-gold/25 bg-white/10 p-5 backdrop-blur-md">
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">Based in</div>
                    <div className="mt-1 font-display text-xl font-bold text-white">Galle, Sri Lanka</div>
                    <p className="mt-1 text-xs text-white/75">Direct local hospitality from Sri Lanka’s iconic southern coast.</p>
                  </div>
                </div>
                <div className="mt-8 space-y-4">
                  <div className="rounded-3xl border border-gold/25 bg-gold/15 p-5 backdrop-blur-md">
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">Every Journey</div>
                    <div className="mt-1 font-display text-xl font-bold text-white">100% Tailor-Made</div>
                    <p className="mt-1 text-xs text-white/80">Flexible private pacing shaped around your dates &amp; passions.</p>
                  </div>
                  <div className="overflow-hidden rounded-3xl border border-gold/30 shadow-luxury">
                    <img
                      src="/images/destinations/kandy.jpg"
                      alt="Temple of the Tooth and Kandy Lake, Sri Lanka"
                      loading="lazy"
                      className="h-56 w-full object-cover transition duration-700 hover:scale-105 sm:h-64"
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </PhotoSection>
      )}

      {/* 3. POPULAR SRI LANKAN DESTINATIONS */}
      {show('destinations') && popularDestinations.length > 0 && (
        <section className="relative bg-white py-24 text-navy lg:py-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#00133b_0.75px,transparent_0.75px)] opacity-[0.04] [background-size:24px_24px]"
          />
          <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
            <ScrollReveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="section-label-left text-gold-dark">Iconic Island Wonders</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy sm:text-5xl">
                  Popular Destinations
                </h2>
                <p className="mt-3 max-w-2xl text-base text-slate-600">
                  From ancient rock fortresses and emerald tea mountains to wild national parks and sunlit southern bays.
                </p>
              </div>
              <Link to="/destinations" className="btn-luxury-navy shrink-0">
                All Destinations
                <ChevronRight className="h-4 w-4" />
              </Link>
            </ScrollReveal>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {popularDestinations.map((dest, idx) => {
                const inRoute = selectedIds.includes(dest.id);
                return (
                  <ScrollReveal key={dest.id} delay={idx * 0.05}>
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-navy shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:shadow-luxury">
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={dest.image_url}
                          alt={`${dest.name}, Sri Lanka`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
                        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/25 bg-navy/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-light backdrop-blur-md">
                          {dest.category}
                        </span>
                        <div className="absolute bottom-3.5 left-4 right-4">
                          <h3 className="font-display text-2xl font-bold text-white">{dest.name}</h3>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-white/75">
                            <MapPin className="h-3 w-3 text-gold" />
                            {dest.region}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5 text-white">
                        <p className="line-clamp-2 text-sm leading-relaxed text-white/75">
                          {dest.short_description}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                          <Link
                            to={`/destinations?focus=${dest.slug}`}
                            className="flex-1 rounded-full border border-white/25 py-2 text-center text-xs font-semibold uppercase tracking-wider text-white transition hover:border-gold hover:text-gold-light"
                          >
                            Explore
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleDestination(dest)}
                            className={`inline-flex items-center justify-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                              inRoute
                                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                                : 'bg-gold text-navy hover:bg-gold-light'
                            }`}
                            title={inRoute ? 'Remove from Dream Tour' : 'Add to My Dream Tour'}
                          >
                            {inRoute ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                            {inRoute ? 'Added' : 'Dream'}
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
      )}

      {/* 4. FEATURED SRI LANKAN TOURS */}
      {show('tours') && featuredTours.length > 0 && (
        <PhotoSection
          image={bg.tailor_made || '/images/destinations/ella.jpg'}
          overlay="bg-gradient-to-b from-navy/95 via-navy/90 to-navy-950/96"
          className="py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <ScrollReveal className="text-center">
              <span className="section-label">Signature Itineraries</span>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
                Featured Sri Lankan Tours
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base text-white/75">
                Handcrafted private day-by-day journeys uniting heritage, scenic railways, wildlife safaris, and tropical coastline—customisable around your dates.
              </p>
            </ScrollReveal>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
              {featuredTours.map((tour, idx) => (
                <ScrollReveal key={tour.id} delay={idx * 0.08}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gold/25 bg-white/5 backdrop-blur-md transition-all duration-500 hover:border-gold/60 hover:bg-white/[0.08]">
                    <div className="relative h-64 overflow-hidden sm:h-72">
                      <img
                        src={tour.main_image_url}
                        alt={tour.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy/25 to-transparent" />
                      <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-navy">
                          <Clock className="h-3 w-3" />
                          {tour.duration_label}
                        </span>
                        <span className="rounded-full border border-white/25 bg-navy/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                          {tour.category}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-5 right-5">
                        <h3 className="font-display text-2xl font-bold leading-snug text-white">
                          {tour.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-sm leading-relaxed text-white/78">{tour.description}</p>
                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gold-light">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" />
                            {tour.starting_location} → {tour.ending_location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Route className="h-3.5 w-3.5" />
                            {tour.days?.length || tour.duration_days} Itinerary Days
                          </span>
                        </div>
                      </div>
                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                        <div>
                          <div className="text-[10px] uppercase tracking-widest text-white/55">Pricing</div>
                          <div className="font-display text-lg font-bold text-gold-light">
                            {tour.price_mode === 'fixed' && tour.price_from
                              ? `From ${tour.currency} ${Number(tour.price_from).toLocaleString()}`
                              : 'Request a Quote'}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            to={`/tours/${tour.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-navy transition hover:bg-gold-light"
                          >
                            View Itinerary
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link to="/tours" className="btn-luxury-outline">
                Browse All Tours &amp; Itineraries
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </PhotoSection>
      )}

      {/* 5. WHY TRAVEL WITH US */}
      {show('whyUs') && (
        <PhotoSection
          image={bg.why_us || '/images/hero/hero-tea.jpg'}
          overlay="bg-gradient-to-br from-navy-950/90 via-navy/86 to-[#0a2356]/90"
          className="border-y border-gold/20 py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <ScrollReveal className="text-center">
              <span className="section-label">The 3 Ceylon Difference</span>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
                Why Travel With Us?
              </h2>
            </ScrollReveal>

            <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(settings?.about_content?.why_choose || [
                { title: 'Tailor-Made Private Itineraries', description: 'Every route is designed around your dates, interests, and preferred travel pace.' },
                { title: 'Authentic Local Knowledge', description: 'Operating directly from Galle, we connect guests with genuine local viewpoints and culture.' },
                { title: 'Seamless End-to-End Care', description: 'From airport arrival and private transfers to safari timing and rail planning.' },
                { title: 'Direct Personal Support', description: 'Communicate directly with our team before and throughout your trip via WhatsApp or email.' },
              ]).map((item, idx) => {
                const Icon = [Compass, MapPin, Shield, HeartHandshake][idx % 4];
                return (
                  <ScrollReveal key={item.title} delay={idx * 0.08}>
                    <div className="glass-card-dark flex h-full flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/55">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/15 text-gold-light">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 font-display text-xl font-bold text-white">{item.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-white/75">{item.description}</p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </PhotoSection>
      )}

      {/* 6. CREATE MY DREAM TRIP IN SRI LANKA */}
      {show('tailorMade') && (
        <PhotoSection
          image={bg.tailor_made || '/images/destinations/ella.jpg'}
          overlay="bg-gradient-to-r from-navy-950/95 via-navy/86 to-navy-950/82"
          className="border-y border-gold/25 py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
              <ScrollReveal className="max-w-2xl">
                <span className="section-label-left">Tailor-Made Sri Lanka</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
                  Create My Dream Trip in Sri Lanka
                </h2>
                <p className="mt-4 text-base leading-relaxed text-white/82">
                  Hand-pick the exact cultural cities, misty tea hills, wildlife national parks, and golden beaches you want to visit. Arrange your route order, see estimated distances and travel days, and send your custom wishlist to our Galle team for a personalised quote.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link to="/tailor-made" className="btn-luxury-gold">
                    Create My Dream Trip
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {selectedIds.length > 0 && (
                    <Link to="/tailor-made" className="btn-luxury-outline">
                      View My Selected Locations ({selectedIds.length})
                    </Link>
                  )}
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.12} className="w-full max-w-md">
                <div className="glass-card-dark rounded-3xl p-7 shadow-luxury">
                  <h3 className="font-sans text-xs font-bold uppercase tracking-[0.26em] text-gold-light">
                    How It Works
                  </h3>
                  <ol className="mt-5 space-y-4">
                    {[
                      { n: '01', t: 'Pick Locations You Want to Go', d: 'Choose from heritage cities, hill country, safaris & beaches across Sri Lanka.' },
                      { n: '02', t: 'Shape Your Route Order', d: 'Reorder your stops freely and review estimated distances & travel days.' },
                      { n: '03', t: 'Submit for Quote', d: 'Share dates & traveller count directly with our team in Galle.' },
                    ].map((step) => (
                      <li key={step.n} className="flex gap-4">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-gold/15 text-xs font-bold text-gold-light">
                          {step.n}
                        </span>
                        <div>
                          <div className="font-semibold text-white">{step.t}</div>
                          <p className="text-xs leading-relaxed text-white/70">{step.d}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </ScrollReveal>
            </div>

            {/* Quick Location Picker Strip right on Homepage */}
            {popularDestinations.length > 0 && (
              <ScrollReveal delay={0.15} className="mt-14">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.24em] text-gold-light">
                    Quick Pick Popular Locations ({selectedIds.length} Selected)
                  </span>
                  <Link to="/tailor-made" className="text-xs font-semibold text-gold-light hover:underline">
                    See all {destinations.length} Sri Lankan locations →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {popularDestinations.map((dest) => {
                    const picked = selectedIds.includes(dest.id);
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => toggleDestination(dest)}
                        className={`group flex items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                          picked
                            ? 'border-gold bg-gold/20 shadow-gold'
                            : 'border-white/15 bg-navy/70 hover:border-gold/60'
                        }`}
                      >
                        <img
                          src={dest.image_url}
                          alt={dest.name}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold text-white">{dest.name}</div>
                          <div className="truncate text-[11px] text-white/65">{dest.category}</div>
                        </div>
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            picked ? 'bg-emerald-500 text-white' : 'bg-gold/90 text-navy'
                          }`}
                        >
                          {picked ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </ScrollReveal>
            )}
          </div>
        </PhotoSection>
      )}

      {/* 8. SRI LANKAN EXPERIENCES */}
      {show('experiences') && (
        <section className="bg-white py-24 text-navy lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <ScrollReveal className="text-center">
              <span className="section-label-left justify-center text-gold-dark">Unforgettable Moments</span>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy sm:text-5xl">
                Sri Lankan Experiences
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
                Every island region carries its own rhythm, flavour, wildlife, and heritage waiting to be explored.
              </p>
            </ScrollReveal>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {EXPERIENCES.map((exp, idx) => {
                const Icon = exp.icon;
                return (
                  <ScrollReveal key={exp.title} delay={idx * 0.05}>
                    <div className="group relative h-80 overflow-hidden rounded-3xl shadow-card">
                      <img
                        src={exp.image}
                        alt={exp.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy/45 to-transparent transition group-hover:via-navy/60" />
                      <div className="absolute inset-x-6 bottom-6 text-white">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-gold/50 bg-gold/20 text-gold-light backdrop-blur-md">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-2xl font-bold">{exp.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/82">{exp.description}</p>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 9. GUEST REVIEWS & TRIPADVISOR */}
      {show('reviews') && settings?.reviews_enabled !== false && (
        <PhotoSection
          image={bg.reviews || '/images/destinations/sigiriya.jpg'}
          overlay="bg-gradient-to-b from-navy/94 via-navy/90 to-navy-950/96"
          className="py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <ScrollReveal className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
              <div>
                <span className="section-label-left">Verified Traveller Voices</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
                  Guest Reviews
                </h2>
                <p className="mt-3 max-w-xl text-sm text-white/75">
                  Only authentic, approved guest reviews submitted to 3 Ceylon Tours are published here.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={tripadvisorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-outline"
                >
                  Visit Us on TripAdvisor
                  <ExternalLink className="h-4 w-4" />
                </a>
                <Link to="/contact#reviews" className="btn-luxury-gold">
                  Share Your Review
                </Link>
              </div>
            </ScrollReveal>

            {approvedReviews.length > 0 ? (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {approvedReviews.map((rev) => (
                  <div key={rev.id} className="glass-card-dark flex h-full flex-col justify-between rounded-3xl p-7">
                    <div>
                      <div className="flex items-center gap-1 text-gold">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < rev.rating ? 'fill-gold text-gold' : 'text-white/25'}`}
                          />
                        ))}
                      </div>
                      <p className="mt-4 text-sm italic leading-relaxed text-white/85">
                        “{rev.review_text}”
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                      {rev.photo_url ? (
                        <img
                          src={rev.photo_url}
                          alt={rev.guest_name}
                          className="h-11 w-11 rounded-full border border-gold/40 object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-gold/15 font-display text-base font-bold text-gold-light">
                          {rev.guest_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-white">{rev.guest_name}</div>
                        <div className="text-xs text-white/60">{rev.country || 'Guest'}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-12 rounded-3xl border border-gold/30 bg-white/5 p-10 text-center backdrop-blur-md">
                <p className="font-display text-2xl font-bold text-white">
                  Read Our Verified Listing on TripAdvisor
                </p>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/75">
                  We never display fabricated ratings or sample testimonials. Check our official TripAdvisor profile directly, or if you have travelled with 3 Ceylon Tours, share your authentic story below.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                  <a
                    href={tripadvisorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxury-gold"
                  >
                    Visit Us on TripAdvisor
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <Link to="/contact#reviews" className="btn-luxury-outline">
                    Write a Guest Review
                  </Link>
                </div>
              </div>
            )}
          </div>
        </PhotoSection>
      )}

      {/* 10. INSTAGRAM GALLERY */}
      {show('instagram') && instagramPhotos.length > 0 && (
        <section className="bg-navy-950 py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <ScrollReveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="section-label-left">@3ceylontours</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                  From Our Sri Lanka Journal
                </h2>
              </div>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury-outline"
              >
                <Instagram className="h-4 w-4" />
                Follow on Instagram
              </a>
            </ScrollReveal>

            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {instagramPhotos.map((item) => (
                <Link
                  key={item.id}
                  to="/gallery"
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-white/15"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy/90 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                    <span className="line-clamp-2 text-[11px] font-medium text-white">{item.title}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 11. CONTACT & BOOKING CALLOUT */}
      {show('contact') && (
        <PhotoSection
          image={bg.contact || '/images/destinations/mirissa.jpg'}
          overlay="bg-gradient-to-br from-navy-950/90 via-navy/82 to-navy-950/92"
          className="border-t border-gold/25 py-24"
        >
          <div className="mx-auto max-w-5xl px-6 text-center">
            <ScrollReveal>
              <span className="section-label">Begin Your Journey</span>
              <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-5xl">
                Let’s Plan Your Sri Lankan Escape
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/82">
                Whether you have exact travel dates or just a dream wishlist, our team in Galle, Sri Lanka is ready to craft your personalised itinerary and private quotation.
              </p>

              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link to="/book" className="btn-luxury-gold w-full sm:w-auto">
                  Send Booking Enquiry
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours! I would like to plan my Sri Lanka journey.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-outline w-full sm:w-auto"
                >
                  <Phone className="h-4 w-4" />
                  WhatsApp {waDisplay}
                </a>
                <a
                  href={buildMailtoUrl(email, 'Sri Lanka Tour Enquiry – 3 Ceylon Tours')}
                  className="btn-luxury-outline w-full sm:w-auto"
                >
                  <Mail className="h-4 w-4" />
                  Email Us
                </a>
              </div>
            </ScrollReveal>
          </div>
        </PhotoSection>
      )}
    </div>
  );
}
