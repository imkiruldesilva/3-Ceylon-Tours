export async function apiRequest(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(url, {
    credentials: 'include',
    headers: isFormData
      ? options.headers
      : { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
    body: isFormData
      ? options.body
      : options.body !== undefined && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function buildWhatsAppUrl(number = '94764029705', message = '') {
  const digits = String(number || '94764029705').replace(/[^\d]/g, '');
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildMailtoUrl(email = 'Info3ceylontours@gmail.com', subject = '', body = '') {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const qs = params.toString();
  return `mailto:${email}${qs ? `?${qs}` : ''}`;
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computeClientRouteStats(stops = []) {
  if (!stops || stops.length === 0) {
    return { legs: [], totalDistanceKm: 0, totalDurationHours: 0, totalDurationText: '0 hr', suggestedDays: 0 };
  }
  const legs = [];
  let totalDistanceKm = 0;
  let totalDurationHours = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    const straight = haversineKm(a.latitude, a.longitude, b.latitude, b.longitude);
    const isHill = (a.elevation_m || 0) >= 450 || (b.elevation_m || 0) >= 450;
    const isExpressway = a.latitude <= 7.3 && b.latitude <= 7.3 && a.longitude <= 80.5 && b.longitude <= 80.5;
    const factor = isHill ? 1.62 : isExpressway ? 1.24 : 1.32;
    const distanceKm = Math.max(5, Math.round(straight * factor));
    const speed = isHill ? 33 : isExpressway ? 62 : 46;
    const durationHours = distanceKm / speed;
    const hrs = Math.floor(durationHours);
    const mins = Math.round(((durationHours - hrs) * 60) / 5) * 5;
    const formattedTime =
      hrs === 0
        ? `${Math.max(15, mins)} min`
        : mins === 0
        ? `${hrs} hr`
        : mins === 60
        ? `${hrs + 1} hr`
        : `${hrs} hr ${mins} min`;
    legs.push({ from: a.name, to: b.name, distanceKm, durationHours, formattedTime });
    totalDistanceKm += distanceKm;
    totalDurationHours += durationHours;
  }
  const hrs = Math.floor(totalDurationHours);
  const mins = Math.round(((totalDurationHours - hrs) * 60) / 5) * 5;
  const totalDurationText =
    stops.length === 1
      ? 'Base Stay'
      : mins === 0
      ? `${hrs} hr`
      : mins === 60
      ? `${hrs + 1} hr`
      : `${hrs} hr ${mins} min`;
  const suggestedDays = Math.max(stops.length, Math.min(21, Math.ceil(stops.length * 1.15 + totalDistanceKm / 480)));
  return { legs, totalDistanceKm, totalDurationHours, totalDurationText, suggestedDays };
}
