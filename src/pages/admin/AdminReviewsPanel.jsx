import { useState, useEffect, useCallback } from 'react';
import { Star, Check, EyeOff, Trash2, Pencil, Save, X } from 'lucide-react';
import { apiRequest } from '../../lib/api';

export function AdminReviewsPanel({ onContentChanged }) {
  const [reviews, setReviews] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const data = await apiRequest('/api/admin/reviews');
    setReviews(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (r, status) => {
    await apiRequest(`/api/admin/reviews/${r.id}`, { method: 'PUT', body: { status } });
    setMsg(`Review by ${r.guest_name} marked as ${status}.`);
    await load();
    onContentChanged?.();
  };

  const toggleFeatured = async (r) => {
    await apiRequest(`/api/admin/reviews/${r.id}`, { method: 'PUT', body: { is_featured: !r.is_featured } });
    await load();
    onContentChanged?.();
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    await apiRequest(`/api/admin/reviews/${editing.id}`, { method: 'PUT', body: editing });
    setEditing(null);
    setMsg('Review updated.');
    await load();
    onContentChanged?.();
  };

  const remove = async (r) => {
    if (!window.confirm(`Delete review by ${r.guest_name}?`)) return;
    await apiRequest(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
    await load();
    onContentChanged?.();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Guest Review Moderation</h2>
        <p className="text-sm text-white/60">Only approved reviews appear publicly on 3 Ceylon Tours.</p>
      </div>

      {msg && (
        <div className="rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-sm text-gold-light">{msg}</div>
      )}

      {editing && (
        <form onSubmit={saveEdit} className="rounded-2xl border border-gold/35 bg-navy p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Edit Review</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input required value={editing.guest_name} onChange={(e) => setEditing({ ...editing, guest_name: e.target.value })} className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            <input value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })} className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
            <input type="number" min={1} max={5} value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
          </div>
          <textarea rows={3} value={editing.review_text} onChange={(e) => setEditing({ ...editing, review_text: e.target.value })} className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
          <button type="submit" className="btn-luxury-gold py-2 text-xs"><Save className="h-3.5 w-3.5" /> Save</button>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center text-sm text-white/60">
          No guest reviews submitted yet. Genuine guest submissions from the Contact page will appear here for approval.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-2xl border border-white/15 bg-navy p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {r.photo_url ? (
                    <img src={r.photo_url} alt={r.guest_name} className="h-12 w-12 rounded-full object-cover border border-gold/40" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 font-display text-lg font-bold text-gold-light">
                      {r.guest_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{r.guest_name}</span>
                      <span className="text-xs text-white/55">{r.country}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        r.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-200' :
                        r.status === 'Hidden' ? 'bg-slate-500/30 text-slate-300' :
                        'bg-amber-500/25 text-amber-200'
                      }`}>{r.status}</span>
                    </div>
                    <div className="mt-1 flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-gold text-gold' : 'text-white/25'}`} />
                      ))}
                    </div>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/85">{r.review_text}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {r.status !== 'Approved' && (
                    <button type="button" onClick={() => updateStatus(r, 'Approved')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/30 border border-emerald-400/40 px-3 py-1.5 text-xs text-emerald-100 hover:bg-emerald-600/50">
                      <Check className="h-3.5 w-3.5" /> {r.status === 'Hidden' ? 'Publish' : 'Approve & Publish'}
                    </button>
                  )}
                  {r.status === 'Approved' && (
                    <button type="button" onClick={() => updateStatus(r, 'Hidden')} className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs hover:border-amber-400">
                      <EyeOff className="h-3.5 w-3.5" /> Hide
                    </button>
                  )}
                  <button type="button" onClick={() => toggleFeatured(r)} className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs hover:border-gold">
                    <Star className={`h-3.5 w-3.5 ${r.is_featured ? 'fill-gold text-gold' : ''}`} /> {r.is_featured ? 'Featured' : 'Feature'}
                  </button>
                  <button type="button" onClick={() => setEditing(r)} className="rounded-lg border border-white/20 p-1.5 hover:border-gold"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => remove(r)} className="rounded-lg border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/20"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
