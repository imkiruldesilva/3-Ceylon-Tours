import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Send, CheckCircle2, Phone, Mail, ShieldCheck, Calendar, Users, MapPin } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { PhotoSection } from '../components/ScrollReveal';
import { apiRequest, buildMailtoUrl, buildWhatsAppUrl } from '../lib/api';

export function BookPage() {
  const { tours, destinations, settings } = useSite();
  const [searchParams] = useSearchParams();
  const preselectedTour = searchParams.get('tour') || '';

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    country: '',
    arrival_date: '',
    departure_date: '',
    adults: 2,
    children: 0,
    preferred_tour: preselectedTour,
    selectedDestinations: [],
    accommodation_pref: 'Boutique / 4-Star',
    special_requirements: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const toggleDestName = (name) => {
    setForm((prev) => {
      const has = prev.selectedDestinations.includes(name);
      return {
        ...prev,
        selectedDestinations: has
          ? prev.selectedDestinations.filter((n) => n !== name)
          : [...prev.selectedDestinations, name],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/bookings', {
        method: 'POST',
        body: {
          type: 'tour',
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          country: form.country,
          arrival_date: form.arrival_date,
          departure_date: form.departure_date,
          adults: Number(form.adults) || 1,
          children: Number(form.children) || 0,
          preferred_tour: form.preferred_tour,
          destinations: form.selectedDestinations,
          accommodation_pref: form.accommodation_pref,
          special_requirements: form.special_requirements,
          message: form.message,
        },
      });
      setResult(res);
    } catch (err) {
      setError(err.message || 'Unable to submit booking enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const waNum = settings?.whatsapp_number || '94764029705';
  const waDisplay = settings?.whatsapp_display || '+94 76 402 9705';
  const email = settings?.email || 'Info3ceylontours@gmail.com';

  return (
    <div className="bg-navy text-white">
      <PhotoSection
        image="/images/destinations/mirissa.jpg"
        overlay="bg-gradient-to-b from-navy-950/82 via-navy/74 to-navy"
        className="pb-16 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="section-label">Reserve With Confidence</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-6xl">
            Book Your Sri Lanka Journey
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/82">
            Submit your travel dates and preferences below. Submitting an enquiry does not automatically confirm a reservation—our team in Galle will respond promptly with availability and a personalised quote.
          </p>
        </div>
      </PhotoSection>

      <section className="bg-navy-950 py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-gold/30 bg-navy p-7 shadow-luxury sm:p-10">
              {result ? (
                <div className="space-y-5 py-8 text-center">
                  <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400" />
                  <h2 className="font-display text-3xl font-bold text-white">
                    Booking Enquiry Received
                  </h2>
                  <div className="inline-block rounded-full border border-gold/50 bg-gold/15 px-5 py-2 text-base font-bold text-gold-light">
                    Booking Reference: {result.reference_code}
                  </div>
                  <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/82">
                    {result.message}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                    <a
                      href={result.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-luxury-gold"
                    >
                      <Phone className="h-4 w-4" />
                      Message Us on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setResult(null)}
                      className="btn-luxury-outline"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Traveller &amp; Journey Details
                    </h2>
                    <p className="mt-1 text-xs text-white/60">Fields marked with * are required.</p>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-400/50 bg-red-500/20 px-4 py-3 text-sm text-red-100">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        placeholder="e.g. Sarah Mitchell"
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                        WhatsApp / Telephone *
                      </label>
                      <input
                        required
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+44 7700 900000"
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                        Country
                      </label>
                      <input
                        type="text"
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        placeholder="e.g. United Kingdom"
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                        <Calendar className="h-3.5 w-3.5" /> Arrival Date
                      </label>
                      <input
                        type="date"
                        value={form.arrival_date}
                        onChange={(e) => setForm({ ...form, arrival_date: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                        <Calendar className="h-3.5 w-3.5" /> Departure Date
                      </label>
                      <input
                        type="date"
                        value={form.departure_date}
                        onChange={(e) => setForm({ ...form, departure_date: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                        <Users className="h-3.5 w-3.5" /> Adults *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        required
                        value={form.adults}
                        onChange={(e) => setForm({ ...form, adults: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                        <Users className="h-3.5 w-3.5" /> Children
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={form.children}
                        onChange={(e) => setForm({ ...form, children: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                        Preferred Tour
                      </label>
                      <select
                        value={form.preferred_tour}
                        onChange={(e) => setForm({ ...form, preferred_tour: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-navy-800 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
                      >
                        <option value="">Tailor-Made / Not Sure Yet</option>
                        {tours.map((t) => (
                          <option key={t.id} value={t.title}>
                            {t.title} ({t.duration_label})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                        Accommodation Preferences
                      </label>
                      <select
                        value={form.accommodation_pref}
                        onChange={(e) => setForm({ ...form, accommodation_pref: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-navy-800 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
                      >
                        <option value="Transport & Guide Only">Private Transport &amp; Guide Only</option>
                        <option value="Boutique / 4-Star">Boutique &amp; 4-Star Hotels</option>
                        <option value="Luxury / 5-Star">Luxury &amp; 5-Star Resorts</option>
                        <option value="Comfortable 3-Star">Comfortable 3-Star Stays</option>
                        <option value="Mixed / Recommend Please">Mixed / Recommend Please</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                      Destinations You’d Love to Include
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {destinations.map((d) => {
                        const checked = form.selectedDestinations.includes(d.name);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => toggleDestName(d.name)}
                            className={`rounded-full border px-3 py-1.5 text-xs transition ${
                              checked
                                ? 'border-gold bg-gold text-navy font-semibold'
                                : 'border-white/20 bg-white/5 text-white/80 hover:border-gold/60'
                            }`}
                          >
                            {d.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                      Special Requirements
                    </label>
                    <input
                      type="text"
                      value={form.special_requirements}
                      onChange={(e) => setForm({ ...form, special_requirements: e.target.value })}
                      placeholder="Honeymoon, child car seat, dietary needs, scenic train tickets, wheelchair access..."
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                      Additional Message
                    </label>
                    <textarea
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us about your travel style, pace, or anything else we should know..."
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-luxury-gold w-full py-4 text-sm disabled:opacity-60">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending Request…' : 'SEND BOOKING REQUEST'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-gold/25 bg-navy p-7 shadow-luxury">
              <ShieldCheck className="h-8 w-8 text-gold-light" />
              <h3 className="mt-4 font-display text-2xl font-bold text-white">Direct Booking Support</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Every enquiry goes directly to our Galle team—no call centres, no hidden intermediaries.
              </p>
              <div className="mt-6 space-y-4 text-sm">
                <a
                  href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours! I have a question about booking a Sri Lanka tour.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-3.5 text-emerald-100 transition hover:bg-emerald-500/25"
                >
                  <Phone className="h-5 w-5 shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase tracking-widest opacity-80">WhatsApp</div>
                    <div className="font-semibold">{waDisplay}</div>
                  </div>
                </a>
                <a
                  href={buildMailtoUrl(email, 'Booking Enquiry – 3 Ceylon Tours')}
                  className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-3.5 text-white transition hover:border-gold"
                >
                  <Mail className="h-5 w-5 shrink-0 text-gold" />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-widest text-white/60">Email</div>
                    <div className="truncate font-semibold">{email}</div>
                  </div>
                </a>
                <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-3.5">
                  <MapPin className="h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-white/60">Office Base</div>
                    <div className="font-semibold">{settings?.location || 'Galle, Sri Lanka'}</div>
                  </div>
                </div>
              </div>
              <Link to="/tailor-made" className="btn-luxury-outline mt-6 w-full text-xs">
                Or Build Route on 3D Map
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
