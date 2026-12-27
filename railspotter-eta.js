// railspotter-eta.js - Calcul ETA de passage par rapport à la géolocalisation
export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function distanceToSegmentKm(userPos, a, b) {
  if (!userPos || !a || !b) return null;
  const latRef = (userPos.lat * Math.PI) / 180;
  const kx = 111.32 * Math.cos(latRef);
  const ky = 110.574;

  const px = (userPos.lng - a.lng) * kx;
  const py = (userPos.lat - a.lat) * ky;
  const vx = (b.lng - a.lng) * kx;
  const vy = (b.lat - a.lat) * ky;

  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (px * vx + py * vy) / lenSq)) : 0;

  const projX = t * vx;
  const projY = t * vy;
  const distKm = Math.hypot(px - projX, py - projY);

  return {
    distKm: Number(distKm.toFixed(1)),
    progressOnSegment: Number(t.toFixed(2))
  };
}

export function computePassageEta(train, userPos, prevDistances = null) {
  if (!userPos || typeof train.lat !== 'number' || typeof train.lng !== 'number') {
    return null;
  }

  const directDistKm = haversineKm(userPos.lat, userPos.lng, train.lat, train.lng);
  const seg = distanceToSegmentKm(userPos, train.segmentFrom, train.segmentTo);
  const effectiveDistKm = seg ? Math.min(directDistKm, seg.distKm) : directDistKm;

  const speed = Math.max(Number(train.speedKmh) || 120, 30);
  const etaMin = Math.max(0, Math.round((effectiveDistKm / speed) * 60));

  let trend = 'stable';
  if (prevDistances && typeof prevDistances[train.id] === 'number') {
    const delta = directDistKm - prevDistances[train.id];
    if (delta < -0.15) trend = 'approaching';
    else if (delta > 0.15) trend = 'leaving';
  }
  if (prevDistances) {
    prevDistances[train.id] = directDistKm;
  }

  const etaDate = new Date(Date.now() + etaMin * 60000);
  const etaClock = etaDate.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return {
    directDistKm: Number(directDistKm.toFixed(1)),
    trackDistKm: seg ? seg.distKm : Number(directDistKm.toFixed(1)),
    etaMin,
    etaClock,
    trend
  };
}

export function requestUserLocation(onSuccess, onFallback, fallbackPos = { lat: 49.14, lng: 4.55 }) {
  if (!navigator.geolocation) {
    onFallback?.(fallbackPos, 'unsupported');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      onSuccess?.({
        lat: Number(pos.coords.latitude.toFixed(5)),
        lng: Number(pos.coords.longitude.toFixed(5)),
        accuracyM: Math.round(pos.coords.accuracy || 0),
        source: 'gps'
      });
    },
    (err) => {
      onFallback?.(fallbackPos, err?.code === 1 ? 'denied' : 'unavailable');
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
  );
}
