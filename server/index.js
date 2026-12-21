import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import multer from 'multer';
import { z } from 'zod';

import {
  db,
  initSchema,
  getAllSettings,
  getSetting,
  setSetting,
  formatDestination,
  formatTour,
  formatBooking,
  UPLOAD_DIR,
} from './db.js';
import { seedDatabase } from './seed.js';
import {
  verifyPassword,
  hashPassword,
  createSession,
  destroySession,
  destroyAllUserSessions,
  getSessionUser,
  setSessionCookie,
  clearSessionCookie,
  requireAuth,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginFailures,
  cleanupExpiredSessions,
  SESSION_COOKIE,
} from './auth.js';
import { SRI_LANKA_GEOJSON, calculateRouteStats } from './geo.js';

initSchema();
seedDatabase();
cleanupExpiredSessions();

const app = express();
const PORT = Number(process.env.PORT || 3001);
const DIST_DIR = path.resolve('./dist');
const PUBLIC_DIR = path.resolve('./public');

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false, // Allows MapLibre WebGL blob workers, Google Maps iframe, fonts & uploaded images
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static uploads serving
app.use(
  '/uploads',
  express.static(UPLOAD_DIR, {
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// Helper: safe slugify
function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

// Helper: snowfall computation
function computeSnowfallState(settings) {
  const now = new Date();
  const isDecember = now.getMonth() === 11; // 0-indexed: 11 = December
  const mode = settings.snowfall_mode || 'auto';
  const active = mode === 'on' ? true : mode === 'off' ? false : isDecember;
  return {
    mode,
    isDecember,
    active,
    christmas_theme: Boolean(settings.christmas_theme),
    seasonal_banner_enabled: Boolean(settings.seasonal_banner_enabled),
    seasonal_banner_text: settings.seasonal_banner_text || '',
  };
}

// Helper: safe public settings object (whitelist — NEVER leaks internal secrets)
function getPublicSettings() {
  const s = getAllSettings();
  return {
    business_name: s.business_name || '3 Ceylon Tours',
    tagline: s.tagline || '',
    location: s.location || 'Galle, Sri Lanka',
    whatsapp_display: s.whatsapp_display || '+94 76 402 9705',
    whatsapp_number: s.whatsapp_number || '94764029705',
    email: s.email || 'Info3ceylontours@gmail.com',
    instagram_url: s.instagram_url || 'https://www.instagram.com/3ceylontours/',
    tripadvisor_url:
      s.tripadvisor_url ||
      'https://www.tripadvisor.com/Attraction_Review-g297896-d34309567-Reviews-3_Ceylon_Tours-Galle_Galle_District_Southern_Province.html',
    facebook_url: s.facebook_url || '',
    youtube_url: s.youtube_url || '',
    hero_heading: s.hero_heading || 'DISCOVER THE MAGIC OF SRI LANKA',
    hero_subheading: s.hero_subheading || 'Your Journey, Our Passion. Experience Sri Lanka Beyond Expectations.',
    hero_images: Array.isArray(s.hero_images) ? s.hero_images : [],
    section_backgrounds: s.section_backgrounds || {},
    welcome_title: s.welcome_title || 'Welcome to 3 Ceylon Tours',
    welcome_subtitle: s.welcome_subtitle || '',
    welcome_body: s.welcome_body || '',
    about_content: s.about_content || {},
    footer_description: s.footer_description || '',
    footer_copyright: s.footer_copyright || '© 2026 3 Ceylon Tours. All rights reserved.',
    snowfall_mode: s.snowfall_mode || 'auto',
    christmas_theme: Boolean(s.christmas_theme),
    seasonal_banner_enabled: Boolean(s.seasonal_banner_enabled),
    seasonal_banner_text: s.seasonal_banner_text || '',
    maintenance_mode: Boolean(s.maintenance_mode),
    maintenance_message: s.maintenance_message || '',
    reviews_enabled: s.reviews_enabled !== false,
    sections: s.sections || {},
    seasonal: computeSnowfallState(s),
  };
}

// Helper: booking reference
function generateBookingReference() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `3CT-${ymd}-${rand}`;
}

// Helper: multer image storage
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, WebP, or GIF images are allowed.'));
    }
    cb(null, true);
  },
});

// Simple public rate limiter for review/contact/booking forms
const publicLimitMap = new Map();
function publicRateLimit(bucket, maxPerWindow = 15, windowMs = 15 * 60 * 1000) {
  return (req, res, next) => {
    const ip = req.ip || 'unknown';
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    const entry = publicLimitMap.get(key);
    if (!entry || now - entry.start > windowMs) {
      publicLimitMap.set(key, { start: now, count: 1 });
      return next();
    }
    if (entry.count >= maxPerWindow) {
      return res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
    }
    entry.count += 1;
    next();
  };
}

// Clean up rate limit memory periodically
setInterval(() => {
  cleanupExpiredSessions();
  const cutoff = Date.now() - 20 * 60 * 1000;
  for (const [k, v] of publicLimitMap.entries()) {
    if (v.start < cutoff) publicLimitMap.delete(k);
  }
}, 10 * 60 * 1000).unref();

