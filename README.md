# 3 Ceylon Tours — Full-Stack Luxury Sri Lankan Tourism Platform

A complete, production-ready tourism website and content-management platform built for **3 Ceylon Tours** (Galle, Sri Lanka).

## Features Built

- **Public Website**
  - Cinematic full-screen hero slideshow with authentic Sri Lankan photography & deep navy (`#00133B`) + white + soft gold theme
  - Animated glassmorphism navigation bar & responsive mobile drawer
  - Welcome section, Popular Destinations, Featured Tours, Why Travel With Us, Interactive 3D Sri Lanka Map, Tailor-Made Tour promotion, Sri Lankan Experiences, Guest Reviews, Instagram Journal, TripAdvisor profile link, Contact & Booking sections, and premium Footer
  - **Destinations (`/destinations`)**: 22+ authentic Sri Lankan destinations across Cultural & Historical, Hill Country, Beach Destinations, and Wildlife & Nature with category filters, detail modal, real coordinates, and "Add to Dream Tour" buttons
  - **Tours (`/tours` & `/tours/:slug`)**: Curated multi-day itineraries with full day-by-day plans, overnight locations, travel distance/duration, included/excluded services, highlights, gallery, and booking links
  - **Tailor-Made Dream Tour Builder (`/tailor-made`)**: Interactive **MapLibre GL JS 3D Satellite/Terrain Map** + toggleable **Three.js sculpted 3D Island model**, real WGS84 coordinates, animated route lines, live road-distance & drive-time estimates, stop reordering, quick presets, date/guest inputs, and instant database submission
  - **Gallery (`/gallery`)**: Masonry layout across all 9 categories with keyboard-navigable lightbox
  - **Book Now (`/book`)**: Validated booking enquiry system generating unique `3CT-YYYYMMDD-XXXX` references, database storage, admin alerts, and pre-filled WhatsApp continuation (explicitly clarifying enquiries are not confirmed reservations until confirmed by the team)
  - **Contact & Reviews (`/contact`)**: Working contact form, Galle Google Maps embed, clickable WhatsApp/Email/Instagram/TripAdvisor links, and moderated Guest Review submission (with optional photo upload)
  - **Automatic December Snowfall**: Lightweight HTML5 Canvas snowfall active automatically in December, stops outside December, plus manual ON/OFF override, Christmas decoration garland toggle, and seasonal banner controls in Admin
  - **SEO**: Dynamic page titles/meta descriptions, Open Graph metadata, `TravelAgency` JSON-LD structured data, dynamic `/sitemap.xml`, and `/robots.txt`

- **Secure Admin Dashboard (`/admin`)**
  - Salted `scrypt` password hashing (`node:crypto`) + constant-time comparison
  - Signed HTTP-only `SameSite=Lax` cookie sessions stored in SQLite
  - Per-IP and per-username login rate limiting
  - Full password-change utility inside `/admin` -> Security
  - **Overview KPIs** & alerts (bookings, enquiries, confirmed, custom dream tours, tours, destinations, published/pending reviews, gallery images)
  - **Destinations CRUD** with photo uploads & real coordinates
  - **Tours CRUD** with unlimited day-by-day itinerary editor (add, edit, delete, reorder days, upload day photos)
  - **Gallery CRUD** with multi-image upload, category tagging, featured & Instagram toggles, hide/delete
  - **Bookings Management** for tour & custom Dream Tour enquiries (status pipeline: New → Contacted → Confirmed → Completed → Cancelled, internal notes, direct WhatsApp/Email reply)
  - **Review Moderation** (Pending → Approved / Hidden, feature, edit, delete — no fake reviews seeded!)
  - **Website, Content & Seasonal Settings** (snowfall auto/on/off, Christmas theme, seasonal banner, maintenance mode, section visibility toggles, hero slides, section backgrounds, About Us, contact details, social links, footer)

## Business Details

- **Business Name**: 3 Ceylon Tours
- **Location**: Galle, Sri Lanka
- **WhatsApp**: +94 76 402 9705
- **Email**: Info3ceylontours@gmail.com
- **Instagram**: https://www.instagram.com/3ceylontours/
- **TripAdvisor**: https://www.tripadvisor.com/Attraction_Review-g297896-d34309567-Reviews-3_Ceylon_Tours-Galle_Galle_District_Southern_Province.html

## Quick Start

### Prerequisites
- Node.js **22.5+** (tested on Node.js `v26.13.0`, uses built-in `node:sqlite` — zero C++ build tools needed)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and set a strong `SESSION_SECRET` (and optionally customize `ADMIN_USERNAME` and `ADMIN_PASSWORD` before first boot):
```bash
cp .env.example .env
```

### 3. Build & Run (Production Mode)
```bash
npm run build
npm start
```
Open:
- Public Website: `http://localhost:3001`
- Admin Dashboard: `http://localhost:3001/admin`

### Development Mode (Hot Reload)
```bash
npm run dev
```

### Initial Admin Credentials
Configured server-side via environment variables on first database creation (default if `.env` omits them: `3ctsrilanka` / `3ctsrilanka@2026`). **Change this immediately** via `/admin` → **Security** after first login.

## Authentic Photography & Credits
All seeded location and gallery photographs in `public/images/` were sourced from verified Wikimedia Commons entries under Creative Commons / open licenses and recorded with source URLs and attributions in `public/images/photo-credits.json`. Administrators can upload and replace any photograph directly from `/admin`.

## Deployment Checklist
1. Set `NODE_ENV=production`, a strong random `SESSION_SECRET` (64+ chars), `SITE_URL=https://yourdomain.com`, and `FORCE_SECURE_COOKIE=true` behind HTTPS.
2. Back up `./data/ceylon.db` and `./uploads/` regularly (or mount them on a persistent disk volume).
3. Run behind Nginx / Caddy / Reverse Proxy forwarding HTTPS traffic to `PORT` (default `3001`).
4. Sign in to `/admin` immediately and change the initial admin password.
