/**
 * railspotter-alerts.js
 * Module optionnel d'alertes SNCF (SIRI SX Lite / GTFS-RT SA) pour RailSpotter.
 * - Cache localStorage avec TTL de 5 minutes
 * - Repli silencieux sur mock-alerts.json ou dernier cache connu hors ligne
 * - Filtrage par UIC et/ou numéro commercial
 */
(function (global) {
  'use strict';

  const CONFIG = {
    storageKey: 'railspotter_alerts_cache_v1',
    ttlMs: 5 * 60 * 1000, // 5 minutes
    fetchTimeoutMs: 4000,
    fallbackUrl: './mock-alerts.json',
    // Optionnel : proxy ou endpoint JSON déjà normalisé (laisser null pour mode mock/local)
    remoteUrl: null,
    containerId: 'rs-alerts-banner'
  };

  let state = {
    alerts: [],
    updatedAt: null,
    sourceMode: 'none' // 'remote' | 'cache' | 'mock' | 'none'
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isValidIsoDate(str) {
    if (!str) return false;
    const t = Date.parse(str);
    return Number.isFinite(t);
  }

  function isAlertActive(alert, nowMs) {
    if (!alert || typeof alert !== 'object') return false;
    if (isValidIsoDate(alert.valid_from) && Date.parse(alert.valid_from) > nowMs) {
      return false;
    }
    if (isValidIsoDate(alert.valid_until) && Date.parse(alert.valid_until) < nowMs) {
      return false;
    }
    return true;
  }

  function normalizeAlert(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const severity = String(raw.severity || 'INFO').toUpperCase();
    return {
      alert_id: String(raw.alert_id || raw.id || crypto.randomUUID?.() || Math.random()),
      source: String(raw.source || 'LOCAL'),
      severity: ['INFO', 'MEDIUM', 'HIGH'].includes(severity) ? severity : 'INFO',
      effect: String(raw.effect || 'UNKNOWN'),
      commercial_numbers: Array.isArray(raw.commercial_numbers)
        ? raw.commercial_numbers.map(String)
        : [],
      affected_uics: Array.isArray(raw.affected_uics)
        ? raw.affected_uics.map(String)
        : [],
      title: String(raw.title || 'Information circulation'),
      message: String(raw.message || ''),
      valid_from: raw.valid_from || null,
      valid_until: raw.valid_until || null,
      updated_at: raw.updated_at || new Date().toISOString()
    };
  }

  function readCache() {
    try {
      const raw = global.localStorage.getItem(CONFIG.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.alerts)) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function writeCache(alerts, sourceMode) {
    try {
      global.localStorage.setItem(
        CONFIG.storageKey,
        JSON.stringify({
          savedAt: Date.now(),
          sourceMode,
          alerts
        })
      );
    } catch (_) {
      // Quota dépassé ou navigation privée : on ignore silencieusement
    }
  }

  async function fetchJsonWithTimeout(url, timeoutMs) {
    const controller = new AbortController();
    const timer = global.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await global.fetch(url, {
        signal: controller.signal,
        cache: 'no-store'
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      return Array.isArray(data) ? data : Array.isArray(data?.alerts) ? data.alerts : [];
    } finally {
      global.clearTimeout(timer);
    }
  }

  function extractAlertsFromPayload(payload) {
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.alerts)
        ? payload.alerts
        : [];
    return list.map(normalizeAlert).filter(Boolean);
  }

  /**
   * Charge les alertes en respectant :
   * 1. Cache frais (< TTL) si forceRefresh = false
   * 2. Réseau (si remoteUrl configuré et en ligne)
   * 3. Dernier cache connu (même expiré, marqué stale)
   * 4. Repli sur mock-alerts.json
   */
  async function refresh(options = {}) {
    const { force = false, payload = null } = options;
    const now = Date.now();

    // Injection directe (ex. depuis un bundle JSON local)
    if (payload) {
      const alerts = extractAlertsFromPayload(payload);
      state = { alerts, updatedAt: now, sourceMode: 'payload' };
      writeCache(alerts, 'payload');
      return state.alerts;
    }

    const cached = readCache();
    const cacheAge = cached ? now - (cached.savedAt || 0) : Infinity;

    if (!force && cached && cacheAge < CONFIG.ttlMs) {
      state = {
        alerts: cached.alerts,
        updatedAt: cached.savedAt,
        sourceMode: 'cache'
      };
      return state.alerts;
    }

    // Tentative réseau uniquement si configuré et navigateur en ligne
    if (CONFIG.remoteUrl && global.navigator?.onLine !== false) {
      try {
        const rawList = await fetchJsonWithTimeout(CONFIG.remoteUrl, CONFIG.fetchTimeoutMs);
        const alerts = rawList.map(normalizeAlert).filter(Boolean);
        state = { alerts, updatedAt: now, sourceMode: 'remote' };
        writeCache(alerts, 'remote');
        return state.alerts;
      } catch (_) {
        // Repli silencieux vers cache / mock
      }
    }

    if (cached && cached.alerts.length > 0) {
      state = {
        alerts: cached.alerts,
        updatedAt: cached.savedAt,
        sourceMode: 'cache-stale'
      };
      return state.alerts;
    }

    // Dernier repli : fichier mock local (mis en cache par sw.js)
    try {
      const rawMock = await fetchJsonWithTimeout(CONFIG.fallbackUrl, CONFIG.fetchTimeoutMs);
      const alerts = rawMock.map(normalizeAlert).filter(Boolean);
      state = { alerts, updatedAt: now, sourceMode: 'mock' };
      writeCache(alerts, 'mock');
      return state.alerts;
    } catch (_) {
      state = { alerts: [], updatedAt: null, sourceMode: 'none' };
      return [];
    }
  }

  function query({ uic = null, commercialNumber = null, includeExpired = false } = {}) {
    const now = Date.now();
    const targetUic = uic ? String(uic) : null;
    const targetNum = commercialNumber ? String(commercialNumber) : null;

    return state.alerts.filter((alert) => {
      if (!includeExpired && !isAlertActive(alert, now)) return false;
      if (!targetUic && !targetNum) return true;

      const matchUic = targetUic && alert.affected_uics.includes(targetUic);
      const matchNum = targetNum && alert.commercial_numbers.includes(targetNum);
      return Boolean(matchUic || matchNum);
    });
  }

  function isStale() {
    if (!state.updatedAt) return true;
    return Date.now() - state.updatedAt > CONFIG.ttlMs;
  }

  function renderFor(filter = {}, containerId = CONFIG.containerId) {
    const el = global.document?.getElementById(containerId);
    if (!el) return [];

    const matches = query(filter);
    if (matches.length === 0) {
      el.hidden = true;
      el.innerHTML = '';
      return [];
    }

    const staleAttr = isStale() ? ' rs-alert--stale' : '';
    const staleNote = isStale() ? ' · cache > 5 min' : '';

    el.innerHTML = matches
      .map((a) => {
        const sevClass = `rs-alert--${a.severity.toLowerCase()}`;
        return `
          <div class="rs-alert ${sevClass}${staleAttr}" role="status">
            <div class="rs-alert__head">
              <span class="rs-alert__badge">${escapeHtml(a.severity)}</span>
              <strong class="rs-alert__title">${escapeHtml(a.title)}</strong>
              <span class="rs-alert__meta">${escapeHtml(a.source)}${escapeHtml(staleNote)}</span>
            </div>
            ${a.message ? `<p class="rs-alert__body">${escapeHtml(a.message)}</p>` : ''}
          </div>
        `;
      })
      .join('');

    el.hidden = false;
    return matches;
  }

  async function init(customConfig = {}) {
    Object.assign(CONFIG, customConfig);
    await refresh({ force: false });
    renderFor({});
    return state;
  }

  global.RailSpotterAlerts = {
    init,
    refresh,
    query,
    renderFor,
    isStale,
    getState: () => ({ ...state })
  };
})(window);
