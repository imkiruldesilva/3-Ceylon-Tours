import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Compass, ArrowRight, Heart, ShieldCheck, Globe2, Sparkles } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { PhotoSection, ScrollReveal } from '../components/ScrollReveal';
import { buildMailtoUrl, buildWhatsAppUrl } from '../lib/api';

export function AboutPage() {
  const { settings } = useSite();
  const about = settings?.about_content || {};
  const waNum = settings?.whatsapp_number || '94764029705';
  const waDisplay = settings?.whatsapp_display || '+94 76 402 9705';
  const email = settings?.email || 'Info3ceylontours@gmail.com';

  return (
    <div className="bg-navy text-white">
      {/* Page Hero */}
      <PhotoSection
        image="/images/destinations/galle-fort.jpg"
        overlay="bg-gradient-to-b from-navy-950/80 via-navy/75 to-navy"
        className="pb-24 pt-36 lg:pt-44"
      >
        <div className="mx-auto max-w-4xl px-6 text-center">
          <span className="section-label">About 3 Ceylon Tours</span>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-6xl">
            {about.hero_title || 'Our Story & Passion for Sri Lanka'}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg font-light text-white/85">
            {about.hero_subtitle || 'Thoughtful hospitality rooted in Galle on Sri Lanka’s storied southern coast.'}
          </p>
        </div>
      </PhotoSection>

      {/* Introduction & Story */}
      <section className="bg-white py-20 text-navy lg:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:px-8">
          <ScrollReveal className="lg:col-span-6">
            <span className="section-label-left text-gold-dark">Who We Are</span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Personal Travel Crafting From Galle, Sri Lanka
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-700">
              {about.intro ||
                '3 Ceylon Tours is a dedicated Sri Lankan travel company headquartered in Galle, created to introduce international guests to the true warmth, diversity, and natural wonder of our island home.'}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {about.story}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/tailor-made" className="btn-luxury-navy">
                Plan Your Dream Tour
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours! I would love to learn more about your tours.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-navy/25 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-navy transition hover:border-navy hover:bg-navy hover:text-white"
              >
                <Phone className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.12} className="grid grid-cols-2 gap-4 lg:col-span-6">
            <img
              src="/images/destinations/sigiriya.jpg"
              alt="Sigiriya Rock Fortress in Sri Lanka"
              className="h-64 w-full rounded-3xl object-cover shadow-card sm:h-72"
            />
            <img
              src="/images/hero/hero-tea.jpg"
              alt="Ceylon tea plantations in Sri Lanka's hill country"
              className="mt-8 h-64 w-full rounded-3xl object-cover shadow-card sm:h-72"
            />
          </ScrollReveal>
        </div>
      </section>

      {/* Passion & Commitment */}
      <PhotoSection
        image="/images/hero/hero-coast.jpg"
        overlay="bg-gradient-to-br from-navy-950/92 via-navy/86 to-navy-950/94"
        className="py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 md:grid-cols-2 lg:px-8">
          <ScrollReveal className="glass-card-dark rounded-3xl p-8 sm:p-10">
            <Sparkles className="h-8 w-8 text-gold-light" />
            <h2 className="mt-5 font-display text-3xl font-bold text-white">Our Passion for Sri Lanka</h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">
              {about.passion}
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="glass-card-dark rounded-3xl p-8 sm:p-10">
            <Heart className="h-8 w-8 text-gold-light" />
            <h2 className="mt-5 font-display text-3xl font-bold text-white">Our Commitment to Guests</h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">
              {about.commitment}
            </p>
          </ScrollReveal>
        </div>
      </PhotoSection>

      {/* Our Travel Experiences */}
      <section className="bg-white py-20 text-navy lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <ScrollReveal className="text-center">
            <span className="section-label-left justify-center text-gold-dark">What We Craft</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy sm:text-5xl">
              Our Travel Experiences
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
              Every journey blends authentic cultural connection, unhurried scenic beauty, and thoughtful private logistics.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: 'Cultural Heritage & Royal Cities',
                desc: 'Explore Sigiriya, Dambulla, Anuradhapura, Polonnaruwa, Kandy, and the historic ramparts of Galle Fort.',
                img: '/images/destinations/polonnaruwa.jpg',
              },
              {
                title: 'Highland Railways & Tea Trails',
                desc: 'Wind through cloud forests and Ceylon tea gardens from Nuwara Eliya and Haputale to Ella’s Nine Arch Bridge.',
                img: '/images/destinations/ella.jpg',
              },
              {
                title: 'Wildlife Safaris & Coastal Calm',
                desc: 'Track elephants and leopards in Yala, Udawalawe, or Wilpattu before unwinding along Mirissa and Unawatuna.',
                img: '/images/destinations/yala.jpg',
              },
            ].map((exp, idx) => (
              <ScrollReveal key={exp.title} delay={idx * 0.08}>
                <div className="group overflow-hidden rounded-3xl bg-navy text-white shadow-card">
                  <div className="h-56 overflow-hidden">
                    <img
                      src={exp.img}
                      alt={exp.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-2xl font-bold">{exp.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">{exp.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-navy py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <ScrollReveal className="text-center">
            <span className="section-label">Our Approach</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
              Why Choose 3 Ceylon Tours?
            </h2>
          </ScrollReveal>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(about.why_choose || []).map((item, idx) => {
              const Icon = [Compass, Globe2, ShieldCheck, Heart][idx % 4];
              return (
                <ScrollReveal key={item.title} delay={idx * 0.07}>
                  <div className="flex h-full flex-col rounded-3xl border border-gold/25 bg-white/5 p-7 backdrop-blur-md">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold-light border border-gold/35">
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
      </section>

      {/* Contact Strip */}
      <section className="border-t border-gold/20 bg-navy-950 py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-6 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
            <MapPin className="mx-auto h-6 w-6 text-gold" />
            <div className="mt-3 text-xs uppercase tracking-widest text-gold-light">Location</div>
            <div className="mt-1 font-semibold">{settings?.location || 'Galle, Sri Lanka'}</div>
          </div>
          <a
            href={buildWhatsAppUrl(waNum, 'Hello 3 Ceylon Tours!')}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center transition hover:border-gold"
          >
            <Phone className="mx-auto h-6 w-6 text-gold" />
            <div className="mt-3 text-xs uppercase tracking-widest text-gold-light">WhatsApp</div>
            <div className="mt-1 font-semibold">{waDisplay}</div>
          </a>
          <a
            href={buildMailtoUrl(email, 'Hello 3 Ceylon Tours')}
            className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center transition hover:border-gold"
          >
            <Mail className="mx-auto h-6 w-6 text-gold" />
            <div className="mt-3 text-xs uppercase tracking-widest text-gold-light">Email</div>
            <div className="mt-1 break-all text-sm font-semibold">{email}</div>
          </a>
        </div>
      </section>
    </div>
  );
}
