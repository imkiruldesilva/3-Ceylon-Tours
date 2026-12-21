import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, X, Save, MapPin } from 'lucide-react';
import { apiRequest } from '../../lib/api';

const CATEGORIES = ['Cultural & Historical', 'Hill Country', 'Beach Destinations', 'Wildlife & Nature'];

const EMPTY_FORM = {
  name: '',
  category: 'Cultural & Historical',
  region: '',
  short_description: '',
  detailed_description: '',
  image_url: '',
  activitiesText: '',
  best_time: '',
  latitude: 7.8731,
  longitude: 80.7718,
  elevation_m: 100,
  recommended_hours: 5,
  is_popular: false,
  is_published: true,
  sort_order: 25,
};

export function AdminDestinationsPanel({ onContentChanged }) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const data = await apiRequest('/api/admin/destinations');
    setItems(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startCreate = () => {
    setEditing('new');
    setForm(EMPTY_FORM);
    setMsg('');
  };

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({
      ...item,
      activitiesText: (item.activities || []).join(', '),
    });
    setMsg('');
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('files', file);
      const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
      setForm((prev) => ({ ...prev, image_url: res.url }));
    } catch (err) {
      setMsg(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const payload = {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        elevation_m: Number(form.elevation_m || 0),
        recommended_hours: Number(form.recommended_hours || 5),
        sort_order: Number(form.sort_order || 99),
        activities: form.activitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editing === 'new') {
        await apiRequest('/api/admin/destinations', { method: 'POST', body: payload });
        setMsg('Destination added successfully.');
      } else {
        await apiRequest(`/api/admin/destinations/${editing}`, { method: 'PUT', body: payload });
        setMsg('Destination updated successfully.');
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

  const togglePublish = async (item) => {
    await apiRequest(`/api/admin/destinations/${item.id}`, {
      method: 'PUT',
      body: { is_published: !item.is_published },
    });
    await load();
    onContentChanged?.();
  };

  const removeItem = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    await apiRequest(`/api/admin/destinations/${item.id}`, { method: 'DELETE' });
    await load();
    onContentChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Destination Management</h2>
          <p className="text-sm text-white/60">Manage locations, real coordinates, descriptions, and photographs.</p>
        </div>
        <button type="button" onClick={startCreate} className="btn-luxury-gold py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Add Destination
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-sm text-gold-light">{msg}</div>
      )}

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl border border-gold/35 bg-navy p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-white">
              {editing === 'new' ? 'New Destination' : `Edit ${form.name}`}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-white/60 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <input required placeholder="Location Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-white/20 bg-navy-800 px-4 py-2.5 text-sm text-white">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input placeholder="Region / District" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <label className="text-[11px] text-white/60">Latitude *</label>
              <input required type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="text-[11px] text-white/60">Longitude *</label>
              <input required type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="text-[11px] text-white/60">Elevation (m)</label>
              <input type="number" value={form.elevation_m} onChange={(e) => setForm({ ...form, elevation_m: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="text-[11px] text-white/60">Sort Order</label>
              <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            </div>
          </div>

          <textarea required rows={2} placeholder="Short Description *" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          <textarea rows={3} placeholder="Detailed Information" value={form.detailed_description} onChange={(e) => setForm({ ...form, detailed_description: e.target.value })} className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input placeholder="Activities (comma-separated)" value={form.activitiesText} onChange={(e) => setForm({ ...form, activitiesText: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <input placeholder="Best Time to Visit" value={form.best_time} onChange={(e) => setForm({ ...form, best_time: e.target.value })} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <input required placeholder="Image URL or upload →" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="flex-1 min-w-[220px] rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-xs font-semibold text-gold-light hover:bg-gold hover:text-navy">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading…' : 'Upload Photo'}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            {form.image_url && <img src={form.image_url} alt="preview" className="h-12 w-16 rounded-lg object-cover border border-white/20" />}
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-white/85">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(form.is_popular)} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} />
              Feature in Popular Destinations
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
              Published on Public Site
            </label>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-luxury-gold py-2.5 text-xs">
              <Save className="h-4 w-4" />
              {saving ? 'Saving…' : 'Save Destination'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="btn-luxury-outline py-2.5 text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className={`flex flex-col overflow-hidden rounded-2xl border bg-navy ${item.is_published ? 'border-white/15' : 'border-amber-500/40 opacity-75'}`}>
            <div className="relative h-36">
              <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
              <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                <span className="rounded-full bg-navy/85 px-2.5 py-0.5 text-[10px] font-semibold text-gold-light">{item.category}</span>
                {!item.is_published && <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-navy">Hidden</span>}
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="font-display text-lg font-bold text-white">{item.name}</h3>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/55">
                  <MapPin className="h-3 w-3 text-gold" />
                  {item.latitude.toFixed(3)}, {item.longitude.toFixed(3)} · {item.elevation_m}m
                </p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button type="button" onClick={() => startEdit(item)} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-white/20 py-1.5 text-xs hover:border-gold hover:text-gold-light">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button type="button" onClick={() => togglePublish(item)} className="rounded-lg border border-white/20 p-1.5 hover:border-gold" title={item.is_published ? 'Hide' : 'Publish'}>
                  {item.is_published ? <Eye className="h-4 w-4 text-emerald-300" /> : <EyeOff className="h-4 w-4 text-amber-300" />}
                </button>
                <button type="button" onClick={() => removeItem(item)} className="rounded-lg border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/20" title="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