// ==================== PUBLIC API ====================

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: '3-ceylon-tours' });
});

app.get('/api/bootstrap', (_req, res) => {
  const settings = getPublicSettings();
  const destinations = db
    .prepare('SELECT * FROM destinations WHERE is_published = 1 ORDER BY sort_order ASC, name ASC')
    .all()
    .map(formatDestination);
  const tourRows = db
    .prepare('SELECT * FROM tours WHERE is_published = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const tours = tourRows.map((t) => {
    const days = db.prepare('SELECT * FROM tour_days WHERE tour_id = ? ORDER BY day_number ASC').all(t.id);
    return formatTour(t, days);
  });
  const gallery = db
    .prepare('SELECT * FROM gallery_images WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, id DESC')
    .all()
    .map((g) => ({ ...g, is_featured: Boolean(g.is_featured), is_instagram: Boolean(g.is_instagram), is_published: Boolean(g.is_published) }));
  const reviews = db
    .prepare("SELECT id, guest_name, country, rating, review_text, photo_url, is_featured, created_at FROM reviews WHERE status = 'Approved' ORDER BY is_featured DESC, created_at DESC")
    .all()
    .map((r) => ({ ...r, is_featured: Boolean(r.is_featured) }));

  res.json({
    settings,
    destinations,
    tours,
    gallery,
    reviews,
    sriLankaOutline: SRI_LANKA_GEOJSON,
  });
});

app.get('/api/settings', (_req, res) => {
  res.json(getPublicSettings());
});

app.get('/api/destinations', (req, res) => {
  const category = req.query.category;
  let rows;
  if (category && category !== 'All') {
    rows = db
      .prepare('SELECT * FROM destinations WHERE is_published = 1 AND category = ? ORDER BY sort_order ASC, name ASC')
      .all(String(category));
  } else {
    rows = db
      .prepare('SELECT * FROM destinations WHERE is_published = 1 ORDER BY sort_order ASC, name ASC')
      .all();
  }
  res.json(rows.map(formatDestination));
});

