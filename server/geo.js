// Real Sri Lanka approximate coastline polygon (WGS84 [lng, lat] clockwise)
// Used for clean island outline highlighting on the interactive map and 3D sculpted terrain model
export const SRI_LANKA_GEOJSON = {
  type: 'Feature',
  properties: { name: 'Sri Lanka' },
  geometry: {
    type: 'Polygon',
    coordinates: [[
      [80.03, 9.82],
      [80.22, 9.75],
      [80.42, 9.60],
      [80.66, 9.42],
      [80.83, 9.26],
      [80.98, 9.02],
      [81.14, 8.75],
      [81.24, 8.58],
      [81.23, 8.43],
      [81.39, 8.22],
      [81.53, 8.00],
      [81.70, 7.72],
      [81.82, 7.45],
      [81.88, 7.12],
      [81.86, 6.84],
      [81.76, 6.60],
      [81.57, 6.38],
      [81.30, 6.22],
      [81.05, 6.12],
      [80.80, 6.02],
      [80.58, 5.92],
      [80.46, 5.94],
      [80.22, 6.02],
      [80.09, 6.14],
      [79.99, 6.42],
      [79.90, 6.68],
      [79.84, 6.93],
      [79.84, 7.21],
      [79.81, 7.56],
      [79.79, 7.86],
      [79.74, 8.18],
      [79.83, 8.42],
      [79.92, 8.68],
      [79.92, 8.95],
      [79.96, 9.15],
      [79.82, 9.38],
      [79.87, 9.65],
      [79.96, 9.79],
      [80.03, 9.82],
    ]],
  },
};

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

export function estimateRoadLeg(from, to) {
  const straightKm = haversineKm(from.latitude, from.longitude, to.latitude, to.longitude);
  const isHillLeg =
    (from.elevation_m || 0) >= 450 || (to.elevation_m || 0) >= 450;
  const isExpresswayCorridor =
    (from.latitude <= 7.3 && to.latitude <= 7.3 && from.longitude <= 80.5 && to.longitude <= 80.5);

  const roadFactor = isHillLeg ? 1.62 : isExpresswayCorridor ? 1.24 : 1.32;
  const distanceKm = Math.max(5, Math.round(straightKm * roadFactor));
  const avgSpeedKmh = isHillLeg ? 33 : isExpresswayCorridor ? 62 : 46;
  const durationHours = distanceKm / avgSpeedKmh;
  const hours = Math.floor(durationHours);
  const mins = Math.round((durationHours - hours) * 60 / 5) * 5;
  const formattedTime =
    hours === 0
      ? `${Math.max(15, mins)} min`
      : mins === 0
      ? `${hours} hr`
      : mins === 60
      ? `${hours + 1} hr`
      : `${hours} hr ${mins} min`;

  return {
    distanceKm,
    durationHours: Number(durationHours.toFixed(2)),
    formattedTime,
    terrain: isHillLeg ? 'Mountain & Scenic' : isExpresswayCorridor ? 'Southern Expressway' : 'Highway & Country Road',
  };
}

export function calculateRouteStats(stops = []) {
  if (!stops || stops.length === 0) {
    return { legs: [], totalDistanceKm: 0, totalDurationHours: 0, totalDurationText: '0 hr', suggestedDays: 0 };
  }
  const legs = [];
  let totalDistanceKm = 0;
  let totalDurationHours = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const leg = estimateRoadLeg(stops[i], stops[i + 1]);
    legs.push({
      from: stops[i].name,
      to: stops[i + 1].name,
      ...leg,
    });
    totalDistanceKm += leg.distanceKm;
    totalDurationHours += leg.durationHours;
  }
  const hrs = Math.floor(totalDurationHours);
  const mins = Math.round((totalDurationHours - hrs) * 60 / 5) * 5;
  const totalDurationText =
    stops.length === 1
      ? 'Base Stay'
      : mins === 0
      ? `${hrs} hr`
      : mins === 60
      ? `${hrs + 1} hr`
      : `${hrs} hr ${mins} min`;

  const suggestedDays = Math.max(stops.length, Math.min(21, Math.ceil(stops.length * 1.15 + totalDistanceKm / 480)));
  return {
    legs,
    totalDistanceKm,
    totalDurationHours: Number(totalDurationHours.toFixed(2)),
    totalDurationText,
    suggestedDays,
  };
}
