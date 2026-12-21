import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Route,
  Image,
  CalendarCheck,
  MessageSquareQuote,
  Mail,
  Settings,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Bell,
  Lock,
  Trash2,
  Menu,
  X,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import { AdminDestinationsPanel } from './AdminDestinationsPanel';
import { AdminToursPanel } from './AdminToursPanel';
import { AdminGalleryPanel } from './AdminGalleryPanel';
import { AdminBookingsPanel } from './AdminBookingsPanel';
import { AdminReviewsPanel } from './AdminReviewsPanel';
import { AdminSettingsPanel } from './AdminSettingsPanel';

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'destinations', label: 'Destinations', icon: MapPin },
  { id: 'tours', label: 'Tours & Itineraries', icon: Route },
  { id: 'gallery', label: 'Gallery & IG', icon: Image },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Settings & Snowfall', icon: Settings },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

export function AdminDashboardPage() {
  const { refresh: refreshPublicSite } = useSite();
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Login form state (NO credentials pre-filled or leaked in client code!)
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard data
  const [overview, setOverview] = useState(null);
  const [messages, setMessages] = useState([]);

  // Password change
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwStatus, setPwStatus] = useState({ ok: '', error: '', busy: false });

  const loadOverview = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/overview');
      setOverview(data);
    } catch {
      // handled by auth check
    }
  }, []);

  const loadMessages = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/messages');
      setMessages(data);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    apiRequest('/api/admin/me')
      .then((res) => {
        if (res.authenticated) setUser(res.user);
      })
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (user) {
      loadOverview();
      if (tab === 'messages') loadMessages();
    }
  }, [user, tab, loadOverview, loadMessages]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      const res = await apiRequest('/api/admin/login', {
        method: 'POST',
        body: loginForm,
      });
      setUser(res.user);
      setLoginForm({ username: '', password: '' });
    } catch (err) {
      setLoginError(err.message || 'Sign in failed.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await apiRequest('/api/admin/logout', { method: 'POST' });
    setUser(null);
    setOverview(null);
  };

  const handleContentChanged = () => {
    refreshPublicSite();
    loadOverview();
  };

  const handleMarkAllRead = async () => {
    await apiRequest('/api/admin/notifications/read-all', { method: 'POST' });
    loadOverview();
  };

  const handleDeleteMessage = async (id) => {
    await apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' });
    loadMessages();
    loadOverview();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwStatus({ ok: '', error: '', busy: true });
    if (pwForm.newPassword !== pwForm.confirm) {
      return setPwStatus({ ok: '', error: 'New passwords do not match.', busy: false });
    }
    try {
      const res = await apiRequest('/api/admin/change-password', {
        method: 'POST',
        body: { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
      });
      setPwStatus({ ok: res.message, error: '', busy: false });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwStatus({ ok: '', error: err.message, busy: false });
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950 text-gold-light">
        Checking session…
      </div>
    );
  }

  // LOGIN SCREEN
  if (!user) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-950 px-4">
        <img
          src="/images/destinations/galle-fort.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950/95 via-navy/90 to-navy-950/95" />

        <div className="relative w-full max-w-md rounded-3xl border border-gold/40 bg-navy/90 p-8 shadow-luxury backdrop-blur-xl sm:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-gold-light">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-white">Admin Portal</h1>
            <p className="mt-1 text-xs uppercase tracking-[0.26em] text-gold-light/85">
              3 Ceylon Tours · Management
            </p>
          </div>

          {loginError && (
            <div className="mt-6 rounded-xl border border-red-400/50 bg-red-500/20 px-4 py-3 text-sm text-red-100">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/70">
                Username
              </label>
              <input
                required
                autoComplete="username"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/70">
                Password
              </label>
              <input
                required
                type="password"
                autoComplete="current-password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>
            <button type="submit" disabled={loginBusy} className="btn-luxury-gold w-full py-3.5">
              {loginBusy ? 'Signing In…' : 'Sign In Securely'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-xs text-white/60 transition hover:text-gold-light">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const c = overview?.counts || {};

  return (
    <div className="flex min-h-screen bg-[#020B20] text-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gold/20 bg-navy-950 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div>
            <div className="font-display text-lg font-bold tracking-wider text-white">3 CEYLON TOURS</div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-gold-light">Admin Dashboard</div>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            const badge =
              t.id === 'bookings' ? c.newEnquiries :
              t.id === 'reviews' ? c.pendingReviews :
              t.id === 'messages' ? c.unreadMessages : 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-gold text-navy font-bold' : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {t.label}
                </span>
                {badge > 0 && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? 'bg-navy text-gold-light' : 'bg-gold text-navy'}`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2">
          <Link to="/" target="_blank" className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-xs text-white/80 hover:border-gold hover:text-gold-light">
            <ExternalLink className="h-3.5 w-3.5" /> View Live Site
          </Link>
          <button type="button" onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/15 border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25">
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/10 bg-navy-950/90 px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-lg border border-white/15 p-2 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="text-xs text-white/55">Signed in as</div>
              <div className="text-sm font-semibold text-gold-light">{user.display_name || user.username}</div>
            </div>
          </div>
          {c.unreadNotifications > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1.5 text-xs font-semibold text-gold-light hover:bg-gold hover:text-navy"
            >
              <Bell className="h-3.5 w-3.5" />
              {c.unreadNotifications} New Alert{c.unreadNotifications > 1 ? 's' : ''}
            </button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-5 sm:p-8">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold text-white">Dashboard Overview</h1>
                <p className="mt-1 text-sm text-white/60">Live database statistics for 3 Ceylon Tours.</p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Total Bookings', value: c.totalBookings ?? 0 },
                  { label: 'New Enquiries', value: c.newEnquiries ?? 0 },
                  { label: 'Confirmed Bookings', value: c.confirmedBookings ?? 0 },
                  { label: 'Custom Dream Tours', value: c.customTourRequests ?? 0 },
                  { label: 'Total Tours', value: c.totalTours ?? 0 },
                  { label: 'Destinations', value: c.totalDestinations ?? 0 },
                  { label: 'Published Reviews', value: c.publishedReviews ?? 0 },
                  { label: 'Gallery Images', value: c.galleryImages ?? 0 },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-gold/25 bg-navy p-5">
                    <div className="text-[11px] uppercase tracking-wider text-gold-light/85">{kpi.label}</div>
                    <div className="mt-2 font-display text-4xl font-bold text-white">{kpi.value}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-navy p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold">Recent Enquiries</h2>
                    <button type="button" onClick={() => setTab('bookings')} className="text-xs text-gold-light hover:underline">View All</button>
                  </div>
                  {(overview?.recentBookings || []).length === 0 ? (
                    <p className="mt-5 text-sm text-white/55">No booking enquiries received yet.</p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {overview.recentBookings.map((b) => (
                        <div key={b.id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm">
                          <div>
                            <div className="font-semibold text-white">{b.full_name}</div>
                            <div className="text-xs text-white/55">{b.reference_code} · {b.type === 'custom' ? 'Dream Tour' : b.preferred_tour || 'General'}</div>
                          </div>
                          <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-bold text-gold-light">{b.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/15 bg-navy p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold">Recent Alerts</h2>
                    <button type="button" onClick={handleMarkAllRead} className="text-xs text-gold-light hover:underline">Mark All Read</button>
                  </div>
                  {(overview?.recentNotifications || []).length === 0 ? (
                    <p className="mt-5 text-sm text-white/55">All quiet—new bookings, reviews, and messages will alert you here.</p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {overview.recentNotifications.map((n) => (
                        <div key={n.id} className={`rounded-xl px-4 py-3 text-xs ${n.is_read ? 'bg-white/5 text-white/60' : 'border border-gold/30 bg-gold/10 text-white'}`}>
                          <div className="font-bold">{n.title}</div>
                          <div className="mt-0.5">{n.message}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'bookings' && <AdminBookingsPanel onContentChanged={handleContentChanged} />}
          {tab === 'destinations' && <AdminDestinationsPanel onContentChanged={handleContentChanged} />}
          {tab === 'tours' && <AdminToursPanel onContentChanged={handleContentChanged} />}
          {tab === 'gallery' && <AdminGalleryPanel onContentChanged={handleContentChanged} />}
          {tab === 'reviews' && <AdminReviewsPanel onContentChanged={handleContentChanged} />}
          {tab === 'settings' && <AdminSettingsPanel onContentChanged={handleContentChanged} />}

          {tab === 'messages' && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-bold text-white">Contact Messages</h2>
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center text-sm text-white/60">
                  No contact messages yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div key={m.id} className="rounded-2xl border border-white/15 bg-navy p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white">{m.name} {m.subject && `— ${m.subject}`}</div>
                          <div className="text-xs text-white/60">{m.email} {m.phone && `· ${m.phone}`} · {m.created_at}</div>
                        </div>
                        <button type="button" onClick={() => handleDeleteMessage(m.id)} className="rounded-lg border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/20">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-white/85">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="max-w-lg space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Account Security</h2>
                <p className="text-sm text-white/60">Update your admin password. Passwords are stored with salted scrypt hashing.</p>
              </div>

              {pwStatus.ok && <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">{pwStatus.ok}</div>}
              {pwStatus.error && <div className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-100">{pwStatus.error}</div>}

              <form onSubmit={handleChangePassword} className="rounded-2xl border border-gold/30 bg-navy p-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-white/65">Current Password</label>
                  <input required type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-white/65">New Password (min. 10 characters)</label>
                  <input required minLength={10} type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wider text-white/65">Confirm New Password</label>
                  <input required minLength={10} type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white" />
                </div>
                <button type="submit" disabled={pwStatus.busy} className="btn-luxury-gold py-2.5 text-xs">
                  {pwStatus.busy ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