app.get('/api/destinations/:slug', (req, res) => {
  const row = db
    .prepare('SELECT * FROM destinations WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);
  if (!row) return res.status(404).json({ error: 'Destination not found' });
  res.json(formatDestination(row));
});

app.get('/api/tours', (req, res) => {
  const category = req.query.category;
  let rows;
  if (category && category !== 'All') {
    rows = db
      .prepare('SELECT * FROM tours WHERE is_published = 1 AND category = ? ORDER BY sort_order ASC, id ASC')
      .all(String(category));
  } else {
    rows = db
      .prepare('SELECT * FROM tours WHERE is_published = 1 ORDER BY sort_order ASC, id ASC')
      .all();
  }
  const tours = rows.map((t) => {
    const days = db.prepare('SELECT * FROM tour_days WHERE tour_id = ? ORDER BY day_number ASC').all(t.id);
    return formatTour(t, days);
  });
  res.json(tours);
});

app.get('/api/tours/:slug', (req, res) => {
  const row = db
    .prepare('SELECT * FROM tours WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);
  if (!row) return res.status(404).json({ error: 'Tour not found' });
  const days = db.prepare('SELECT * FROM tour_days WHERE tour_id = ? ORDER BY day_number ASC').all(row.id);
  res.json(formatTour(row, days));
});

app.get('/api/gallery', (req, res) => {
  const category = req.query.category;
  const instagramOnly = req.query.instagram === 'true';
  let sql = 'SELECT * FROM gallery_images WHERE is_published = 1';
  const params = [];
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(String(category));
  }
  if (instagramOnly) {
    sql += ' AND is_instagram = 1';
  }
  sql += ' ORDER BY is_featured DESC, sort_order ASC, id DESC';
  const rows = db.prepare(sql).all(...params);
  res.json(
    rows.map((g) => ({
      ...g,
      is_featured: Boolean(g.is_featured),
      is_instagram: Boolean(g.is_instagram),
      is_published: Boolean(g.is_published),
    }))
  );
});

app.get('/api/reviews', (_req, res) => {
  const rows = db
    .prepare("SELECT id, guest_name, country, rating, review_text, photo_url, is_featured, created_at FROM reviews WHERE status = 'Approved' ORDER BY is_featured DESC, created_at DESC")
    .all()
    .map((r) => ({ ...r, is_featured: Boolean(r.is_featured) }));
  res.json(rows);
});

app.post('/api/reviews/upload', publicRateLimit('review_upload', 8), upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

const reviewSchema = z.object({
  guest_name: z.string().trim().min(2).max(100),
  country: z.string().trim().max(80).optional().default(''),
  rating: z.coerce.number().int().min(1).max(5),
  review_text: z.string().trim().min(10).max(2000),
  photo_url: z.string().trim().max(400).optional().default(''),
});

app.post('/api/reviews', publicRateLimit('review_submit', 10), (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please complete all required review fields properly.', details: parsed.error.flatten() });
  }
  const { guest_name, country, rating, review_text, photo_url } = parsed.data;
  const safePhoto = photo_url && (photo_url.startsWith('/uploads/') || photo_url.startsWith('/images/')) ? photo_url : '';
  const info = db
    .prepare(`
      INSERT INTO reviews (guest_name, country, rating, review_text, photo_url, status, is_featured)
      VALUES (?, ?, ?, ?, ?, 'Pending', 0)
    `)
    .run(guest_name, country, rating, review_text, safePhoto);

  db.prepare(`
    INSERT INTO notifications (type, title, message)
    VALUES ('review', 'New Guest Review Submitted', ?)
  `).run(`${guest_name}${country ? ` (${country})` : ''} submitted a ${rating}-star review awaiting approval.`);

  res.status(201).json({
    ok: true,
    id: Number(info.lastInsertRowid),
    message: 'Thank you for sharing your experience! Your review has been submitted and will appear publicly once reviewed by our team.',
  });
});

app.post('/api/route/calculate', (req, res) => {
  const ids = Array.isArray(req.body?.destinationIds) ? req.body.destinationIds : [];
  if (ids.length === 0) {
    return res.json(calculateRouteStats([]));
  }
  const stmt = db.prepare('SELECT id, name, slug, latitude, longitude, elevation_m FROM destinations WHERE id = ? AND is_published = 1');
  const stops = ids.map((id) => stmt.get(Number(id))).filter(Boolean);
  res.json(calculateRouteStats(stops));
});

const bookingSchema = z.object({
  type: z.enum(['tour', 'custom']).optional().default('tour'),
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(50),
  country: z.string().trim().max(80).optional().default(''),
  arrival_date: z.string().trim().max(30).optional().default(''),
  departure_date: z.string().trim().max(30).optional().default(''),
  adults: z.coerce.number().int().min(1).max(60).optional().default(2),
  children: z.coerce.number().int().min(0).max(40).optional().default(0),
  preferred_tour: z.string().trim().max(200).optional().default(''),
  destinations: z.array(z.string()).optional().default([]),
  route_summary: z.record(z.any()).optional().default({}),
  accommodation_pref: z.string().trim().max(120).optional().default(''),
  special_requirements: z.string().trim().max(1000).optional().default(''),
  message: z.string().trim().max(3000).optional().default(''),
});

app.post('/api/bookings', publicRateLimit('booking', 20), (req, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please complete all required booking details.', details: parsed.error.flatten() });
  }
  const data = parsed.data;
  const reference = generateBookingReference();

  db.prepare(`
    INSERT INTO bookings (
      reference_code, type, full_name, email, phone, country,
      arrival_date, departure_date, adults, children, preferred_tour,
      destinations, route_summary, accommodation_pref, special_requirements,
      message, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
  `).run(
    reference,
    data.type,
    data.full_name,
    data.email,
    data.phone,
    data.country,
    data.arrival_date,
    data.departure_date,
    data.adults,
    data.children,
    data.preferred_tour,
    JSON.stringify(data.destinations),
    JSON.stringify(data.route_summary),
    data.accommodation_pref,
    data.special_requirements,
    data.message
  );

  const label = data.type === 'custom' ? 'New Dream Tour Enquiry' : 'New Booking Enquiry';
  db.prepare(`
    INSERT INTO notifications (type, title, message)
    VALUES ('booking', ?, ?)
  `).run(label, `${reference} — ${data.full_name} (${data.adults} adults${data.children ? `, ${data.children} children` : ''})`);

  const waNum = getSetting('whatsapp_number', '94764029705');
  const waText = encodeURIComponent(
    `Hello 3 Ceylon Tours! I just submitted enquiry ${reference} (${data.type === 'custom' ? 'Custom Dream Tour' : data.preferred_tour || 'Sri Lanka Tour'}).\nName: ${data.full_name}\nGuests: ${data.adults} adults${data.children ? `, ${data.children} children` : ''}${data.arrival_date ? `\nDates: ${data.arrival_date} to ${data.departure_date || 'Flexible'}` : ''}${data.destinations.length ? `\nRoute: ${data.destinations.join(' → ')}` : ''}`
  );

  res.status(201).json({
    ok: true,
    reference_code: reference,
    status: 'New',
    whatsapp_url: `https://wa.me/${waNum}?text=${waText}`,
    message:
      'Your booking enquiry has been received! Please note that this enquiry is not yet a confirmed reservation—our team in Galle will contact you shortly with a tailored proposal and availability.',
  });
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(50).optional().default(''),
  subject: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(5).max(3000),
});

