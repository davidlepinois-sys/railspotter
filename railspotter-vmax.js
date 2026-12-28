// railspotter-vmax.js - Vitesses maximales nominales par ligne (OpenDataSoft v2.1)
const DEFAULT_VMAX_DATASET = 'vitesse-maximale-nominale-sur-ligne';
const VMAX_CACHE_TTL_MS = 7 * 24 * 3600 * 1000;

function toNum(v) {
  const n = Number(String(v ?? '').replace(',', '.').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

export function normalizeVmaxRecord(r, idx = 0) {
  const geo = r?.geo_shape?.geometry || r?.geo_shape || null;
  const vmax = toNum(
    r?.v_max ?? r?.vmax ?? r?.vitesse_maximale ?? r?.vitesse ?? r?.v_nom
  );
  return {
    id: String(r?.id ?? r?.objectid ?? `${r?.code_ligne || 'line'}_${idx}`),
    codeLigne: String(r?.code_ligne ?? r?.rg_troncon ?? '').trim(),
    libelleLigne: String(r?.libelle ?? r?.nom_ligne ?? r?.ligne ?? '').trim(),
    vmaxKmh: vmax,
    pkDebut: String(r?.pk_debut ?? r?.pkd ?? '').trim(),
    pkFin: String(r?.pk_fin ?? r?.pkf ?? '').trim(),
    geometry: geo
  };
}

export function getVmaxStyle(vmaxKmh) {
  const v = Number(vmaxKmh);

  if (!Number.isFinite(v) || v <= 0) {
    return {
      bucket: 'unknown',
      label: 'N/C',
      color: '#94a3b8',
      weight: 2.5,
      opacity: 0.45,
      dashArray: '4 4'
    };
  }
  if (v <= 160) {
    return {
      bucket: 'lte-160',
      label: '≤ 160 km/h',
      color: '#10b981',
      weight: 3,
      opacity: 0.72,
      dashArray: null
    };
  }
  if (v <= 220) {
    return {
      bucket: 'lte-220',
      label: '≤ 220 km/h',
      color: '#0284c7',
      weight: 3.5,
      opacity: 0.78,
      dashArray: null
    };
  }
  if (v >= 300) {
    return {
      bucket: 'gte-300',
      label: '≥ 300 km/h',
      color: '#db2777',
      weight: 4.5,
      opacity: 0.9,
      dashArray: null
    };
  }
  return {
    bucket: '221-299',
    label: '221–299 km/h',
    color: '#f59e0b',
    weight: 4,
    opacity: 0.82,
    dashArray: null
  };
}

function quantizeBounds(bounds) {
  const step = 0.05;
  const q = (v) => (Math.round(Number(v) / step) * step).toFixed(2);
  return {
    south: Number(bounds.south),
    west: Number(bounds.west),
    north: Number(bounds.north),
    east: Number(bounds.east),
    key: `${q(bounds.south)}_${q(bounds.west)}_${q(bounds.north)}_${q(bounds.east)}`
  };
}

export async function loadVmaxInBounds({
  bounds,
  baseOrigin = 'https://data.sncf.com',
  datasetId = DEFAULT_VMAX_DATASET,
  apikey = '',
  maxPages = 6,
  forceRefresh = false
} = {}) {
  if (!bounds) return [];
  const qb = quantizeBounds(bounds);
  const cacheKey = `railspotter_vmax_v1_${datasetId}_${qb.key}`;

  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < VMAX_CACHE_TTL_MS && Array.isArray(parsed.items)) {
          return parsed.items;
        }
      }
    } catch {}
  }

  const where = `in_bbox(geo_shape, ${qb.south.toFixed(5)}, ${qb.west.toFixed(5)}, ${qb.north.toFixed(5)}, ${qb.east.toFixed(5)})`;
  const all = [];

  for (let page = 0; page < maxPages; page++) {
    const params = new URLSearchParams({
      limit: '100',
      offset: String(page * 100),
      where
    });
    if (apikey) params.set('apikey', apikey);
    const url = `${baseOrigin.replace(/\/+$/, '')}/api/explore/v2.1/catalog/datasets/${encodeURIComponent(datasetId)}/records?${params}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`VMAX HTTP ${res.status}`);
    const json = await res.json();
    const total = Number(json?.total_count ?? 0);
    const rows = Array.isArray(json?.results) ? json.results : [];
    rows.forEach((r, i) => all.push(normalizeVmaxRecord(r, page * 100 + i)));
    if (all.length >= total || rows.length < 100) break;
  }

  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), items: all }));
  } catch {}

  return all;
}

export function findNearestVmax(items, lat, lng, codeLigne = '') {
  if (!Array.isArray(items) || !items.length) return null;

  if (codeLigne) {
    const byCode = items.find(x => x.codeLigne && x.codeLigne === String(codeLigne).trim() && x.vmaxKmh != null);
    if (byCode) return byCode;
  }

  let best = null;
  let bestDist2 = Infinity;

  for (const item of items) {
    const g = item.geometry;
    if (!g?.coordinates || item.vmaxKmh == null) continue;
    const coords = g.type === 'MultiLineString' ? g.coordinates.flat() : (g.type === 'LineString' ? g.coordinates : []);
    for (const pt of coords) {
      const lon = Number(pt?.[0]);
      const plat = Number(pt?.[1]);
      if (!Number.isFinite(plat) || !Number.isFinite(lon)) continue;
      const d2 = (plat - lat) ** 2 + (lon - lng) ** 2;
      if (d2 < bestDist2) {
        bestDist2 = d2;
        best = item;
      }
    }
  }
  return bestDist2 < 0.02 ? best : null;
}
