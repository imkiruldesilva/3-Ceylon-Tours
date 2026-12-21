import { useState, useEffect, useCallback } from 'react';
import { Upload, Trash2, Eye, EyeOff, Star, Instagram, Pencil, Save, X } from 'lucide-react';
import { apiRequest } from '../../lib/api';

const CATEGORIES = [
  'Beaches', 'Wildlife', 'Mountains', 'Cultural Heritage', 'Adventure',
  'Sri Lankan Food', 'Waterfalls', 'Tea Plantations', 'Hotels and Experiences',
];

export function AdminGalleryPanel({ onContentChanged }) {
  const [images, setImages] = useState([]);
  const [uploadCategory, setUploadCategory] = useState('Beaches');
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const data = await apiRequest('/api/admin/gallery');
    setImages(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMultiUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setMsg('');
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
      for (const [i, url] of res.urls.entries()) {
        const cleanTitle = (files[i]?.name || 'Sri Lanka Highlight').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        await apiRequest('/api/admin/gallery', {
          method: 'POST',
          body: { title: cleanTitle, category: uploadCategory, image_url: url, is_published: true },
        });
      }
      setMsg(`Uploaded ${res.urls.length} image(s) into "${uploadCategory}".`);
      await load();
      onContentChanged?.();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const quickToggle = async (img, field) => {
    await apiRequest(`/api/admin/gallery/${img.id}`, { method: 'PUT', body: { [field]: !img[field] } });
    await load();
    onContentChanged?.();
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    await apiRequest(`/api/admin/gallery/${editing.id}`, { method: 'PUT', body: editing });
    setEditing(null);
    setMsg('Image details updated.');
    await load();
    onContentChanged?.();
  };

  const remove = async (img) => {
    if (!window.confirm(`Delete "${img.title}"?`)) return;
    await apiRequest(`/api/admin/gallery/${img.id}`, { method: 'DELETE' });
    await load();
    onContentChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Gallery &amp; Instagram Media</h2>
          <p className="text-sm text-white/60">Upload multiple photographs, tag categories, feature shots, and manage Instagram showcase photos.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)} className="rounded-xl border border-white/20 bg-navy-800 px-3 py-2 text-xs text-white">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label className="btn-luxury-gold cursor-pointer py-2.5 text-xs">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading…' : 'Upload Images'}
            <input type="file" multiple accept="image/*" onChange={handleMultiUpload} className="hidden" />
          </label>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-sm text-gold-light">{msg}</div>
      )}

      {editing && (
        <form onSubmit={saveEdit} className="rounded-2xl border border-gold/35 bg-navy p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Edit Image Details</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Title" className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="rounded-lg border border-white/20 bg-navy-800 px-3 py-2 text-sm text-white">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <input value={editing.caption || ''} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} placeholder="Caption" className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
          <button type="submit" className="btn-luxury-gold py-2 text-xs"><Save className="h-3.5 w-3.5" /> Save</button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {images.map((img) => (
          <div key={img.id} className={`overflow-hidden rounded-2xl border bg-navy ${img.is_published ? 'border-white/15' : 'border-amber-500/40 opacity-70'}`}>
            <div className="relative h-40">
              <img src={img.image_url} alt={img.title} className="h-full w-full object-cover" />
              <span className="absolute left-2 top-2 rounded-full bg-navy/85 px-2 py-0.5 text-[10px] text-gold-light">{img.category}</span>
            </div>
            <div className="p-3">
              <div className="truncate text-xs font-semibold text-white">{img.title}</div>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                <div className="flex gap-1">
                  <button type="button" onClick={() => setEditing(img)} className="rounded p-1.5 hover:bg-white/10" title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => quickToggle(img, 'is_featured')} className="rounded p-1.5 hover:bg-white/10" title="Toggle Featured">
                    <Star className={`h-3.5 w-3.5 ${img.is_featured ? 'fill-gold text-gold' : 'text-white/40'}`} />
                  </button>
                  <button type="button" onClick={() => quickToggle(img, 'is_instagram')} className="rounded p-1.5 hover:bg-white/10" title="Show in Instagram section">
                    <Instagram className={`h-3.5 w-3.5 ${img.is_instagram ? 'text-pink-400' : 'text-white/40'}`} />
                  </button>
                  <button type="button" onClick={() => quickToggle(img, 'is_published')} className="rounded p-1.5 hover:bg-white/10" title="Hide / Publish">
                    {img.is_published ? <Eye className="h-3.5 w-3.5 text-emerald-300" /> : <EyeOff className="h-3.5 w-3.5 text-amber-300" />}
                  </button>
                </div>
                <button type="button" onClick={() => remove(img)} className="rounded p-1.5 text-red-300 hover:bg-red-500/20" title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