app.post('/api/contact', publicRateLimit('contact', 20), (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please fill in your name, a valid email, and message.' });
  }
  const { name, email, phone, subject, message } = parsed.data;
  db.prepare(`
    INSERT INTO contact_messages (name, email, phone, subject, message)
    VALUES (?, ?, ?, ?, ?)
  `).run(name, email, phone, subject, message);

  db.prepare(`
    INSERT INTO notifications (type, title, message)
    VALUES ('contact', 'New Contact Message', ?)
  `).run(`${name} — ${subject || 'General Enquiry'}`);

  res.status(201).json({
    ok: true,
    message: 'Thank you for reaching out to 3 Ceylon Tours. We will reply shortly via email or WhatsApp.',
  });
});

// ==================== ADMIN AUTH API ====================

app.post('/api/admin/login', (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  const rateKey = `${req.ip}:${username.toLowerCase()}`;
  const ipRateKey = `ip:${req.ip}`;

  const userCheck = checkLoginRateLimit(rateKey);
  const ipCheck = checkLoginRateLimit(ipRateKey);
  if (!userCheck.allowed || !ipCheck.allowed) {
    const retry = Math.max(userCheck.retryAfterSec || 0, ipCheck.retryAfterSec || 0);
    return res.status(429).json({
      error: `Too many failed login attempts. Please try again in ${Math.ceil(retry / 60)} minute(s).`,
      retryAfterSec: retry,
    });
  }

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = db
    .prepare('SELECT id, username, password_hash, role, display_name, must_change_password FROM users WHERE username = ?')
    .get(username);

  if (!user || !verifyPassword(password, user.password_hash)) {
    recordLoginFailure(rateKey);
    recordLoginFailure(ipRateKey);
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  clearLoginFailures(rateKey);
  clearLoginFailures(ipRateKey);

  const { rawToken, expiresAt } = createSession(user.id);
  setSessionCookie(res, rawToken, expiresAt);

  res.json({
    ok: true,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      display_name: user.display_name,
      must_change_password: Boolean(user.must_change_password),
    },
  });
});

app.post('/api/admin/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  destroySession(token);
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/admin/me', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  const user = getSessionUser(token);
  if (!user) return res.status(401).json({ authenticated: false });
  res.json({ authenticated: true, user });
});

app.post('/api/admin/change-password', requireAuth, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 10) {
    return res.status(400).json({ error: 'New password must be at least 10 characters long.' });
  }
  const user = db.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  const nextHash = hashPassword(newPassword);
  db.prepare("UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = datetime('now') WHERE id = ?").run(
    nextHash,
    user.id
  );
  destroyAllUserSessions(user.id);
  const { rawToken, expiresAt } = createSession(user.id);
  setSessionCookie(res, rawToken, expiresAt);
  res.json({ ok: true, message: 'Password updated securely.' });
});

// ==================== PROTECTED ADMIN CRUD API ====================

const adminRouter = express.Router();
adminRouter.use(requireAuth);

// Overview KPIs
adminRouter.get('/overview', (_req, res) => {
  const counts = {
    totalBookings: db.prepare('SELECT COUNT(*) AS c FROM bookings').get().c,
    newEnquiries: db.prepare("SELECT COUNT(*) AS c FROM bookings WHERE status = 'New'").get().c,
    confirmedBookings: db.prepare("SELECT COUNT(*) AS c FROM bookings WHERE status = 'Confirmed'").get().c,
    customTourRequests: db.prepare("SELECT COUNT(*) AS c FROM bookings WHERE type = 'custom'").get().c,
    totalTours: db.prepare('SELECT COUNT(*) AS c FROM tours').get().c,
    publishedTours: db.prepare('SELECT COUNT(*) AS c FROM tours WHERE is_published = 1').get().c,
    totalDestinations: db.prepare('SELECT COUNT(*) AS c FROM destinations').get().c,
    publishedReviews: db.prepare("SELECT COUNT(*) AS c FROM reviews WHERE status = 'Approved'").get().c,
    pendingReviews: db.prepare("SELECT COUNT(*) AS c FROM reviews WHERE status = 'Pending'").get().c,
    galleryImages: db.prepare('SELECT COUNT(*) AS c FROM gallery_images').get().c,
    unreadMessages: db.prepare("SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'New'").get().c,
    unreadNotifications: db.prepare('SELECT COUNT(*) AS c FROM notifications WHERE is_read = 0').get().c,
  };
  const recentBookings = db
    .prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 6')
    .all()
    .map(formatBooking);
  const recentNotifications = db
    .prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10')
    .all();

  res.json({ counts, recentBookings, recentNotifications });
});

adminRouter.post('/notifications/read-all', (_req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1').run();
  res.json({ ok: true });
});

// Settings
adminRouter.get('/settings', (_req, res) => {
  res.json(getPublicSettings());
});

