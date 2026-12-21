import { useState, useEffect, useCallback } from 'react';
import { Trash2, Phone, Mail, Route, Calendar, Users, Save, Compass } from 'lucide-react';
import { apiRequest, buildWhatsAppUrl, buildMailtoUrl } from '../../lib/api';

const STATUSES = ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'];
const STATUS_BADGE = {
  New: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
  Contacted: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  Confirmed: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
  Completed: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
  Cancelled: 'bg-red-500/20 text-red-200 border-red-400/40',
};

export function AdminBookingsPanel({ onContentChanged }) {
  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('New');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const data = await apiRequest('/api/admin/bookings');
    setBookings(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = filterStatus === 'All' ? bookings : bookings.filter((b) => b.status === filterStatus);
  const active = bookings.find((b) => b.id === selectedId) || visible[0] || null;

  useEffect(() => {
    if (active) {
      setNotesDraft(active.internal_notes || '');
      setStatusDraft(active.status || 'New');
    }
  }, [active]);

  const saveUpdate = async () => {
    if (!active) return;
    await apiRequest(`/api/admin/bookings/${active.id}`, {
      method: 'PUT',
      body: { status: statusDraft, internal_notes: notesDraft },
    });
    setMsg(`Updated ${active.reference_code} to "${statusDraft}".`);
    await load();
    onContentChanged?.();
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete enquiry ${b.reference_code}?`)) return;
    await apiRequest(`/api/admin/bookings/${b.id}`, { method: 'DELETE' });
    setSelectedId(null);
    await load();
    onContentChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Booking &amp; Dream Tour Enquiries</h2>
          <p className="text-sm text-white/60">Manage guest requests, custom 3D routes, statuses, and internal notes.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filterStatus === s ? 'bg-gold text-navy' : 'border border-white/15 bg-white/5 text-white/75 hover:border-gold'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-gold/40 bg-gold/15 px-4 py-2.5 text-sm text-gold-light">{msg}</div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center text-sm text-white/60">
          No booking enquiries in this status yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-5">
            {visible.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active?.id === b.id ? 'border-gold bg-gold/15' : 'border-white/15 bg-navy hover:border-gold/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-gold-light">{b.reference_code}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[b.status] || ''}`}>
                    {b.status}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 font-semibold text-white">
                  {b.type === 'custom' && <Compass className="h-3.5 w-3.5 text-gold" />}
                  {b.full_name}
                </div>
                <div className="mt-1 text-xs text-white/60">
                  {b.type === 'custom' ? 'Custom Dream Tour' : b.preferred_tour || 'General Enquiry'} · {b.adults} adults
                </div>
              </button>
            ))}
          </div>

          {active && (
            <div className="rounded-2xl border border-gold/30 bg-navy p-6 space-y-5 xl:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="text-xs font-bold tracking-widest text-gold-light">{active.reference_code}</div>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white">{active.full_name}</h3>
                  <p className="text-xs text-white/60">{active.country || 'Country not provided'} · Submitted {active.created_at}</p>
                </div>
                <div className="flex gap-2">
                  <a href={buildWhatsAppUrl(active.phone, `Hello ${active.full_name}, regarding your 3 Ceylon Tours enquiry ${active.reference_code}:`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/30 border border-emerald-400/40 px-3 py-1.5 text-xs text-emerald-100 hover:bg-emerald-600/50">
                    <Phone className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                  <a href={buildMailtoUrl(active.email, `3 Ceylon Tours – Enquiry ${active.reference_code}`)} className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs hover:border-gold">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </a>
                  <button type="button" onClick={() => remove(active)} className="rounded-lg border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/20">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                <div><span className="text-white/50">Email:</span> <div className="font-medium break-all">{active.email}</div></div>
                <div><span className="text-white/50">Phone / WA:</span> <div className="font-medium">{active.phone}</div></div>
                <div><span className="text-white/50">Travellers:</span> <div className="inline-flex items-center gap-1 font-medium"><Users className="h-3 w-3 text-gold" />{active.adults} adults{active.children ? `, ${active.children} children` : ''}</div></div>
                <div><span className="text-white/50">Arrival:</span> <div className="inline-flex items-center gap-1 font-medium"><Calendar className="h-3 w-3 text-gold" />{active.arrival_date || 'Flexible'}</div></div>
                <div><span className="text-white/50">Departure:</span> <div className="font-medium">{active.departure_date || 'Flexible'}</div></div>
                <div><span className="text-white/50">Accommodation:</span> <div className="font-medium">{active.accommodation_pref || '—'}</div></div>
              </div>

              {active.preferred_tour && (
                <div className="rounded-xl bg-white/5 p-3 text-xs">
                  <span className="text-white/55">Tour: </span>
                  <strong className="text-gold-light">{active.preferred_tour}</strong>
                </div>
              )}

              {active.destinations?.length > 0 && (
                <div className="rounded-xl border border-gold/25 bg-gold/10 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-light">
                    <Route className="h-3.5 w-3.5" />
                    Selected Route Sequence
                  </div>
                  <p className="mt-2 text-sm text-white">{active.destinations.join(' → ')}</p>
                  {active.route_summary?.totalDistanceKm > 0 && (
                    <p className="mt-1 text-xs text-white/75">
                      Est. {active.route_summary.totalDistanceKm} km · {active.route_summary.totalDurationText} · {active.route_summary.totalDays} days
                    </p>
                  )}
                </div>
              )}

              {active.special_requirements && (
                <div className="text-xs"><span className="text-white/55">Special requirements:</span> <p className="mt-1 text-white/85">{active.special_requirements}</p></div>
              )}
              {active.message && (
                <div className="text-xs"><span className="text-white/55">Guest message:</span> <p className="mt-1 rounded-xl bg-white/5 p-3 leading-relaxed text-white/90">{active.message}</p></div>
              )}

              <div className="space-y-3 border-t border-white/10 pt-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-white/60">Booking Status</label>
                    <select value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)} className="mt-1 w-full rounded-xl border border-white/20 bg-navy-800 px-3 py-2 text-sm text-white">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/60">Internal Notes</label>
                  <textarea rows={3} value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} placeholder="Private team notes, quotes sent, hotel confirmations..." className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" />
                </div>
                <button type="button" onClick={saveUpdate} className="btn-luxury-gold py-2.5 text-xs">
                  <Save className="h-4 w-4" /> Save Status &amp; Notes
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
