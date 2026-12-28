// railspotter-pn.js - Calque Passages à niveau (OpenDataSoft v2.1) pour RailSpotter
const DEFAULT_PN_DATASET = 'liste-des-passages-a-niveau';
const PN_CACHE_TTL_MS = 7 * 24 * 3600 * 1000; // 7 jours

export function buildPnRecordsUrl(baseOrigin = 'https://data.sncf.com', datasetId = DEFAULT_PN_DATASET, opts = {}) {
  const limit = Math.min(Math.max(Number(opts.limit) || 100, 1), 100);
  const offset = Math.max(Number(opts.offset) || 0, 0);
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (opts.where) params.set('where', opts.where);
  if (opts.apikey) params.set('apikey', opts.apikey);
  return `${baseOrigin.replace(/\/+$/, '')}/api/explore/v2.1/catalog/datasets/${encodeURIComponent(datasetId)}/records?${params.toString()}`;
}

export function normalizePnRecord(r) {
  const lat = Number(r?.geo_point_2d?.lat ?? r?.c_geo?.lat ?? r?.y_wgs84);
  const lng = Number(r?.geo_point_2d?.lon ?? r?.c_geo?.lon ?? r?.x_wgs84);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return {
    id: String(r?.id_if ?? r?.cle_pn_od ?? `${lat.toFixed(5)}_${lng.toFixed(5)}`),
    libelle: String(r?.libelle ?? 'Passage à Niveau').trim(),
    classe: String(r?.mnemo ?? '').trim(),
    obstacle: String(r?.obstacle ?? '').trim(),
    codeLigne: String(r?.code_ligne ?? '').trim(),
    pk: String(r?.pk ?? '').trim(),
    commune: String(r?.saco_libelle_commune ?? '').trim(),
    lat,
    lng
  };
}

export async function fetchPnPage({
  baseOrigin = 'https://data.sncf.com',
  datasetId = DEFAULT_PN_DATASET,
  apikey = '',
  limit = 100,
  offset = 0,
  where = ''
} = {}) {
  const url = buildPnRecordsUrl(baseOrigin, datasetId, { limit, offset, where, apikey });
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    const err = new Error(`PN HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const json = await res.json();
  const totalCount = Number(json?.total_count ?? 0);
  const items = (Array.isArray(json?.results) ? json.results : [])
    .map(normalizePnRecord)
    .filter(Boolean);
  return { totalCount, items };
}

function quantizeBounds(bounds) {
  const step = 0.05; // ~5 km grid quantization for stable cache keys
  const q = (v) => (Math.round(Number(v) / step) * step).toFixed(2);
  return {
    south: Number(bounds.south),
    west: Number(bounds.west),
    north: Number(bounds.north),
    east: Number(bounds.east),
    key: `${q(bounds.south)}_${q(bounds.west)}_${q(bounds.north)}_${q(bounds.east)}`
  };
}

function buildBboxWhereClause(qb, field = 'geo_point_2d') {
  const s = qb.south.toFixed(5);
  const w = qb.west.toFixed(5);
  const n = qb.north.toFixed(5);
  const e = qb.east.toFixed(5);
  return `in_bbox(${field}, ${s}, ${w}, ${n}, ${e})`;
}

async function fetchPnPageWithGeoFallback({
  baseOrigin,
  datasetId,
  apikey,
  limit,
  offset,
  qb,
  preferredFieldRef
}) {
  const fields = preferredFieldRef.current
    ? [preferredFieldRef.current]
    : ['geo_point_2d', 'c_geo'];

  let lastErr = null;
  for (const field of fields) {
    try {
      const where = buildBboxWhereClause(qb, field);
      const data = await fetchPnPage({ baseOrigin, datasetId, apikey, limit, offset, where });
      preferredFieldRef.current = field;
      return data;
    } catch (err) {
      lastErr = err;
      if (err?.status !== 400) throw err;
    }
  }
  throw lastErr || new Error('PN HTTP 400');
}

export async function loadPnInBounds({
  bounds,
  baseOrigin = 'https://data.sncf.com',
  datasetId = DEFAULT_PN_DATASET,
  apikey = '',
  maxPages = 8,
  forceRefresh = false
} = {}) {
  if (!bounds) return { items: [], totalCount: 0, truncated: false, source: 'empty' };
  const qb = quantizeBounds(bounds);
  const cacheKey = `railspotter_pn_bbox_v3_${datasetId}_${qb.key}`;

  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < PN_CACHE_TTL_MS && Array.isArray(parsed.items)) {
          return {
            items: parsed.items,
            totalCount: parsed.totalCount ?? parsed.items.length,
            truncated: Boolean(parsed.truncated),
            source: 'cache'
          };
        }
      }
    } catch {}
  }

  const preferredFieldRef = { current: null };
  const all = [];
  let totalCount = 0;
  let truncated = false;

  for (let page = 0; page < maxPages; page++) {
    const { items, totalCount: tc } = await fetchPnPageWithGeoFallback({
      baseOrigin,
      datasetId,
      apikey,
      limit: 100,
      offset: page * 100,
      qb,
      preferredFieldRef
    });
    if (page === 0) totalCount = tc;
    all.push(...items);
    if (all.length >= totalCount || items.length < 100) break;
    if (page === maxPages - 1 && all.length < totalCount) truncated = true;
  }

  try {
    localStorage.setItem(cacheKey, JSON.stringify({
      ts: Date.now(),
      items: all,
      totalCount,
      truncated
    }));
  } catch {}

  return { items: all, totalCount, truncated, source: 'ods' };
}

export async function loadPnAroundUser({
  lat,
  lng,
  radiusKm = 30,
  baseOrigin = 'https://data.sncf.com',
  datasetId = DEFAULT_PN_DATASET,
  apikey = '',
  maxPages = 3,
  forceRefresh = false
} = {}) {
  const latDelta = radiusKm / 111.32;
  const lngDelta = radiusKm / (111.32 * Math.max(Math.cos((lat * Math.PI) / 180), 0.2));
  return loadPnInBounds({
    bounds: {
      south: lat - latDelta,
      north: lat + latDelta,
      west: lng - lngDelta,
      east: lng + lngDelta
    },
    baseOrigin,
    datasetId,
    apikey,
    maxPages,
    forceRefresh
  });
}