adminRouter.put('/settings', (req, res) => {
  const allowedKeys = [
    'business_name', 'tagline', 'location', 'whatsapp_display', 'whatsapp_number',
    'email', 'instagram_url', 'tripadvisor_url', 'facebook_url', 'youtube_url',
    'hero_heading', 'hero_subheading', 'hero_images', 'section_backgrounds',
    'welcome_title', 'welcome_subtitle', 'welcome_body', 'about_content',
    'footer_description', 'footer_copyright', 'snowfall_mode', 'christmas_theme',
    'seasonal_banner_enabled', 'seasonal_banner_text', 'maintenance_mode',
    'maintenance_message', 'reviews_enabled', 'sections',
  ];
  const body = req.body || {};
  for (const key of allowedKeys) {
    if (key in body) {
      setSetting(key, body[key]);
    }
  }
  res.json({ ok: true, settings: getPublicSettings() });
});

// File Uploads (single & multiple)
adminRouter.post('/upload', (req, res) => {
  upload.array('files', 12)(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed.' });
    const files = req.files || [];
    if (files.length === 0) return res.status(400).json({ error: 'No files uploaded.' });
    res.json({
      ok: true,
      urls: files.map((f) => `/uploads/${f.filename}`),
      url: `/uploads/${files[0].filename}`,
    });
  });
});

// Destinations CRUD
adminRouter.get('/destinations', (_req, res) => {
  const rows = db.prepare('SELECT * FROM destinations ORDER BY sort_order ASC, name ASC').all();
  res.json(rows.map(formatDestination));
});

adminRouter.post('/destinations', (req, res) => {
  const d = req.body || {};
  if (!d.name || !d.category || !d.image_url) {
    return res.status(400).json({ error: 'Name, category, and image are required.' });
  }
  let slug = slugify(d.slug || d.name);
  const existing = db.prepare('SELECT id FROM destinations WHERE slug = ?').get(slug);
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  const info = db
    .prepare(`
      INSERT INTO destinations (
        slug, name, category, short_description, detailed_description, image_url,
        gallery_urls, activities, best_time, region, latitude, longitude, elevation_m,
        recommended_hours, is_popular, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      String(d.name).trim(),
      String(d.category).trim(),
      String(d.short_description || '').trim(),
      String(d.detailed_description || '').trim(),
      String(d.image_url).trim(),
      JSON.stringify(Array.isArray(d.gallery_urls) ? d.gallery_urls : [d.image_url]),
      JSON.stringify(Array.isArray(d.activities) ? d.activities : []),
      String(d.best_time || '').trim(),
      String(d.region || '').trim(),
      Number(d.latitude ?? 7.8731),
      Number(d.longitude ?? 80.7718),
      Number(d.elevation_m ?? 0),
      Number(d.recommended_hours ?? 5),
      d.is_popular ? 1 : 0,
      d.is_published === false ? 0 : 1,
      Number(d.sort_order ?? 99)
    );
  const row = db.prepare('SELECT * FROM destinations WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json(formatDestination(row));
});

adminRouter.put('/destinations/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM destinations WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Destination not found.' });
  const d = req.body || {};

  db.prepare(`
    UPDATE destinations SET
      name = ?, category = ?, short_description = ?, detailed_description = ?,
      image_url = ?, gallery_urls = ?, activities = ?, best_time = ?, region = ?,
      latitude = ?, longitude = ?, elevation_m = ?, recommended_hours = ?,
      is_popular = ?, is_published = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    String(d.name ?? existing.name).trim(),
    String(d.category ?? existing.category).trim(),
    String(d.short_description ?? existing.short_description).trim(),
    String(d.detailed_description ?? existing.detailed_description).trim(),
    String(d.image_url ?? existing.image_url).trim(),
    JSON.stringify(Array.isArray(d.gallery_urls) ? d.gallery_urls : JSON.parse(existing.gallery_urls || '[]')),
    JSON.stringify(Array.isArray(d.activities) ? d.activities : JSON.parse(existing.activities || '[]')),
    String(d.best_time ?? existing.best_time).trim(),
    String(d.region ?? existing.region).trim(),
    Number(d.latitude ?? existing.latitude),
    Number(d.longitude ?? existing.longitude),
    Number(d.elevation_m ?? existing.elevation_m),
    Number(d.recommended_hours ?? existing.recommended_hours),
    d.is_popular === undefined ? existing.is_popular : d.is_popular ? 1 : 0,
    d.is_published === undefined ? existing.is_published : d.is_published ? 1 : 0,
    Number(d.sort_order ?? existing.sort_order),
    id
  );
  const row = db.prepare('SELECT * FROM destinations WHERE id = ?').get(id);
  res.json(formatDestination(row));
});

