import { useState, useEffect } from 'react';
import { Save, Snowflake, Upload, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';

const SECTION_LABELS = {
  hero: 'Hero Showcase',
  welcome: 'Welcome to 3 Ceylon Tours',
  destinations: 'Popular Destinations',
  tours: 'Featured Tours',
  whyUs: 'Why Travel With Us',
  tailorMade: 'Create My Dream Trip',
  experiences: 'Sri Lankan Experiences',
  reviews: 'Guest Reviews & TripAdvisor',
  instagram: 'Instagram Gallery',
  contact: 'Contact & Booking Callout',
};

export function AdminSettingsPanel({ onContentChanged }) {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/settings').then(setSettings);
  }, []);

  if (!settings) {
    return <div className="p-8 text-sm text-white/60">Loading settings…</div>;
  }

  const update = (key, val) => setSettings((prev) => ({ ...prev, [key]: val }));
  const updateNested = (parent, key, val) =>
    setSettings((prev) => ({ ...prev, [parent]: { ...(prev[parent] || {}), [key]: val } }));

  const uploadHeroImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('files', file);
    const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
    update('hero_images', [...(settings.hero_images || []), res.url]);
  };

  const uploadBackground = async (bgKey, file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('files', file);
    const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
    updateNested('section_backgrounds', bgKey, res.url);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await apiRequest('/api/admin/settings', { method: 'PUT', body: settings });
      setSettings(res.settings);
      setMsg('Settings & content saved! Public website updated immediately.');
      onContentChanged?.();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Website, Seasonal &amp; Content Settings</h2>
          <p className="text-sm text-white/60">All updates reflect instantly on the live public website.</p>
        </div>
        <button type="submit" disabled={saving} className="btn-luxury-gold py-2.5 text-xs">
          <Save className="h-4 w-4" />
          {saving ? 'Saving…' : 'Save All Changes'}
        </button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {msg}
        </div>
      )}

      {/* SEASONAL & DECEMBER SNOWFALL CONTROLS */}
      <div className="rounded-2xl border border-sky-400/35 bg-navy p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Snowflake className="h-5 w-5 text-sky-300" />
            <h3 className="font-display text-xl font-bold text-white">Seasonal &amp; December Snowfall Controls</h3>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${settings.seasonal?.active ? 'bg-sky-400/20 text-sky-200 border border-sky-300/40' : 'bg-white/10 text-white/60'}`}>
            Snowfall Currently: {settings.seasonal?.active ? 'ACTIVE' : 'OFF'}
            {settings.seasonal?.isDecember ? ' (December Detected)' : ''}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { value: 'auto', label: 'Auto (December Only)', desc: 'Turns ON automatically every December and stops outside December.' },
            { value: 'on', label: 'Manual Force ON', desc: 'Enable gentle snowfall across the public site at any time.' },
            { value: 'off', label: 'Manual Force OFF', desc: 'Disable snowfall even during December.' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update('snowfall_mode', opt.value)}
              className={`rounded-xl border p-4 text-left transition ${
                settings.snowfall_mode === opt.value
                  ? 'border-sky-300 bg-sky-400/15 text-white'
                  : 'border-white/15 bg-white/5 text-white/75 hover:border-white/35'
              }`}
            >
              <div className="text-sm font-bold">{opt.label}</div>
              <p className="mt-1 text-xs opacity-75">{opt.desc}</p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 p-4 text-sm cursor-pointer">
            <span>Christmas Decoration Theme (Garland Ribbon)</span>
            <input type="checkbox" checked={Boolean(settings.christmas_theme)} onChange={(e) => update('christmas_theme', e.target.checked)} className="h-4 w-4 accent-gold" />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 p-4 text-sm cursor-pointer">
            <span>Seasonal Promotional Banner</span>
            <input type="checkbox" checked={Boolean(settings.seasonal_banner_enabled)} onChange={(e) => update('seasonal_banner_enabled', e.target.checked)} className="h-4 w-4 accent-gold" />
          </label>
        </div>
        <input
          value={settings.seasonal_banner_text || ''}
          onChange={(e) => update('seasonal_banner_text', e.target.value)}
          placeholder="Seasonal banner announcement text..."
          className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white"
        />
      </div>

      {/* SITE MODE & SECTION VISIBILITY */}
      <div className="rounded-2xl border border-white/15 bg-navy p-6 space-y-5">
        <h3 className="font-display text-xl font-bold text-white">Website Controls &amp; Section Visibility</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex items-center justify-between rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm cursor-pointer">
            <span>Maintenance Mode (Pause Public Site)</span>
            <input type="checkbox" checked={Boolean(settings.maintenance_mode)} onChange={(e) => update('maintenance_mode', e.target.checked)} className="h-4 w-4 accent-amber-400" />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 p-4 text-sm cursor-pointer">
            <span>Public Guest Reviews Enabled</span>
            <input type="checkbox" checked={settings.reviews_enabled !== false} onChange={(e) => update('reviews_enabled', e.target.checked)} className="h-4 w-4 accent-gold" />
          </label>
        </div>
        {settings.maintenance_mode && (
          <input value={settings.maintenance_message || ''} onChange={(e) => update('maintenance_message', e.target.value)} placeholder="Maintenance notice message..." className="w-full rounded-xl border border-amber-400/30 bg-white/10 px-4 py-2.5 text-sm text-white" />
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Object.entries(SECTION_LABELS).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sections?.[key] !== false}
                onChange={(e) => updateNested('sections', key, e.target.checked)}
                className="accent-gold"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* HERO & HOMEPAGE COPY */}
      <div className="rounded-2xl border border-white/15 bg-navy p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-white">Homepage Hero &amp; Welcome Content</h3>
        <input value={settings.hero_heading || ''} onChange={(e) => update('hero_heading', e.target.value)} placeholder="Hero Heading" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <input value={settings.hero_subheading || ''} onChange={(e) => update('hero_subheading', e.target.value)} placeholder="Hero Subheading" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gold-light">Hero Slideshow Photos</span>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs text-gold-light hover:bg-gold hover:text-navy">
              <Plus className="h-3.5 w-3.5" /> Upload Slide
              <input type="file" accept="image/*" onChange={uploadHeroImage} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(settings.hero_images || []).map((url, idx) => (
              <div key={url + idx} className="group relative overflow-hidden rounded-xl border border-white/20">
                <img src={url} alt={`Hero ${idx + 1}`} className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => update('hero_images', settings.hero_images.filter((_, i) => i !== idx))}
                  className="absolute right-1.5 top-1.5 rounded-full bg-red-600/90 p-1 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-2">
          <input value={settings.welcome_title || ''} onChange={(e) => update('welcome_title', e.target.value)} placeholder="Welcome Title" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <input value={settings.welcome_subtitle || ''} onChange={(e) => update('welcome_subtitle', e.target.value)} placeholder="Welcome Subtitle" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        </div>
        <textarea rows={3} value={settings.welcome_body || ''} onChange={(e) => update('welcome_body', e.target.value)} placeholder="Welcome Body" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />

        <div className="pt-2">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-gold-light">Section Background Images</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {['welcome', 'why_us', 'tailor_made', 'experiences', 'reviews', 'contact'].map((bgKey) => (
              <div key={bgKey} className="overflow-hidden rounded-xl border border-white/15 bg-white/5 p-2 text-center">
                {settings.section_backgrounds?.[bgKey] && (
                  <img src={settings.section_backgrounds[bgKey]} alt={bgKey} className="mb-1.5 h-16 w-full rounded-lg object-cover" />
                )}
                <div className="text-[10px] uppercase tracking-wider text-white/70">{bgKey.replace('_', ' ')}</div>
                <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] text-gold-light hover:underline">
                  <Upload className="h-3 w-3" /> Change
                  <input type="file" accept="image/*" onChange={(e) => uploadBackground(bgKey, e.target.files?.[0])} className="hidden" />
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ABOUT US CONTENT */}
      <div className="rounded-2xl border border-white/15 bg-navy p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-white">About Us Page Content</h3>
        <input value={settings.about_content?.hero_title || ''} onChange={(e) => updateNested('about_content', 'hero_title', e.target.value)} placeholder="About Hero Title" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <textarea rows={2} value={settings.about_content?.intro || ''} onChange={(e) => updateNested('about_content', 'intro', e.target.value)} placeholder="Introduction" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <textarea rows={3} value={settings.about_content?.story || ''} onChange={(e) => updateNested('about_content', 'story', e.target.value)} placeholder="Our Story" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <textarea rows={2} value={settings.about_content?.passion || ''} onChange={(e) => updateNested('about_content', 'passion', e.target.value)} placeholder="Our Passion" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <textarea rows={2} value={settings.about_content?.commitment || ''} onChange={(e) => updateNested('about_content', 'commitment', e.target.value)} placeholder="Our Commitment" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
      </div>

      {/* BUSINESS DETAILS, SOCIAL LINKS & FOOTER */}
      <div className="rounded-2xl border border-white/15 bg-navy p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-white">Contact Details, Social Links &amp; Footer</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input value={settings.location || ''} onChange={(e) => update('location', e.target.value)} placeholder="Location" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <input value={settings.email || ''} onChange={(e) => update('email', e.target.value)} placeholder="Business Email" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <input value={settings.whatsapp_display || ''} onChange={(e) => update('whatsapp_display', e.target.value)} placeholder="WhatsApp Display (+94 76 402 9705)" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <input value={settings.whatsapp_number || ''} onChange={(e) => update('whatsapp_number', e.target.value)} placeholder="WhatsApp Number Digits (94764029705)" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <input value={settings.instagram_url || ''} onChange={(e) => update('instagram_url', e.target.value)} placeholder="Instagram URL" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <input value={settings.tripadvisor_url || ''} onChange={(e) => update('tripadvisor_url', e.target.value)} placeholder="TripAdvisor URL" className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        </div>
        <textarea rows={2} value={settings.footer_description || ''} onChange={(e) => update('footer_description', e.target.value)} placeholder="Footer description" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
        <input value={settings.footer_copyright || ''} onChange={(e) => update('footer_copyright', e.target.value)} placeholder="Footer copyright" className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
      </div>

      <button type="submit" disabled={saving} className="btn-luxury-gold">
        <Save className="h-4 w-4" />
        {saving ? 'Saving…' : 'Save All Changes'}
      </button>
    </form>
  );
}
