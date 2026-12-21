import { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  ExternalLink,
  Send,
  CheckCircle2,
  Star,
  Upload,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { PhotoSection } from '../components/ScrollReveal';
import { apiRequest, buildMailtoUrl, buildWhatsAppUrl } from '../lib/api';

export function ContactPage() {
  const { settings, reviews } = useSite();
  const [msgForm, setMsgForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [msgStatus, setMsgStatus] = useState({ loading: false, ok: '', error: '' });

  const [revForm, setRevForm] = useState({ guest_name: '', country: '', rating: 5, review_text: '', photo_url: '' });
  const [revUploading, setRevUploading] = useState(false);
  const [revStatus, setRevStatus] = useState({ loading: false, ok: '', error: '' });

  const waNum = settings?.whatsapp_number || '94764029705';
  const waDisplay = settings?.whatsapp_display || '+94 76 402 9705';
  const email = settings?.email || 'Info3ceylontours@gmail.com';
  const instagramUrl = settings?.instagram_url || 'https://www.instagram.com/3ceylontours/';
  const tripadvisorUrl =
    settings?.tripadvisor_url ||
    'https://www.tripadvisor.com/Attraction_Review-g297896-d34309567-Reviews-3_Ceylon_Tours-Galle_Galle_District_Southern_Province.html';

  const submitContact = async (e) => {
    e.preventDefault();
    setMsgStatus({ loading: true, ok: '', error: '' });
    try {
      const res = await apiRequest('/api/contact', { method: 'POST', body: msgForm });
      setMsgStatus({ loading: false, ok: res.message, error: '' });
      setMsgForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setMsgStatus({ loading: false, ok: '', error: err.message });
    }
  };

  const handleReviewPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRevUploading(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await apiRequest('/api/reviews/upload', { method: 'POST', body: fd });
      setRevForm((prev) => ({ ...prev, photo_url: res.url }));
    } catch (err) {
      setRevStatus((prev) => ({ ...prev, error: err.message }));
    } finally {
      setRevUploading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setRevStatus({ loading: true, ok: '', error: '' });
    try {
      const res = await apiRequest('/api/reviews', { method: 'POST', body: revForm });
      setRevStatus({ loading: false, ok: res.message, error: '' });
      setRevForm({ guest_name: '', country: '', rating: 5, review_text: '', photo_url: '' });
    } catch (err) {
      setRevStatus({ loading: false, ok: '', error: err.message });
    }
  };

  return (
    <div className="bg-navy text-white">
      <PhotoSection
        image="/images/destinations/galle-fort.jpg"
        overlay="bg-gradient-to-b from-navy-950/84 via-navy/74 to-navy"
        className="pb-16 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="section-label">Get in Touch</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-6xl">
            Contact 3 Ceylon Tours
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/82">
            We are headquartered in Galle, Sri Lanka and happy to answer every question about routes, seasons, hotels, safaris, and private transfers.
          </p>
        </div>
      </PhotoSection>

      {/* Contact Cards + Form */}
      <section className="bg-navy-950 py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-white/15 bg-navy p-6">
              <MapPin className="h-6 w-6 text-gold" />
              <div className="mt-3 text-xs font-semibold uppercase tracking-widest text-gold-light">Location</div>
              <div className="mt-1 font-display text-xl font-bold">{settings?.location || 'Galle, Sri Lanka'}</div>
            </div>
            <div className="rounded-3xl border border-white/15 bg-navy p-6">
              <Phone className="h-6 w-6 text-gold" />
              <div className="mt-3 text-xs font-semibold uppercase tracking-widest text-gold-light">Phone &amp; WhatsApp</div>
              <a
                href={`tel:+${waNum}`}
                className="mt-1 block font-display text-xl font-bold text-white transition hover:text-gold-light"
              >
                {waDisplay}
              </a>
              <a
                href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours!')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/35"
              >
                Open WhatsApp Chat
              </a>
            </div>
            <a
              href={buildMailtoUrl(email, 'Enquiry – 3 Ceylon Tours')}
              className="rounded-3xl border border-white/15 bg-navy p-6 transition hover:border-gold"
            >
              <Mail className="h-6 w-6 text-gold" />
              <div className="mt-3 text-xs font-semibold uppercase tracking-widest text-gold-light">Email</div>
              <div className="mt-1 break-all text-sm font-semibold">{email}</div>
            </a>
            <div className="rounded-3xl border border-white/15 bg-navy p-6">
              <div className="text-xs font-semibold uppercase tracking-widest text-gold-light">Social Profiles</div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold hover:bg-gold hover:text-navy hover:border-gold transition"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  Instagram
                </a>
                <a
                  href={tripadvisorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold hover:bg-gold hover:text-navy hover:border-gold transition"
                >
                  TripAdvisor
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact form */}
            <div className="rounded-3xl border border-gold/30 bg-navy p-7 shadow-luxury lg:col-span-6 sm:p-9">
              <h2 className="font-display text-3xl font-bold text-white">Send Us a Message</h2>
              <p className="mt-2 text-sm text-white/70">Ask anything—we reply promptly via email or WhatsApp.</p>

              {msgStatus.ok && (
                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-sm text-emerald-100">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{msgStatus.ok}</span>
                </div>
              )}
              {msgStatus.error && (
                <div className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/15 p-4 text-sm text-red-100">
                  {msgStatus.error}
                </div>
              )}

              <form onSubmit={submitContact} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    type="text"
                    placeholder="Your Name *"
                    value={msgForm.name}
                    onChange={(e) => setMsgForm({ ...msgForm, name: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={msgForm.email}
                    onChange={(e) => setMsgForm({ ...msgForm, email: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="tel"
                    placeholder="WhatsApp / Telephone"
                    value={msgForm.phone}
                    onChange={(e) => setMsgForm({ ...msgForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Subject"
                    value={msgForm.subject}
                    onChange={(e) => setMsgForm({ ...msgForm, subject: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder="How can we help plan your Sri Lanka journey? *"
                  value={msgForm.message}
                  onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                />
                <button type="submit" disabled={msgStatus.loading} className="btn-luxury-gold w-full">
                  <Send className="h-4 w-4" />
                  {msgStatus.loading ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            </div>

            {/* Galle Google Maps Embed */}
            <div className="overflow-hidden rounded-3xl border border-gold/30 bg-navy shadow-luxury lg:col-span-6">
              <div className="border-b border-white/10 px-6 py-4">
                <h2 className="font-display text-2xl font-bold text-white">Find Us in Galle, Sri Lanka</h2>
                <p className="text-xs text-white/65">Historic coastal base serving all of Sri Lanka</p>
              </div>
              <iframe
                title="3 Ceylon Tours Location – Galle, Sri Lanka"
                src="https://www.google.com/maps?q=Galle,+Sri+Lanka&output=embed"
                className="h-[420px] w-full border-0 grayscale-[20%] contrast-[1.05]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Guest Review Submission Section */}
      {settings?.reviews_enabled !== false && (
        <section id="reviews" className="border-t border-gold/20 bg-white py-20 text-navy">
          <div className="mx-auto max-w-5xl px-6 lg:px-8">
            <div className="text-center">
              <span className="section-label-left justify-center text-gold-dark">Share Your Story</span>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                Leave a Guest Review
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">
                Travelled with 3 Ceylon Tours? We would be honoured to hear your thoughts. Reviews are moderated by our team before appearing publicly.
              </p>
            </div>

            <div className="mt-10 rounded-3xl border border-navy/10 bg-navy p-7 text-white shadow-luxury sm:p-10">
              {revStatus.ok && (
                <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-sm text-emerald-100">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{revStatus.ok}</span>
                </div>
              )}
              {revStatus.error && (
                <div className="mb-6 rounded-2xl border border-red-400/40 bg-red-500/15 p-4 text-sm text-red-100">
                  {revStatus.error}
                </div>
              )}

              <form onSubmit={submitReview} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    type="text"
                    placeholder="Your Name *"
                    value={revForm.guest_name}
                    onChange={(e) => setRevForm({ ...revForm, guest_name: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Country (e.g. Germany, UK, Australia)"
                    value={revForm.country}
                    onChange={(e) => setRevForm({ ...revForm, country: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-gold-light">
                    Your Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevForm({ ...revForm, rating: star })}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          className={`h-7 w-7 ${star <= revForm.rating ? 'fill-gold text-gold' : 'text-white/30'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  required
                  minLength={10}
                  rows={4}
                  placeholder="Share your authentic experience travelling with 3 Ceylon Tours *"
                  value={revForm.review_text}
                  onChange={(e) => setRevForm({ ...revForm, review_text: e.target.value })}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:border-gold">
                    <Upload className="h-4 w-4" />
                    {revUploading ? 'Uploading…' : 'Optional Photo'}
                    <input type="file" accept="image/*" onChange={handleReviewPhoto} className="hidden" />
                  </label>
                  {revForm.photo_url && (
                    <img
                      src={revForm.photo_url}
                      alt="Uploaded review preview"
                      className="h-12 w-12 rounded-xl border border-gold/40 object-cover"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button type="submit" disabled={revStatus.loading} className="btn-luxury-gold">
                    <Send className="h-4 w-4" />
                    {revStatus.loading ? 'Submitting…' : 'Submit Review'}
                  </button>
                  <a
                    href={tripadvisorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-luxury-outline"
                  >
                    Visit Us on TripAdvisor
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </form>
            </div>

            {reviews.length > 0 && (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-3xl border border-navy/10 bg-slate-50 p-6 shadow-card">
                    <div className="flex items-center gap-1 text-gold-dark">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-gold text-gold' : 'text-slate-300'}`} />
                      ))}
                    </div>
                    <p className="mt-3 text-sm italic leading-relaxed text-slate-700">“{r.review_text}”</p>
                    <div className="mt-4 text-sm font-bold text-navy">{r.guest_name}</div>
                    <div className="text-xs text-slate-500">{r.country}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