adminRouter.delete('/destinations/:id', (req, res) => {
  db.prepare('DELETE FROM destinations WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Tours CRUD
adminRouter.get('/tours', (_req, res) => {
  const rows = db.prepare('SELECT * FROM tours ORDER BY sort_order ASC, id ASC').all();
  res.json(
    rows.map((t) => {
      const days = db.prepare('SELECT * FROM tour_days WHERE tour_id = ? ORDER BY day_number ASC').all(t.id);
      return formatTour(t, days);
    })
  );
});

function replaceTourDays(tourId, days = []) {
  db.prepare('DELETE FROM tour_days WHERE tour_id = ?').run(tourId);
  const insertDay = db.prepare(`
    INSERT INTO tour_days (
      tour_id, day_number, heading, description, destinations, activities,
      image_url, overnight_location, distance_km, duration_text
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  days.forEach((day, idx) => {
    insertDay.run(
      tourId,
      idx + 1,
      String(day.heading || `Day ${idx + 1}`).trim(),
      String(day.description || '').trim(),
      JSON.stringify(Array.isArray(day.destinations) ? day.destinations : []),
      JSON.stringify(Array.isArray(day.activities) ? day.activities : []),
      String(day.image_url || '').trim(),
      String(day.overnight_location || '').trim(),
      day.distance_km === '' || day.distance_km == null ? null : Number(day.distance_km),
      String(day.duration_text || '').trim()
    );
  });
}

adminRouter.post('/tours', (req, res) => {
  const t = req.body || {};
  if (!t.title || !t.main_image_url) {
    return res.status(400).json({ error: 'Tour title and main image are required.' });
  }
  let slug = slugify(t.slug || t.title);
  if (db.prepare('SELECT id FROM tours WHERE slug = ?').get(slug)) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }
  const days = Array.isArray(t.days) ? t.days : [];
  const durationDays = Number(t.duration_days || days.length || 1);
  const info = db
    .prepare(`
      INSERT INTO tours (
        slug, title, subtitle, category, duration_days, duration_label,
        starting_location, ending_location, description, main_image_url,
        gallery_urls, highlights, included_services, excluded_services,
        price_from, currency, price_mode, is_featured, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      String(t.title).trim(),
      String(t.subtitle || '').trim(),
      String(t.category || 'Signature').trim(),
      durationDays,
      String(t.duration_label || `${durationDays} Days / ${Math.max(1, durationDays - 1)} Nights`).trim(),
      String(t.starting_location || 'Colombo Airport').trim(),
      String(t.ending_location || 'Colombo Airport').trim(),
      String(t.description || '').trim(),
      String(t.main_image_url).trim(),
      JSON.stringify(Array.isArray(t.gallery_urls) ? t.gallery_urls : []),
      JSON.stringify(Array.isArray(t.highlights) ? t.highlights : []),
      JSON.stringify(Array.isArray(t.included_services) ? t.included_services : []),
      JSON.stringify(Array.isArray(t.excluded_services) ? t.excluded_services : []),
      t.price_from === '' || t.price_from == null ? null : Number(t.price_from),
      String(t.currency || 'USD').trim(),
      t.price_mode === 'fixed' ? 'fixed' : 'quote',
      t.is_featured ? 1 : 0,
      t.is_published === false ? 0 : 1,
      Number(t.sort_order ?? 99)
    );
  const tourId = Number(info.lastInsertRowid);
  replaceTourDays(tourId, days);
  const row = db.prepare('SELECT * FROM tours WHERE id = ?').get(tourId);
  const savedDays = db.prepare('SELECT * FROM tour_days WHERE tour_id = ? ORDER BY day_number ASC').all(tourId);
  res.status(201).json(formatTour(row, savedDays));
});

adminRouter.put('/tours/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tours WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Tour not found.' });
  const t = req.body || {};
  const durationDays = Number(t.duration_days ?? (Array.isArray(t.days) ? t.days.length : existing.duration_days));
  db.prepare(`
    UPDATE tours SET
      title = ?, subtitle = ?, category = ?, duration_days = ?, duration_label = ?,
      starting_location = ?, ending_location = ?, description = ?, main_image_url = ?,
      gallery_urls = ?, highlights = ?, included_services = ?, excluded_services = ?,
      price_from = ?, currency = ?, price_mode = ?, is_featured = ?, is_published = ?,
      sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    String(t.title ?? existing.title).trim(),
    String(t.subtitle ?? existing.subtitle).trim(),
    String(t.category ?? existing.category).trim(),
    durationDays,
    String(t.duration_label ?? existing.duration_label).trim(),
    String(t.starting_location ?? existing.starting_location).trim(),
    String(t.ending_location ?? existing.ending_location).trim(),
    String(t.description ?? existing.description).trim(),
    String(t.main_image_url ?? existing.main_image_url).trim(),
    JSON.stringify(Array.isArray(t.gallery_urls) ? t.gallery_urls : JSON.parse(existing.gallery_urls || '[]')),
    JSON.stringify(Array.isArray(t.highlights) ? t.highlights : JSON.parse(existing.highlights || '[]')),
    JSON.stringify(Array.isArray(t.included_services) ? t.included_services : JSON.parse(existing.included_services || '[]')),
    JSON.stringify(Array.isArray(t.excluded_services) ? t.excluded_services : JSON.parse(existing.excluded_services || '[]')),
    t.price_from === undefined ? existing.price_from : t.price_from === '' || t.price_from == null ? null : Number(t.price_from),
    String(t.currency ?? existing.currency).trim(),
    t.price_mode ?? existing.price_mode,
    t.is_featured === undefined ? existing.is_featured : t.is_featured ? 1 : 0,
    t.is_published === undefined ? existing.is_published : t.is_published ? 1 : 0,
    Number(t.sort_order ?? existing.sort_order),
    id
  );
  if (Array.isArray(t.days)) {
    replaceTourDays(id, t.days);
  }
  const row = db.prepare('SELECT * FROM tours WHERE id = ?').get(id);
  const savedDays = db.prepare('SELECT * FROM tour_days WHERE tour_id = ? ORDER BY day_number ASC').all(id);
  res.json(formatTour(row, savedDays));
});

adminRouter.delete('/tours/:id', (req, res) => {
  db.prepare('DELETE FROM tours WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Gallery CRUD
adminRouter.get('/gallery', (_req, res) => {
  const rows = db.prepare('SELECT * FROM gallery_images ORDER BY sort_order ASC, id DESC').all();
  res.json(
    rows.map((g) => ({
      ...g,
      is_featured: Boolean(g.is_featured),
      is_instagram: Boolean(g.is_instagram),
      is_published: Boolean(g.is_published),
    }))
  );
});

adminRouter.post('/gallery', (req, res) => {
  const g = req.body || {};
  if (!g.image_url) return res.status(400).json({ error: 'Image URL is required.' });
  const info = db
    .prepare(`
      INSERT INTO gallery_images (title, caption, category, image_url, is_featured, is_instagram, is_published, sort_order, credit)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(g.title || 'Sri Lanka Highlight').trim(),
      String(g.caption || '').trim(),
      String(g.category || 'Beaches').trim(),
      String(g.image_url).trim(),
      g.is_featured ? 1 : 0,
      g.is_instagram ? 1 : 0,
      g.is_published === false ? 0 : 1,
      Number(g.sort_order ?? 50),
      String(g.credit || '').trim()
    );
  const row = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ ...row, is_featured: Boolean(row.is_featured), is_instagram: Boolean(row.is_instagram), is_published: Boolean(row.is_published) });
});

