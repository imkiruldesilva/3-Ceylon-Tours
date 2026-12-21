import { useState, useMemo } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Check,
  Route,
  Clock,
  Calendar,
  Users,
  Send,
  Sparkles,
  CheckCircle2,
  Phone,
  RotateCcw,
  MapPin,
  Search,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDreamTour } from '../context/DreamTourContext';
import { PhotoSection } from '../components/ScrollReveal';
import { apiRequest, computeClientRouteStats } from '../lib/api';

const PRESET_SLUGS = [
  { label: 'Classic 8-Day Highlights', slugs: ['negombo', 'dambulla', 'sigiriya', 'kandy', 'nuwara-eliya', 'ella', 'yala', 'galle-fort'] },
  { label: 'Hill Country & Tea', slugs: ['kandy', 'nuwara-eliya', 'horton-plains', 'haputale', 'ella'] },
  { label: 'South Coast & Safari', slugs: ['bentota', 'hikkaduwa', 'galle-fort', 'mirissa', 'yala'] },
];

export function TailorMadePage() {
  const { destinations } = useSite();
  const {
    selectedIds,
    toggleDestination,
    removeDestination,
    moveDestination,
    setPresetRoute,
    clearRoute,
  } = useDreamTour();

  const [filterCat, setFilterCat] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    country: '',
    arrival_date: '',
    departure_date: '',
    adults: 2,
    children: 0,
    accommodation_pref: 'Boutique / 4-Star',
    special_requirements: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const selectedStops = useMemo(() => {
    const map = new Map(destinations.map((d) => [d.id, d]));
    return selectedIds.map((id) => map.get(id)).filter(Boolean);
  }, [destinations, selectedIds]);

  const routeStats = useMemo(() => computeClientRouteStats(selectedStops), [selectedStops]);

  const categories = ['All', 'Cultural & Historical', 'Hill Country', 'Beach Destinations', 'Wildlife & Nature'];
  const visibleDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((d) => {
      const catOk = filterCat === 'All' || d.category === filterCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.short_description.toLowerCase().includes(q)
      );
    });
  }, [destinations, filterCat, searchQuery]);

  const computedTravelDays = useMemo(() => {
    if (form.arrival_date && form.departure_date) {
      const diff = Math.ceil((new Date(form.departure_date) - new Date(form.arrival_date)) / 86400000);
      if (diff >= 1 && diff <= 60) return diff + 1;
    }
    return routeStats.suggestedDays;
  }, [form.arrival_date, form.departure_date, routeStats.suggestedDays]);

  const applyPreset = (slugs) => {
    const ids = slugs
      .map((s) => destinations.find((d) => d.slug === s)?.id)
      .filter(Boolean);
    setPresetRoute(ids);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (selectedStops.length === 0) {
      setError('Please pick at least one Sri Lankan destination to build your Dream Trip.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/bookings', {
        method: 'POST',
        body: {
          type: 'custom',
          ...form,
          adults: Number(form.adults) || 1,
          children: Number(form.children) || 0,
          preferred_tour: `Custom Dream Trip (${selectedStops.length} stops)`,
          destinations: selectedStops.map((s) => s.name),
          route_summary: {
            sequence: selectedStops.map((s) => s.name),
            totalDistanceKm: routeStats.totalDistanceKm,
            totalDurationText: routeStats.totalDurationText,
            totalDays: computedTravelDays,
            legs: routeStats.legs,
          },
        },
      });
      setResult(res);
    } catch (err) {
      setError(err.message || 'Unable to submit your custom trip right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-navy-950 text-white">
      <PhotoSection
        image="/images/destinations/ella.jpg"
        overlay="bg-gradient-to-b from-navy-950/84 via-navy/75 to-navy-950"
        className="pb-14 pt-36 lg:pt-40"
      >
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="section-label">Tailor-Made Sri Lanka Journey</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            CREATE MY DREAM TRIP IN SRI LANKA
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/82">
            Pick the exact Sri Lankan destinations you want to visit, arrange your itinerary order, review estimated distances and travel days, and submit your dream trip directly to our Galle team.
          </p>

          {/* Preset Quick Routes */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-gold-light">
              Quick Presets:
            </span>
            {PRESET_SLUGS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.slugs)}
                className="rounded-full border border-gold/40 bg-navy/70 px-4 py-1.5 text-xs font-medium text-gold-light backdrop-blur-md transition hover:bg-gold hover:text-navy"
              >
                {p.label}
              </button>
            ))}
            {selectedStops.length > 0 && (
              <button
                type="button"
                onClick={clearRoute}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs text-white/80 hover:bg-red-500/30"
              >
                <RotateCcw className="h-3 w-3" />
                Clear All
              </button>
            )}
          </div>
        </div>
      </PhotoSection>

      {/* Dream Trip Builder Workspace */}
      <section className="mx-auto max-w-[1440px] px-4 pb-24 sm:px-6 lg:px-8">
        {/* Route Stats Strip */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-gold/25 bg-navy/80 p-4 text-center">
            <div className="text-[11px] uppercase tracking-widest text-gold-light">Locations Picked</div>
            <div className="mt-1 font-display text-3xl font-bold text-white">{selectedStops.length}</div>
          </div>
          <div className="rounded-2xl border border-gold/25 bg-navy/80 p-4 text-center">
            <div className="text-[11px] uppercase tracking-widest text-gold-light">Est. Road Distance</div>
            <div className="mt-1 font-display text-3xl font-bold text-white">
              {routeStats.totalDistanceKm} <span className="text-base font-normal text-white/65">km</span>
            </div>
          </div>
          <div className="rounded-2xl border border-gold/25 bg-navy/80 p-4 text-center">
            <div className="text-[11px] uppercase tracking-widest text-gold-light">Est. Drive Time</div>
            <div className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              {routeStats.totalDurationText}
            </div>
          </div>
          <div className="rounded-2xl border border-gold/25 bg-navy/80 p-4 text-center">
            <div className="text-[11px] uppercase tracking-widest text-gold-light">Suggested Days</div>
            <div className="mt-1 font-display text-3xl font-bold text-white">{computedTravelDays}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Left: Location Picker Grid */}
          <div className="space-y-6 xl:col-span-8">
            <div className="rounded-3xl border border-white/10 bg-navy/70 p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    Pick Locations You Want to Go
                  </h2>
                  <p className="mt-1 text-xs text-white/65">
                    Tap any Sri Lankan destination below to add or remove it from your dream itinerary.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-64">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search places (e.g. Ella, Yala)..."
                    className="w-full rounded-full border border-white/20 bg-white/10 py-2 pl-10 pr-4 text-xs text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="mt-5 flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      filterCat === cat
                        ? 'bg-gold text-navy shadow-gold'
                        : 'border border-white/20 bg-white/5 text-white/80 hover:border-gold hover:text-gold-light'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Photographic Destination Cards */}
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleDestinations.map((dest) => {
                  const idx = selectedIds.indexOf(dest.id);
                  const active = idx !== -1;
                  return (
                    <article
                      key={dest.id}
                      onClick={() => toggleDestination(dest)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition-all duration-300 ${
                        active
                          ? 'border-gold bg-gold/15 shadow-gold'
                          : 'border-white/10 bg-navy hover:-translate-y-1 hover:border-gold/55'
                      }`}
                    >
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={dest.image_url}
                          alt={`${dest.name}, Sri Lanka`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-navy/85 px-2.5 py-0.5 text-[10px] font-semibold text-gold-light backdrop-blur-sm">
                          {dest.category}
                        </span>
                        {active && (
                          <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-navy shadow-lg">
                            #{idx + 1}
                          </span>
                        )}
                        <div className="absolute bottom-2.5 left-3.5 right-3.5">
                          <h3 className="font-display text-xl font-bold text-white">{dest.name}</h3>
                          <p className="flex items-center gap-1 text-[11px] text-white/75">
                            <MapPin className="h-3 w-3 text-gold" />
                            {dest.region}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <p className="line-clamp-2 text-xs leading-relaxed text-white/75">
                          {dest.short_description}
                        </p>
                        <div className="mt-3.5">
                          <span
                            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold uppercase tracking-wider transition ${
                              active
                                ? 'border border-emerald-400/50 bg-emerald-500/25 text-emerald-100'
                                : 'bg-gold text-navy group-hover:bg-gold-light'
                            }`}
                          >
                            {active ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                            {active ? `Selected (Stop #${idx + 1})` : 'Pick This Location'}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleDestinations.length === 0 && (
                <div className="mt-6 rounded-2xl border border-dashed border-white/20 p-8 text-center text-sm text-white/65">
                  No Sri Lankan locations match "{searchQuery}". Try clearing the search filter.
                </div>
              )}
            </div>
          </div>

          {/* Right: Selected Route Panel + Submit Form */}
          <aside className="space-y-6 xl:col-span-4">
            <div className="rounded-3xl border border-gold/35 bg-navy/90 p-6 shadow-luxury">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
                  <Route className="h-5 w-5 text-gold" />
                  Your Selected Locations
                </h2>
                <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-gold-light">
                  {selectedStops.length} Stops
                </span>
              </div>

              {selectedStops.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-white/20 p-6 text-center text-sm text-white/65">
                  Choose a Quick Preset above, or click <strong>Pick This Location</strong> on any Sri Lankan destination to build your route.
                </div>
              ) : (
                <ol className="mt-5 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
                  {selectedStops.map((stop, idx) => {
                    const leg = routeStats.legs[idx];
                    return (
                      <li key={stop.id}>
                        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-navy">
                            {idx + 1}
                          </span>
                          <img
                            src={stop.image_url}
                            alt={stop.name}
                            className="h-11 w-12 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-white">{stop.name}</div>
                            <div className="truncate text-[11px] text-white/60">{stop.region}</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveDestination(idx, idx - 1)}
                              className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-25"
                              aria-label="Move up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === selectedStops.length - 1}
                              onClick={() => moveDestination(idx, idx + 1)}
                              className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-25"
                              aria-label="Move down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeDestination(stop.id)}
                              className="rounded-lg p-1 text-red-300/80 hover:bg-red-500/20 hover:text-red-200"
                              aria-label={`Remove ${stop.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        {leg && (
                          <div className="ml-8 flex items-center gap-2 py-1 text-[11px] text-gold-light/80">
                            <span className="h-3 w-0.5 bg-gold/40" />
                            <Clock className="h-3 w-3" />
                            {leg.distanceKm} km · approx. {leg.formattedTime}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}

              <p className="mt-4 text-[11px] leading-relaxed text-white/50">
                Estimated distances and drive times reflect Sri Lankan road conditions between your selected locations.
              </p>
            </div>

            {/* Submit Dream Trip Form */}
            <div className="rounded-3xl border border-gold/35 bg-navy/90 p-6 shadow-luxury">
              {result ? (
                <div className="space-y-4 py-4 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                  <h3 className="font-display text-2xl font-bold text-white">Dream Trip Submitted!</h3>
                  <div className="inline-block rounded-full border border-gold/50 bg-gold/15 px-4 py-1.5 text-sm font-bold text-gold-light">
                    Ref: {result.reference_code}
                  </div>
                  <p className="text-sm leading-relaxed text-white/80">{result.message}</p>
                  <a
                    href={result.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxury-gold w-full"
                  >
                    <Phone className="h-4 w-4" />
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="text-xs text-white/65 underline hover:text-gold-light"
                  >
                    Modify or submit another trip
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center gap-2 text-gold-light">
                    <Sparkles className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-[0.22em]">Request Your Trip Quote</span>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-400/50 bg-red-500/20 px-3.5 py-2.5 text-xs text-red-100">
                      {error}
                    </div>
                  )}

                  <input
                    required
                    type="text"
                    placeholder="Full Name *"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      required
                      type="email"
                      placeholder="Email Address *"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="WhatsApp / Phone *"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Country"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-[11px] text-white/65">
                        <Calendar className="h-3 w-3" /> Arrival
                      </label>
                      <input
                        type="date"
                        value={form.arrival_date}
                        onChange={(e) => setForm({ ...form, arrival_date: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-[11px] text-white/65">
                        <Calendar className="h-3 w-3" /> Departure
                      </label>
                      <input
                        type="date"
                        value={form.departure_date}
                        onChange={(e) => setForm({ ...form, departure_date: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-[11px] text-white/65">
                        <Users className="h-3 w-3" /> Adults
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={form.adults}
                        onChange={(e) => setForm({ ...form, adults: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-[11px] text-white/65">
                        <Users className="h-3 w-3" /> Children
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={form.children}
                        onChange={(e) => setForm({ ...form, children: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>
                  <select
                    value={form.accommodation_pref}
                    onChange={(e) => setForm({ ...form, accommodation_pref: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-navy-800 px-4 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                  >
                    <option value="Transport & Guide Only">Transport &amp; Chauffeur-Guide Only</option>
                    <option value="Boutique / 4-Star">Boutique / 4-Star Hotels</option>
                    <option value="Luxury / 5-Star">Luxury / 5-Star Resorts</option>
                    <option value="Comfortable 3-Star">Comfortable 3-Star Stays</option>
                    <option value="Mixed / Undecided">Mixed / Open to Advice</option>
                  </select>
                  <textarea
                    rows={3}
                    placeholder="Special interests, dietary notes, honeymoon, scenic train tickets, etc."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-luxury-gold w-full disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting Trip…' : 'SUBMIT MY DREAM TOUR'}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
