import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Upload, X, Save, Eye, EyeOff } from 'lucide-react';
import { apiRequest } from '../../lib/api';

const EMPTY_TOUR = {
  title: '',
  subtitle: '',
  category: 'Signature',
  duration_days: 5,
  duration_label: '5 Days / 4 Nights',
  starting_location: 'Colombo Airport',
  ending_location: 'Colombo Airport',
  description: '',
  main_image_url: '',
  gallery_urls: [],
  highlightsText: '',
  includedText: '',
  excludedText: '',
  price_mode: 'quote',
  price_from: '',
  currency: 'USD',
  is_featured: false,
  is_published: true,
  sort_order: 10,
  days: [],
};

const EMPTY_DAY = (n) => ({
  day_number: n,
  heading: '',
  description: '',
  destinationsText: '',
  activitiesText: '',
  image_url: '',
  overnight_location: '',
  distance_km: '',
  duration_text: '',
});

export function AdminToursPanel({ onContentChanged }) {
  const [tours, setTours] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TOUR);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const data = await apiRequest('/api/admin/tours');
    setTours(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startCreate = () => {
    setEditing('new');
    setForm({ ...EMPTY_TOUR, days: [EMPTY_DAY(1)] });
    setMsg('');
  };

  const startEdit = (t) => {
    setEditing(t.id);
    setForm({
      ...t,
      gallery_urls: Array.isArray(t.gallery_urls) ? t.gallery_urls : [],
      highlightsText: (t.highlights || []).join('\n'),
      includedText: (t.included_services || []).join('\n'),
      excludedText: (t.excluded_services || []).join('\n'),
      days: (t.days || []).map((d) => ({
        ...d,
        destinationsText: (d.destinations || []).join(', '),
        activitiesText: (d.activities || []).join(', '),
      })),
    });
    setMsg('');
  };

  const uploadSingle = async (file, onDone) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('files', file);
    const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
    onDone(res.url);
  };

  const uploadTourGallery = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
    setForm((prev) => ({
      ...prev,
      gallery_urls: [...(prev.gallery_urls || []), ...(res.urls || [])],
    }));
    e.target.value = '';
  };

  const updateDay = (idx, field, value) => {
    setForm((prev) => {
      const days = [...prev.days];
      days[idx] = { ...days[idx], [field]: value };
      return { ...prev, days };
    });
  };

  const moveDay = (idx, delta) => {
    setForm((prev) => {
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= prev.days.length) return prev;
      const days = [...prev.days];
      const [moved] = days.splice(idx, 1);
      days.splice(nextIdx, 0, moved);
      return { ...prev, days: days.map((d, i) => ({ ...d, day_number: i + 1 })) };
    });
  };

  const removeDay = (idx) => {
    setForm((prev) => ({
      ...prev,
      days: prev.days.filter((_, i) => i !== idx).map((d, i) => ({ ...d, day_number: i + 1 })),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const payload = {
        ...form,
        duration_days: Number(form.duration_days || form.days.length || 1),
        highlights: form.highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
        included_services: form.includedText.split('\n').map((s) => s.trim()).filter(Boolean),
        excluded_services: form.excludedText.split('\n').map((s) => s.trim()).filter(Boolean),
        days: form.days.map((d, i) => ({
          day_number: i + 1,
          heading: d.heading,
          description: d.description,
          destinations: (d.destinationsText || '').split(',').map((s) => s.trim()).filter(Boolean),
          activities: (d.activitiesText || '').split(',').map((s) => s.trim()).filter(Boolean),
          image_url: d.image_url || '',
          overnight_location: d.overnight_location || '',
          distance_km: d.distance_km === '' ? null : Number(d.distance_km),
          duration_text: d.duration_text || '',
        })),
      };
      if (editing === 'new') {
        await apiRequest('/api/admin/tours', { method: 'POST', body: payload });
        setMsg('Tour created with day-by-day itinerary.');
      } else {
        await apiRequest(`/api/admin/tours/${editing}`, { method: 'PUT', body: payload });
        setMsg('Tour & itinerary updated.');
      }
      setEditing(null);
      await load();
      onContentChanged?.();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (t) => {
    await apiRequest(`/api/admin/tours/${t.id}`, { method: 'PUT', body: { is_published: !t.is_published } });
    await load();
    onContentChanged?.();
  };

  const removeTour = async (t) => {
    if (!window.confirm(`Delete tour "${t.title}"?`)) return;
    await apiRequest(`/api/admin/tours/${t.id}`, { method: 'DELETE' });
    await load();
    onContentChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Tour &amp; Itinerary Management</h2>
          <p className="text-sm text-white/60">Create unlimited tours and add, edit, upload photos, and reorder itinerary days.</p>
        </div>
        <button type="button" onClick={startCreate} className="btn-luxury-gold py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Create New Tour
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-sm text-gold-light">{msg}</div>
      )}

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl border border-gold/35 bg-navy p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-white">
              {editing === 'new' ? 'Create New Tour' : `Edit: ${form.title}`}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-white/60 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input required placeholder="Tour Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Category (e.g. Signature, Wildlife)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Duration Label (e.g. 8 Days / 7 Nights)" value={form.duration_label} onChange={(e) => setForm({ ...form, duration_label: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Starting Location" value={form.starting_location} onChange={(e) => setForm({ ...form, starting_location: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Ending Location" value={form.ending_location} onChange={(e) => setForm({ ...form, ending_location: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          </div>

          <textarea required rows={3} placeholder="Tour Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />

          <div className="flex flex-wrap items-center gap-3">
            <input required placeholder="Main Image URL or upload →" value={form.main_image_url} onChange={(e) => setForm({ ...form, main_image_url: e.target.value })} className="flex-1 min-w-[220px] rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-xs font-semibold text-gold-light hover:bg-gold hover:text-navy">
              <Upload className="h-4 w-4" />
              Upload Main Photo
              <input type="file" accept="image/*" onChange={(e) => uploadSingle(e.target.files?.[0], (url) => setForm((p) => ({ ...p, main_image_url: url })))} className="hidden" />
            </label>
          </div>

          {/* Tour Gallery Photographs */}
          <div className="space-y-2 rounded-xl border border-white/15 bg-white/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-light">Tour Gallery Photographs ({(form.gallery_urls || []).length})</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-light hover:bg-gold hover:text-navy">
                <Plus className="h-3.5 w-3.5" /> Add Gallery Photos
                <input type="file" multiple accept="image/*" onChange={uploadTourGallery} className="hidden" />
              </label>
            </div>
            {(form.gallery_urls || []).length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {form.gallery_urls.map((gUrl, gi) => (
                  <div key={gUrl + gi} className="group relative overflow-hidden rounded-lg border border-white/15">
                    <img src={gUrl} alt={`Tour gallery ${gi + 1}`} className="h-16 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, gallery_urls: p.gallery_urls.filter((_, idx) => idx !== gi) }))}
                      className="absolute right-1 top-1 rounded-full bg-red-600/90 p-0.5 text-white opacity-0 transition group-hover:opacity-100"
                      aria-label="Remove gallery photo"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <select value={form.price_mode} onChange={(e) => setForm({ ...form, price_mode: e.target.value })} className="rounded-xl border border-white/20 bg-navy-800 px-4 py-2.5 text-sm text-white">
              <option value="quote">Request-a-Quote Mode</option>
              <option value="fixed">Show Starting Price</option>
            </select>
            <input type="number" placeholder="Price From (optional)" value={form.price_from ?? ''} onChange={(e) => setForm({ ...form, price_from: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Currency (USD/EUR/GBP)" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-[11px] text-white/60">Highlights (one per line)</label>
              <textarea rows={3} value={form.highlightsText} onChange={(e) => setForm({ ...form, highlightsText: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-[11px] text-white/60">Included (one per line)</label>
              <textarea rows={3} value={form.includedText} onChange={(e) => setForm({ ...form, includedText: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-[11px] text-white/60">Excluded (one per line)</label>
              <textarea rows={3} value={form.excludedText} onChange={(e) => setForm({ ...form, excludedText: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white" />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-white/85">
            <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(form.is_featured)} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured on Homepage</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published</label>
          </div>

          {/* Unlimited Day-by-Day Itinerary Builder */}
          <div className="space-y-4 border-t border-white/15 pt-5">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-lg font-bold text-gold-light">
                Day-by-Day Itinerary ({form.days.length} Days)
              </h4>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, days: [...p.days, EMPTY_DAY(p.days.length + 1)] }))}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-3.5 py-1.5 text-xs font-semibold text-gold-light hover:bg-gold hover:text-navy"
              >
                <Plus className="h-3.5 w-3.5" /> Add Day
              </button>
            </div>

            {form.days.map((day, idx) => (
              <div key={idx} className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-gold px-3 py-0.5 text-[11px] font-bold text-navy">
                    DAY {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveDay(idx, -1)} disabled={idx === 0} className="rounded p-1 hover:bg-white/10 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" onClick={() => moveDay(idx, 1)} disabled={idx === form.days.length - 1} className="rounded p-1 hover:bg-white/10 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" onClick={() => removeDay(idx)} className="rounded p-1 text-red-300 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input required placeholder="Day Heading (e.g. Sigiriya / Dambulla)" value={day.heading} onChange={(e) => updateDay(idx, 'heading', e.target.value)} className="rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                  <input placeholder="Overnight Location" value={day.overnight_location} onChange={(e) => updateDay(idx, 'overnight_location', e.target.value)} className="rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                  <input placeholder="Destinations (comma-separated)" value={day.destinationsText || ''} onChange={(e) => updateDay(idx, 'destinationsText', e.target.value)} className="rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                  <input placeholder="Activities (comma-separated)" value={day.activitiesText || ''} onChange={(e) => updateDay(idx, 'activitiesText', e.target.value)} className="rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                  <input type="number" placeholder="Distance (km, optional)" value={day.distance_km ?? ''} onChange={(e) => updateDay(idx, 'distance_km', e.target.value)} className="rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                  <input placeholder="Est. Duration (e.g. 3 hr 15 min)" value={day.duration_text || ''} onChange={(e) => updateDay(idx, 'duration_text', e.target.value)} className="rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                </div>
                <textarea rows={2} placeholder="Day Description" value={day.description} onChange={(e) => updateDay(idx, 'description', e.target.value)} className="w-full rounded-lg border border-white/20 bg-navy-900 px-3 py-2 text-xs text-white" />
                <div className="flex flex-wrap items-center gap-2">
                  <input placeholder="Day Photo URL or upload →" value={day.image_url || ''} onChange={(e) => updateDay(idx, 'image_url', e.target.value)} className="flex-1 min-w-[200px] rounded-lg border border-white/20 bg-navy-900 px-3 py-1.5 text-xs text-white" />
                  <label className="cursor-pointer rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-[11px] text-gold-light hover:bg-gold hover:text-navy">
                    Upload
                    <input type="file" accept="image/*" onChange={(e) => uploadSingle(e.target.files?.[0], (url) => updateDay(idx, 'image_url', url))} className="hidden" />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-luxury-gold py-2.5 text-xs">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Tour…' : 'Save Tour & Itinerary'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn-luxury-outline py-2.5 text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {tours.map((t) => (
          <div key={t.id} className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-navy p-4 sm:flex-row sm:items-center">
            <img src={t.main_image_url} alt={t.title} className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-36" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-light">{t.duration_label}</span>
                <span className="text-[11px] text-white/60">{t.category}</span>
                {t.is_featured && <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-200">Featured</span>}
                {!t.is_published && <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">Hidden</span>}
              </div>
              <h3 className="mt-1 truncate font-display text-xl font-bold text-white">{t.title}</h3>
              <p className="text-xs text-white/60">{t.days?.length || 0} itinerary days · {t.starting_location} → {t.ending_location}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => startEdit(t)} className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-2 text-xs hover:border-gold hover:text-gold-light"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button type="button" onClick={() => togglePublish(t)} className="rounded-lg border border-white/20 p-2 hover:border-gold">{t.is_published ? <Eye className="h-4 w-4 text-emerald-300" /> : <EyeOff className="h-4 w-4 text-amber-300" />}</button>
              <button type="button" onClick={() => removeTour(t)} className="rounded-lg border border-red-400/30 p-2 text-red-300 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