adminRouter.put('/gallery/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Gallery image not found.' });
  const g = req.body || {};
  db.prepare(`
    UPDATE gallery_images SET
      title = ?, caption = ?, category = ?, image_url = ?,
      is_featured = ?, is_instagram = ?, is_published = ?, sort_order = ?, credit = ?
    WHERE id = ?
  `).run(
    String(g.title ?? existing.title).trim(),
    String(g.caption ?? existing.caption).trim(),
    String(g.category ?? existing.category).trim(),
    String(g.image_url ?? existing.image_url).trim(),
    g.is_featured === undefined ? existing.is_featured : g.is_featured ? 1 : 0,
    g.is_instagram === undefined ? existing.is_instagram : g.is_instagram ? 1 : 0,
    g.is_published === undefined ? existing.is_published : g.is_published ? 1 : 0,
    Number(g.sort_order ?? existing.sort_order),
    String(g.credit ?? existing.credit).trim(),
    id
  );
  const row = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(id);
  res.json({ ...row, is_featured: Boolean(row.is_featured), is_instagram: Boolean(row.is_instagram), is_published: Boolean(row.is_published) });
});

adminRouter.delete('/gallery/:id', (req, res) => {
  db.prepare('DELETE FROM gallery_images WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Bookings Management
adminRouter.get('/bookings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all();
  res.json(rows.map(formatBooking));
});

adminRouter.put('/bookings/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Booking not found.' });
  const allowedStatuses = new Set(['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']);
  const status = allowedStatuses.has(req.body?.status) ? req.body.status : existing.status;
  const internalNotes = req.body?.internal_notes === undefined ? existing.internal_notes : String(req.body.internal_notes);
  db.prepare("UPDATE bookings SET status = ?, internal_notes = ?, updated_at = datetime('now') WHERE id = ?").run(
    status,
    internalNotes,
    id
  );
  res.json(formatBooking(db.prepare('SELECT * FROM bookings WHERE id = ?').get(id)));
});

