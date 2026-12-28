// railspotter-ps.js - Passages souterrains (OpenDataSoft v2.1)
const DEFAULT_PS_DATASET = 'liste-des-passages-souterrains';
const PS_CACHE_TTL_MS = 7 * 24 * 3600 * 1000;

function extractLatLng(r) {
  const gp = r?.geo_point_2d;
  if (gp && Number.isFinite(Number(gp.lat)) && Number.isFinite(Number(gp.lon))) {
    return { lat: Number(gp.lat), lng: Number(gp.lon) };
  }
  const coords = r?.geo_shape?.geometry?.coordinates || r?.geo_shape?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2 && Number.isFinite(Number(coords[0])) && Number.isFinite(Number(coords[1]))) {
    return { lat: Number(coords[1]), lng: Number(coords[0]) };
  }
  return null;
}

export function normalizePsRecord(r, idx = 0) {
  const pos = extractLatLng(r);
  if (!pos) return null;
  return {
    id: String(r?.id ?? r?.objectid ?? `${r?.code_ligne || 'ps'}_${r?.pk || idx}`),
    libelle: String(r?.libelle ?? r?.nom ?? r?.intitule ?? 'Passage souterrain').trim(),
    commune: String(r?.commune ?? r?.nom_commune ?? '').trim(),
    codeLigne: String(r?.code_ligne ?? r?.rg_troncon ?? '').trim(),
    pk: String(r?.pk ?? r?.pk_debut ?? '').trim(),
    type: String(r?.type ?? r?.nature ?? r?.categorie ?? '').trim(),
    lat: pos.lat,
    lng: pos.lng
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

export async function loadPsInBounds({
  bounds,
  baseOrigin = 'https://data.sncf.com',
  datasetId = DEFAULT_PS_DATASET,
  apikey = '',
  maxPages = 6,
  forceRefresh = false
} = {}) {
  if (!bounds) return { items: [], totalCount: 0, truncated: false };
  const qb = quantizeBounds(bounds);
  const cacheKey = `railspotter_ps_v1_${datasetId}_${qb.key}`;

  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < PS_CACHE_TTL_MS && Array.isArray(parsed.items)) {
          return {
            items: parsed.items,
            totalCount: parsed.totalCount ?? parsed.items.length,
            truncated: Boolean(parsed.truncated)
          };
        }
      }
    } catch {}
  }

  const where = `in_bbox(geo_point_2d, ${qb.south.toFixed(5)}, ${qb.west.toFixed(5)}, ${qb.north.toFixed(5)}, ${qb.east.toFixed(5)})`;
  const all = [];
  let totalCount = 0;

  for (let page = 0; page < maxPages; page++) {
    const params = new URLSearchParams({
      limit: '100',
      offset: String(page * 100),
      where
    });
    if (apikey) params.set('apikey', apikey);
    const url = `${baseOrigin.replace(/\/+$/, '')}/api/explore/v2.1/catalog/datasets/${encodeURIComponent(datasetId)}/records?${params}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`PS HTTP ${res.status}`);
    const json = await res.json();
    totalCount = Number(json?.total_count ?? 0);
    const rows = Array.isArray(json?.results) ? json.results : [];
    rows.forEach((r, i) => {
      const norm = normalizePsRecord(r, page * 100 + i);
      if (norm) all.push(norm);
    });
    if (all.length >= totalCount || rows.length < 100) break;
  }

  const truncated = totalCount > all.length;
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), items: all, totalCount, truncated }));
  } catch {}

  return { items: all, totalCount, truncated };
}