adminRouter.delete('/bookings/:id', (req, res) => {
  db.prepare('DELETE FROM bookings WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Reviews Management
adminRouter.get('/reviews', (_req, res) => {
  const rows = db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all();
  res.json(rows.map((r) => ({ ...r, is_featured: Boolean(r.is_featured) })));
});

adminRouter.put('/reviews/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Review not found.' });
  const allowedStatuses = new Set(['Pending', 'Approved', 'Hidden']);
  const r = req.body || {};
  db.prepare(`
    UPDATE reviews SET
      guest_name = ?, country = ?, rating = ?, review_text = ?,
      status = ?, is_featured = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    String(r.guest_name ?? existing.guest_name).trim(),
    String(r.country ?? existing.country).trim(),
    Math.min(5, Math.max(1, Number(r.rating ?? existing.rating))),
    String(r.review_text ?? existing.review_text).trim(),
    allowedStatuses.has(r.status) ? r.status : existing.status,
    r.is_featured === undefined ? existing.is_featured : r.is_featured ? 1 : 0,
    id
  );
  const row = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  res.json({ ...row, is_featured: Boolean(row.is_featured) });
});

adminRouter.delete('/reviews/:id', (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Contact Messages Management
adminRouter.get('/messages', (_req, res) => {
  res.json(db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all());
});

adminRouter.put('/messages/:id', (req, res) => {
  const id = Number(req.params.id);
  const status = ['New', 'Read', 'Replied'].includes(req.body?.status) ? req.body.status : 'Read';
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, id);
  res.json(db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id));
});

adminRouter.delete('/messages/:id', (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

app.use('/api/admin', adminRouter);

// ==================== SEO: SITEMAP & ROBOTS ====================

app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  const staticRoutes = ['/', '/about', '/destinations', '/tours', '/tailor-made', '/gallery', '/book', '/contact'];
  const tours = db.prepare('SELECT slug, updated_at FROM tours WHERE is_published = 1').all();
  const dests = db.prepare('SELECT slug, updated_at FROM destinations WHERE is_published = 1').all();

  const urls = [
    ...staticRoutes.map((p) => ({ loc: `${baseUrl}${p}`, priority: p === '/' ? '1.0' : '0.8' })),
    ...tours.map((t) => ({ loc: `${baseUrl}/tours/${t.slug}`, lastmod: (t.updated_at || '').slice(0, 10), priority: '0.9' })),
    ...dests.map((d) => ({ loc: `${baseUrl}/destinations?focus=${d.slug}`, lastmod: (d.updated_at || '').slice(0, 10), priority: '0.7' })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`
    )
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// ==================== PRODUCTION STATIC + DYNAMIC META ====================

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { index: false, maxAge: '1h' }));
} else if (fs.existsSync(PUBLIC_DIR)) {
  app.use(express.static(PUBLIC_DIR, { maxAge: '1h' }));
}

function getRouteMeta(reqPath) {
  const metaMap = {
    '/': {
      title: '3 Ceylon Tours | Luxury Private Sri Lanka Tours & Tailor-Made Journeys',
      desc: 'Discover Sri Lanka with 3 Ceylon Tours in Galle. Explore Sigiriya, Ella, Kandy, Yala, Mirissa & Galle Fort with custom 3D tour planning and private chauffeur-guided journeys.',
    },
    '/about': {
      title: 'About Us | 3 Ceylon Tours – Galle, Sri Lanka',
      desc: 'Meet 3 Ceylon Tours, based in Galle, Sri Lanka. Learn about our passion for thoughtful, tailor-made Sri Lankan hospitality.',
    },
    '/destinations': {
      title: 'Sri Lanka Destinations | 3 Ceylon Tours',
      desc: 'Explore cultural heritage, misty hill country, golden beaches, and wildlife parks across Sri Lanka with 3 Ceylon Tours.',
    },
    '/tours': {
      title: 'Curated Sri Lanka Tours & Itineraries | 3 Ceylon Tours',
      desc: 'Browse private day-by-day Sri Lankan tour itineraries covering heritage, tea trails, wildlife safaris, and southern beaches.',
    },
    '/tailor-made': {
      title: 'Create My Dream Trip in Sri Lanka | 3 Ceylon Tours',
      desc: 'Pick the Sri Lankan destinations you want to visit, arrange your route order, and submit your tailor-made dream trip for a custom quotation.',
    },
    '/gallery': {
      title: 'Sri Lanka Photo Gallery | 3 Ceylon Tours',
      desc: 'Authentic photography from beaches, wildlife safaris, mountains, heritage sites, tea estates, waterfalls, and Sri Lankan cuisine.',
    },
    '/book': {
      title: 'Book Your Sri Lanka Journey | 3 Ceylon Tours',
      desc: 'Send a private booking enquiry to 3 Ceylon Tours in Galle, Sri Lanka for tailor-made tours and curated itineraries.',
    },
    '/contact': {
      title: 'Contact Us | 3 Ceylon Tours – Galle, Sri Lanka',
      desc: 'Reach 3 Ceylon Tours in Galle, Sri Lanka on WhatsApp (+94 76 402 9705) or email Info3ceylontours@gmail.com.',
    },
    '/admin': {
      title: 'Admin Portal | 3 Ceylon Tours',
      desc: 'Protected management dashboard for 3 Ceylon Tours.',
    },
  };
  return metaMap[reqPath] || metaMap['/'];
}

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    return res.status(503).send('Frontend build not found. Run `npm run build` first or use `npm run dev`.');
  }
  let html = fs.readFileSync(indexPath, 'utf-8');
  const meta = getRouteMeta(req.path);
  html = html
    .replace(/<title>.*?<\/title>/i, `<title>${meta.title}</title>`)
    .replace(
      /<meta name="description" content=".*?"\s*\/?>/i,
      `<meta name="description" content="${meta.desc}" />`
    );
  res.type('html').send(html);
});

app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(PORT, () => {
  console.log(`3 Ceylon Tours server running on http://localhost:${PORT}`);
});
