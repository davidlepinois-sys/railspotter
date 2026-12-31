(function () {
  'use strict';

  const DEFAULT_LIVE_URL = 'https://raspy-wind-9985.davidlepinois.workers.dev/api/trains';

  const FALLBACK_STATIONS = [
    { code_uic: '87113001', libelle: 'Paris-Est', commune: 'PARIS', voyageurs: true, fret: false, lat: 48.8768, lon: 2.3592 },
    { code_uic: '87171007', libelle: 'Reims', commune: 'REIMS', voyageurs: true, fret: true, lat: 49.2591, lon: 4.0247 },
    { code_uic: '87171926', libelle: 'Champagne-Ardenne TGV', commune: 'BEZANNES', voyageurs: true, fret: false, lat: 49.2116, lon: 4.1567 },
    { code_uic: '87171009', libelle: 'Châlons-en-Champagne', commune: 'CHALONS', voyageurs: true, fret: true, lat: 48.9554, lon: 4.3489 },
    { code_uic: '87212027', libelle: 'Strasbourg', commune: 'STRASBOURG', voyageurs: true, fret: true, lat: 48.5849, lon: 7.7345 },
    { code_uic: '87140004', libelle: 'Nancy-Ville', commune: 'NANCY', voyageurs: true, fret: true, lat: 48.6899, lon: 6.1743 },
    { code_uic: '87192034', libelle: 'Metz-Ville', commune: 'METZ', voyageurs: true, fret: true, lat: 49.1095, lon: 6.1767 },
    { code_uic: '87722003', libelle: 'Lyon Part-Dieu', commune: 'LYON', voyageurs: true, fret: false, lat: 45.7606, lon: 4.8594 },
    { code_uic: '87751008', libelle: 'Marseille Saint-Charles', commune: 'MARSEILLE', voyageurs: true, fret: true, lat: 43.3027, lon: 5.3806 },
    { code_uic: '87581009', libelle: 'Bordeaux Saint-Jean', commune: 'BORDEAUX', voyageurs: true, fret: true, lat: 44.8258, lon: -0.5567 },
    { code_uic: '87611004', libelle: 'Toulouse Matabiau', commune: 'TOULOUSE', voyageurs: true, fret: true, lat: 43.6111, lon: 1.4539 },
    { code_uic: '87286005', libelle: 'Lille-Flandres', commune: 'LILLE', voyageurs: true, fret: false, lat: 50.6366, lon: 3.0706 },
    { code_uic: '87481002', libelle: 'Nantes', commune: 'NANTES', voyageurs: true, fret: true, lat: 47.2173, lon: -1.5420 },
    { code_uic: '87471003', libelle: 'Rennes', commune: 'RENNES', voyageurs: true, fret: false, lat: 48.1033, lon: -1.6725 }
  ];

  const STATIONS = Object.fromEntries(FALLBACK_STATIONS.map(s => [s.code_uic, [s.lat, s.lon, s.libelle]]));

  const CARBON_ROUTES = [
    { transporteur: 'TGV', origine: 'Paris Nord', origine_uic: '87271007', destination: 'Calais Ville', destination_uic: '87317263', distance_entre_les_gares: 335, train_empreinte_carbone_kgco2e: 1.1725, distance_routiere: 297, autocar_longue_distance_empreinte_carbone_kgco2e: 11.286, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 27.918, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 26.433, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Montpellier Saint-Roch', destination_uic: '87773002', distance_entre_les_gares: 738.861, train_empreinte_carbone_kgco2e: 2.5860135, distance_routiere: 749, autocar_longue_distance_empreinte_carbone_kgco2e: 28.462, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 70.406, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 66.661, distance_aerienne: 596, avion_empreinte_carbone_kgco2e: 74.5 },
    { transporteur: 'TGV', origine: 'Paris Montparnasse', origine_uic: '87391003', destination: 'Arcachon', destination_uic: '87582668', distance_entre_les_gares: 595, train_empreinte_carbone_kgco2e: 2.0825, distance_routiere: 650, autocar_longue_distance_empreinte_carbone_kgco2e: 24.7, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 61.1, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 57.85, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Aéroport Charles de Gaulle 2 TGV', origine_uic: '87271494', destination: 'Bruxelles Midi Brussel Zuid', destination_uic: '88140010', distance_entre_les_gares: 291, train_empreinte_carbone_kgco2e: 1.0185, distance_routiere: 289, autocar_longue_distance_empreinte_carbone_kgco2e: 10.982, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 27.166, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 25.721, distance_aerienne: 241, avion_empreinte_carbone_kgco2e: 30.125 },
    { transporteur: 'TGV', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Chambéry - Challes-les-Eaux', destination_uic: '87741009', distance_entre_les_gares: 531.951, train_empreinte_carbone_kgco2e: 1.8618285, distance_routiere: 571, autocar_longue_distance_empreinte_carbone_kgco2e: 21.698, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 53.674, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 50.819, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Marseille Saint-Charles', destination_uic: '87751008', distance_entre_les_gares: 750.138, train_empreinte_carbone_kgco2e: 2.625483, distance_routiere: 775, autocar_longue_distance_empreinte_carbone_kgco2e: 29.45, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 72.85, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 68.975, distance_aerienne: 662, avion_empreinte_carbone_kgco2e: 82.75 },
    { transporteur: 'TGV', origine: 'Aeroport CDG2 TGV Roissy', origine_uic: '87271494', destination: 'Lille Europe', destination_uic: '87223263', distance_entre_les_gares: 203, train_empreinte_carbone_kgco2e: 0.7105, distance_routiere: 201, autocar_longue_distance_empreinte_carbone_kgco2e: 7.638, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 18.894, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 17.889, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Paris Montparnasse', origine_uic: '87391003', destination: 'Saint-Pierre-des-Corps', destination_uic: '87571240', distance_entre_les_gares: 221, train_empreinte_carbone_kgco2e: 0.7735, distance_routiere: 239, autocar_longue_distance_empreinte_carbone_kgco2e: 9.082, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 22.466, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 21.271, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Dijon', destination_uic: '87713040', distance_entre_les_gares: 290, train_empreinte_carbone_kgco2e: 1.015, distance_routiere: 315, autocar_longue_distance_empreinte_carbone_kgco2e: 11.97, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 29.61, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 28.035, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Lyon Part Dieu', origine_uic: '87723197', destination: 'Marseille Saint-Charles', destination_uic: '87751008', distance_entre_les_gares: 325, train_empreinte_carbone_kgco2e: 1.1375, distance_routiere: 315, autocar_longue_distance_empreinte_carbone_kgco2e: 11.97, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 29.61, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 28.035, distance_aerienne: 277, avion_empreinte_carbone_kgco2e: 34.625 },
    { transporteur: 'TGV', origine: 'Paris Montparnasse', origine_uic: '87391003', destination: 'Angoulême', destination_uic: '87583005', distance_entre_les_gares: 428, train_empreinte_carbone_kgco2e: 1.498, distance_routiere: 450, autocar_longue_distance_empreinte_carbone_kgco2e: 17.1, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 42.3, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 40.05, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Paris Est', origine_uic: '87113001', destination: 'Metz', destination_uic: '87192039', distance_entre_les_gares: 352, train_empreinte_carbone_kgco2e: 1.232, distance_routiere: 332, autocar_longue_distance_empreinte_carbone_kgco2e: 12.616, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 31.208, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 29.548, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TGV', origine: 'Paris Est', origine_uic: '87113001', destination: 'Nancy', destination_uic: '87141002', distance_entre_les_gares: 367, train_empreinte_carbone_kgco2e: 1.2845, distance_routiere: 386, autocar_longue_distance_empreinte_carbone_kgco2e: 14.668, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 36.284, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 34.354, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'International', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Oulx Cesana Clav Sestriere', destination_uic: '83002048', distance_entre_les_gares: 660, train_empreinte_carbone_kgco2e: 6.534, distance_routiere: 698, autocar_longue_distance_empreinte_carbone_kgco2e: 26.524, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 65.612, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 62.122, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'International', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Torino Porta Susa', destination_uic: '83002220', distance_entre_les_gares: 734, train_empreinte_carbone_kgco2e: 7.2666, distance_routiere: 776, autocar_longue_distance_empreinte_carbone_kgco2e: 29.488, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 72.944, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 69.064, distance_aerienne: 586, avion_empreinte_carbone_kgco2e: 73.25 },
    { transporteur: 'International', origine: 'Paris Gare de Lyon', origine_uic: '87686006', destination: 'Milano P Garibaldi', destination_uic: '83016451', distance_entre_les_gares: 877, train_empreinte_carbone_kgco2e: 8.6823, distance_routiere: 913, autocar_longue_distance_empreinte_carbone_kgco2e: 34.694, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 85.822, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 81.257, distance_aerienne: 642, avion_empreinte_carbone_kgco2e: 80.25 },
    { transporteur: 'International', origine: 'Paris Est', origine_uic: '87113001', destination: 'Freiburg Breisgau HBF', destination_uic: '80143503', distance_entre_les_gares: 530, train_empreinte_carbone_kgco2e: 4.823, distance_routiere: 596, autocar_longue_distance_empreinte_carbone_kgco2e: 22.648, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 56.024, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 53.044, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TER', origine: 'Rennes', origine_uic: '87471003', destination: 'Brest', destination_uic: '87474007', distance_entre_les_gares: 249, train_empreinte_carbone_kgco2e: 5.9262, distance_routiere: 244, autocar_longue_distance_empreinte_carbone_kgco2e: 9.272, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 22.936, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 21.716, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TER', origine: 'Paris Saint-Lazare', origine_uic: '87384008', destination: 'Caen', destination_uic: '87444000', distance_entre_les_gares: 239, train_empreinte_carbone_kgco2e: 5.6882, distance_routiere: 249, autocar_longue_distance_empreinte_carbone_kgco2e: 9.462, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 23.406, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 22.161, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null },
    { transporteur: 'TER', origine: 'Paris Saint-Lazare', origine_uic: '87384008', destination: 'Trouville-Deauville', destination_uic: '87444372', distance_entre_les_gares: 219, train_empreinte_carbone_kgco2e: 5.2122, distance_routiere: 213, autocar_longue_distance_empreinte_carbone_kgco2e: 8.094, voiture_electrique_2_2_pers_empreinte_carbone_kgco2e: 20.022, voiture_thermique_2_2_pers_empreinte_carbone_kgco2e: 18.957, distance_aerienne: null, avion_empreinte_carbone_kgco2e: null }
  ];

  const TRAIN_TYPES = {
    TGV: { label: 'TGV', color: '#c2185b', icon: 'fa-bolt' },
    TER: { label: 'TER', color: '#0284c7', icon: 'fa-train' },
    IC: { label: 'Intercités', color: '#059669', icon: 'fa-train-tram' },
    INT: { label: 'International', color: '#7c3aed', icon: 'fa-globe-europe' },
    FRET: { label: 'Fret', color: '#d97706', icon: 'fa-box-open' }
  };

  const DEMO_TRAINS = [
    { id: 'TGV-2314', name: 'TGV INOUI 2314', type: 'TGV', operator: 'SNCF Voyageurs', locoModel: 'TGV Duplex', wikiQuery: 'TGV Duplex', speedKmh: 295, delayMin: 0, route: [STATIONS['87212027'], STATIONS['87171009'], STATIONS['87113001']], progress: 0.44 },
    { id: 'TGV-5042', name: 'TGV INOUI 5042', type: 'TGV', operator: 'SNCF Voyageurs', locoModel: 'TGV Duplex', wikiQuery: 'TGV Duplex', speedKmh: 305, delayMin: 0, route: [STATIONS['87113001'], STATIONS['87140004']], progress: 0.35 },
    { id: 'TGV-5128', name: 'TGV INOUI 5128', type: 'TGV', operator: 'SNCF Voyageurs', locoModel: 'TGV Réseau', wikiQuery: 'TGV Réseau', speedKmh: 298, delayMin: 2, route: [STATIONS['87113001'], STATIONS['87192034']], progress: 0.55 },
    { id: 'TER-839102', name: 'TER Grand Est 839102', type: 'TER', operator: 'SNCF TER Fluo', locoModel: 'AGC B 82500', wikiQuery: 'B 82500', speedKmh: 135, delayMin: 3, route: [STATIONS['87171007'], STATIONS['87171009'], STATIONS['87140004']], progress: 0.25 },
    { id: 'TGV-6107', name: 'TGV INOUI 6107', type: 'TGV', operator: 'SNCF Voyageurs', locoModel: 'TGV Duplex', wikiQuery: 'TGV Duplex', speedKmh: 300, delayMin: 0, route: [STATIONS['87722003'], STATIONS['87751008']], progress: 0.38 },
    { id: 'TGV-6615', name: 'TGV INOUI 6615', type: 'TGV', operator: 'SNCF Voyageurs', locoModel: 'TGV Duplex', wikiQuery: 'TGV Duplex', speedKmh: 310, delayMin: 0, route: [STATIONS['87113001'], STATIONS['87751008']], progress: 0.48 },
    { id: 'IC-8405', name: 'Intercités Sud-Ouest', type: 'IC', operator: 'SNCF Intercités', locoModel: 'Coradia Liner', wikiQuery: 'Coradia Liner', speedKmh: 160, delayMin: 4, route: [STATIONS['87113001'], STATIONS['87581009'], STATIONS['87611004']], progress: 0.52 },
    { id: 'TGV-7012', name: 'TGV INOUI 7012', type: 'TGV', operator: 'SNCF Voyageurs', locoModel: 'TGV Réseau', wikiQuery: 'TGV Réseau', speedKmh: 290, delayMin: 0, route: [STATIONS['87286005'], STATIONS['87113001']], progress: 0.45 },
    { id: 'TER-85710', name: 'TER Ouest Atlantique', type: 'TER', operator: 'SNCF TER', locoModel: 'Régiolis', wikiQuery: 'Régiolis', speedKmh: 140, delayMin: 0, route: [STATIONS['87481002'], STATIONS['87471003']], progress: 0.30 },
    { id: 'TER-21402', name: 'TER Bretagne 21402', type: 'TER', operator: 'SNCF TER', locoModel: 'Régiolis', wikiQuery: 'Régiolis', speedKmh: 150, delayMin: 0, route: [STATIONS['87471003'], [48.3904, -4.4861, 'Brest']], progress: 0.62 },
    { id: 'FRET-42081', name: 'Fret SNCF 42081', type: 'FRET', operator: 'Hexafret', locoModel: 'BB 75000', wikiQuery: 'BB 75000', speedKmh: 95, delayMin: 7, route: [STATIONS['87192034'], STATIONS['87171009'], STATIONS['87171007']], progress: 0.60 },
    { id: 'FRET-59104', name: 'Fret Nord-Est 59104', type: 'FRET', operator: 'Fret SNCF', locoModel: 'BB 75000', wikiQuery: 'BB 75000', speedKmh: 88, delayMin: 12, route: [STATIONS['87286005'], STATIONS['87171007']], progress: 0.22 }
  ];

  const state = {
    userPos: [49.185, 4.555],
    trainRadiusKm: 999,
    stationRadiusKm: 999,
    activeTypeFilter: 'ALL',
    searchQuery: '',
    stationQuery: '',
    showVoyageurs: true,
    showFret: true,
    railVisible: true,
    pnVisible: false,
    psVisible: false,
    basemap: 'street',
    theme: localStorage.getItem('railspotter_theme') || 'dark',
    odsDataset: localStorage.getItem('railspotter_ods_dataset') || '',
    odsKey: localStorage.getItem('railspotter_ods_key') || '',
    liveUrl: localStorage.getItem('railspotter_live_url') || '',
    stations: FALLBACK_STATIONS.slice(),
    spots: JSON.parse(localStorage.getItem('railspotter_spots') || '[]'),
    pickSpotMode: false,
    pendingSpotLatLng: null,
    boardStation: null,
    wikiCache: {},
    prevDistances: {},
    gpsAccuracyM: null,
    selectedTrainId: null,
    trains: DEMO_TRAINS.map(t => ({ ...t, lat: t.route[0][0], lng: t.route[0][1], nextStop: t.route[1][2] }))
  };

  const haversineKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371, r = x => x * Math.PI / 180;
    const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  function formatPassageLabel(passage, dist) {
    const isNearby = Number.isFinite(dist) && dist <= 40;
    const isApproaching = passage.trend === 'approaching' || dist <= 3;
    const hasCorridor =
      passage.corridorDistKm == null ? isNearby : passage.corridorDistKm <= 20;

    if (passage.willPass === false) {
      return `Déjà passé (${dist.toFixed(1)} km)`;
    }
    if (!hasCorridor) {
      return 'Hors axe de spot';
    }
    if (!isApproaching && dist > 3) {
      return passage.trend === 'leaving'
        ? `S'éloigne (${dist.toFixed(1)} km)`
        : `Trajet non confirmé (${dist.toFixed(1)} km)`;
    }
    const arrow = passage.trend === 'approaching' ? '↗' : '•';
    const trackDistTxt = Number.isFinite(passage.trackDistKm)
      ? ` · ${passage.trackDistKm.toFixed(1)} km voie`
      : '';
    return passage.etaMin === 0
      ? `Imminent${trackDistTxt}`
      : `~${passage.etaMin} min · ${passage.etaClock} ${arrow}${trackDistTxt}`;
  }

  function getCarbonDataset() {
    try {
      const imported = JSON.parse(localStorage.getItem('railspotter_carbon_json') || 'null');
      if (Array.isArray(imported?.results) && imported.results.length) return imported.results;
      if (Array.isArray(imported) && imported.length) return imported;
    } catch {}
    return CARBON_ROUTES;
  }

  function updateCarbonStatusLabel() {
    const el = document.getElementById('carbonStatusLabel');
    if (!el) return;
    const ds = getCarbonDataset();
    const isCustom = Boolean(localStorage.getItem('railspotter_carbon_json'));
    el.textContent = isCustom ? `${ds.length} lignes (JSON local)` : '20 lignes embarquées';
  }

  function setFeedModeBadge(isLive) {
    const badge = document.getElementById('feedModeBadge');
    if (!badge) return;
    badge.textContent = isLive ? 'LIVE' : 'SIM';
    badge.className = isLive
      ? 'px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
      : 'px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-500/20 text-slate-300 border border-slate-500/40';
  }

  function findCarbonMatch(originLabel, destLabel) {
    const norm = s => (s || '').toLowerCase()
      .replace(/\b(gare de|saint-|ville)\b/g, ' ')
      .replace('-ville', '')
      .replace(/[^a-z0-9]/g, '');
    const o = norm(originLabel), d = norm(destLabel);
    const rows = getCarbonDataset();

    const exact = rows.find(r => {
      const ro = norm(r.origine), rd = norm(r.destination);
      return ((ro.includes(o) || o.includes(ro)) && (rd.includes(d) || d.includes(rd)))
          || ((ro.includes(d) || d.includes(ro)) && (rd.includes(o) || d.includes(rd)));
    });
    if (exact) return { ...exact, estimated: false };

    const partial = rows.find(r => {
      const ro = norm(r.origine), rd = norm(r.destination);
      return (o && (ro.includes(o) || rd.includes(o))) || (d && (ro.includes(d) || rd.includes(d)));
    });
    return partial ? { ...partial, estimated: true } : null;
  }

  const map = L.map('map', { center: [46.8, 2.5], zoom: 6, zoomControl: false });
  L.control.zoom({ position: 'topright' }).addTo(map);
  map.createPane('railPane');
  map.getPane('railPane').style.zIndex = 350;
  map.createPane('vmaxPane');
  map.getPane('vmaxPane').style.zIndex = 360;
  map.createPane('pnPane');
  map.getPane('pnPane').style.zIndex = 410;
  map.createPane('psPane');
  map.getPane('psPane').style.zIndex = 420;

  const basemaps = {
    street: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }),
    gray: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }),
    satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
  };
  let currentBase = basemaps.street.addTo(map);
  const openRailway = L.tileLayer('https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png', { pane: 'railPane', maxZoom: 19, opacity: 0.85 }).addTo(map);

  const vmaxCanvasRenderer = L.canvas({ pane: 'vmaxPane', padding: 0.25 });
  const vmaxLayer = L.layerGroup().addTo(map);
  let lastVmaxItems = [];
  let vmaxRequestSeq = 0;

  const trainLayer = L.layerGroup().addTo(map);
  const trainFocusLayer = L.layerGroup().addTo(map);
  const stationLayer = L.layerGroup().addTo(map);
  const spotLayer = L.layerGroup().addTo(map);

  const pnLayer = L.layerGroup().addTo(map);
  let pnRequestSeq = 0;

  const psLayer = L.layerGroup().addTo(map);
  let psRequestSeq = 0;

  let mapMoveTimer = null;
  let trainRadiusCircle = null;
  let userPosMarker = null;

  function syncLayerStacking() {
    const pnPane = map.getPane('pnPane');
    const psPane = map.getPane('psPane');
    if (pnPane) pnPane.style.pointerEvents = state.pnVisible ? 'auto' : 'none';
    if (psPane) psPane.style.pointerEvents = state.psVisible ? 'auto' : 'none';
  }

  function closeLayerTooltips(layerGroup) {
    layerGroup.eachLayer((l) => {
      if (typeof l.closeTooltip === 'function') l.closeTooltip();
    });
  }

  function updateUserPosMarker() {
    const [lat, lng] = state.userPos;
    if (!userPosMarker) {
      userPosMarker = L.circleMarker([lat, lng], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#38bdf8',
        fillOpacity: 0.95
      }).addTo(map).bindTooltip('Ma position');
    } else {
      userPosMarker.setLatLng([lat, lng]);
    }
  }

  function computeTrainPassage(t) {
    const etaApi = window.RailSpotterEta;
    const pos = { lat: state.userPos[0], lng: state.userPos[1] };
    const segFrom = t.segmentFrom || (Array.isArray(t.route) && t.route[0] ? { lat: t.route[0][0], lng: t.route[0][1] } : null);
    const segTo = t.segmentTo || (Array.isArray(t.route) && t.route[t.route.length - 1] ? { lat: t.route[t.route.length - 1][0], lng: t.route[t.route.length - 1][1] } : null);
    if (etaApi?.computePassageEta) {
      return etaApi.computePassageEta(
        { ...t, segmentFrom: segFrom, segmentTo: segTo },
        pos,
        state.prevDistances
      );
    }
    const directDistKm = haversineKm(pos.lat, pos.lng, t.lat, t.lng);
    const speed = Math.max(Number(t.speedKmh) || 120, 30);
    const etaMin = Math.max(0, Math.round((directDistKm / speed) * 60));
    const etaClock = new Date(Date.now() + etaMin * 60000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return { directDistKm: Number(directDistKm.toFixed(1)), trackDistKm: Number(directDistKm.toFixed(1)), etaMin, etaClock, trend: 'stable' };
  }

  function applyMapFilter() {
    const el = currentBase.getContainer && currentBase.getContainer();
    if (!el) return;
    const theme = document.body.getAttribute('data-theme');
    el.classList.toggle('night-map-tiles', theme === 'dark' && state.basemap !== 'satellite');
    if (state.railVisible) openRailway.bringToFront();
  }

  function updateTrainCircle() {
    if (trainRadiusCircle) { map.removeLayer(trainRadiusCircle); trainRadiusCircle = null; }
    if (state.trainRadiusKm < 900) {
      trainRadiusCircle = L.circle(state.userPos, { radius: state.trainRadiusKm * 1000, color: '#38bdf8', weight: 1.5, fillOpacity: 0.06, dashArray: '5 5' }).addTo(map);
    }
  }

  function openStationBoard(station) {
    state.boardStation = station;
    document.getElementById('boardStationTitle').textContent = station.libelle;
    document.getElementById('stationBoardModal').classList.remove('hidden');
    renderStationBoard();
  }

  function renderStationBoard() {
    const station = state.boardStation;
    if (!station) return;
    const typeFilter = document.getElementById('boardTypeFilter').value;

    if (window.RailSpotterAlerts?.renderFor) {
      window.RailSpotterAlerts.renderFor({ uic: station.code_uic }, 'rs-station-alerts-banner');
    }

    const rows = state.trains
      .filter(t => typeFilter === 'ALL' || t.type === typeFilter)
      .filter(t => t.route.some(st => st[2] === station.libelle) || t.nextStop === station.libelle)
      .map(t => {
        const origin = t.originLabel || t.route[0][2];
        const dest = t.destLabel || t.route[t.route.length - 1][2];
        const isArr = dest === station.libelle;
        const isDep = origin === station.libelle;
        const sens = isArr ? '←' : (isDep ? '→' : '⇄');
        const now = new Date();
        const arrTime = new Date(now.getTime() + Math.round(t.progress * 40) * 60000);
        const depTime = new Date(arrTime.getTime() + 6 * 60000);
        const fmt = d => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        const active = t.progress > 0.15 && t.progress < 0.85;
        return {
          id: t.id,
          vno: t.name.split(' ').pop(),
          type: t.locoModel,
          dest,
          underway: `${fmt(new Date(arrTime.getTime() - 35 * 60000))}-${fmt(depTime)}`,
          sens,
          arr: isDep ? '' : fmt(arrTime),
          dep: isArr ? '' : fmt(depTime),
          active
        };
      });

    document.getElementById('boardCountLabel').textContent = `${rows.length} train(s)`;
    document.getElementById('boardTableBody').innerHTML = rows.length
      ? rows.map(r => `
        <tr class="hover:bg-sky-500/10 cursor-pointer" onclick="document.getElementById('stationBoardModal').classList.add('hidden'); window.__rsSelect('${r.id}');">
          <td class="px-3 py-2 font-bold font-mono">${r.vno}</td>
          <td class="px-3 py-2">${r.type}</td>
          <td class="px-3 py-2 font-medium">${r.dest}</td>
          <td class="px-3 py-2 font-mono ${r.active ? 'bg-emerald-500/25 text-emerald-300' : ''}">${r.underway}</td>
          <td class="px-2 py-2 text-center font-bold bg-rose-500/20 text-rose-300">${r.sens}</td>
          <td class="px-3 py-2 text-right font-mono">${r.arr}</td>
          <td class="px-3 py-2 text-right font-mono">${r.dep}</td>
        </tr>
      `).join('')
      : `<tr><td colspan="7" class="px-4 py-6 text-center theme-muted">Aucun train simulé pour cette gare.</td></tr>`;
  }

  window.__rsOpenBoard = (uic) => {
    const st = state.stations.find(x => x.code_uic === uic);
    if (st) openStationBoard(st);
  };

  function renderStations() {
    const isAll = state.stationRadiusKm >= 900;
    const q = state.stationQuery.trim().toLowerCase();
    const items = state.stations
      .map(s => ({ ...s, dist: haversineKm(state.userPos[0], state.userPos[1], s.lat, s.lon) }))
      .filter(s => (state.showVoyageurs && s.voyageurs) || (state.showFret && s.fret))
      .filter(s => isAll || s.dist <= state.stationRadiusKm)
      .filter(s => !q || s.libelle.toLowerCase().includes(q) || s.commune.toLowerCase().includes(q) || s.code_uic.includes(q))
      .sort((a, b) => a.dist - b.dist);

    document.getElementById('stationCountLabel').textContent = `${items.length} gare(s)`;
    document.getElementById('stationList').innerHTML = items.slice(0, 120).map(s => `
      <button type="button" onclick="window.__rsOpenBoard('${s.code_uic}')" class="w-full text-left p-2 rounded-xl border theme-card text-xs flex justify-between items-center hover:border-sky-500/50 transition">
        <div class="truncate"><strong>${s.libelle}</strong><div class="text-[10px] theme-muted">${s.commune} · UIC ${s.code_uic}</div></div>
        <span class="font-mono text-emerald-400 shrink-0 ml-2">${s.dist.toFixed(0)} km</span>
      </button>
    `).join('');

    stationLayer.clearLayers();
    items.slice(0, 300).forEach(s => {
      const m = L.circleMarker([s.lat, s.lon], { radius: 5, color: s.voyageurs ? '#10b981' : '#f59e0b', fillOpacity: 0.85, weight: 1.5 })
        .addTo(stationLayer)
        .bindPopup(`<strong>${s.libelle}</strong><br>${s.commune} · ${s.dist.toFixed(1)} km<br><button type="button" onclick="window.__rsOpenBoard('${s.code_uic}')" class="mt-1.5 px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold">Voir tableau horaire</button>`);
      m.on('click', (ev) => { L.DomEvent.stopPropagation(ev); m.openPopup(); });
    });
  }

  function renderTrains() {
    const isAll = state.trainRadiusKm >= 900;
    const q = state.searchQuery.trim().toLowerCase();
    const items = state.trains
      .map(t => ({ ...t, dist: haversineKm(state.userPos[0], state.userPos[1], t.lat, t.lng) }))
      .filter(t => state.activeTypeFilter === 'ALL' || t.type === state.activeTypeFilter)
      .filter(t => isAll || t.dist <= state.trainRadiusKm)
      .filter(t => !q || t.name.toLowerCase().includes(q) || t.nextStop.toLowerCase().includes(q) || t.locoModel.toLowerCase().includes(q))
      .sort((a, b) => a.dist - b.dist);

    document.getElementById('trainCountLabel').textContent = `${items.length} train(s)`;
    document.getElementById('fabCount').textContent = `${items.length} trains`;
    document.getElementById('trainList').innerHTML = items.length ? items.map(t => {
      const cfg = TRAIN_TYPES[t.type] || TRAIN_TYPES.IC;
      const p = computeTrainPassage(t);
      const etaTxt = formatPassageLabel(p, t.dist);
      const isSelected = state.selectedTrainId === t.id;
      const cardCls = isSelected
        ? 'border-sky-400 bg-sky-500/15 ring-1 ring-sky-400/70'
        : 'theme-card hover:border-sky-500/50';
      return `<button type="button" onclick="window.__rsSelect('${t.id}')" class="w-full text-left p-2.5 rounded-xl border ${cardCls} text-xs space-y-1 transition">
        <div class="flex justify-between items-center">
          <span><i class="fa-solid ${cfg.icon} mr-2" style="color:${cfg.color}"></i><strong>${t.name}</strong></span>
          <span class="font-mono text-sky-400">${t.dist.toFixed(1)} km</span>
        </div>
        <div class="flex justify-between items-center text-[10px] theme-muted">
          <span class="truncate">${t.nextStop || 'En ligne'}</span>
          <span class="font-mono text-amber-300 shrink-0 ml-2">${etaTxt}</span>
        </div>
      </button>`;
    }).join('') : '<div class="text-xs theme-muted p-3 text-center">Aucun train visible pour ce filtre.</div>';

    trainLayer.clearLayers();
    trainFocusLayer.clearLayers();
    items.forEach(t => {
      const cfg = TRAIN_TYPES[t.type] || TRAIN_TYPES.IC;
      const isSelected = state.selectedTrainId === t.id;
      if (isSelected) {
        L.marker([t.lat, t.lng], {
          interactive: false,
          icon: L.divIcon({
            className: '',
            html: '<div class="train-focus-ring"></div>',
            iconSize: [64, 64],
            iconAnchor: [32, 32]
          })
        }).addTo(trainFocusLayer);
        L.circle([t.lat, t.lng], {
          radius: 3500,
          color: '#38bdf8',
          weight: 2,
          dashArray: '6 5',
          fillColor: '#38bdf8',
          fillOpacity: 0.12,
          interactive: false
        }).addTo(trainFocusLayer);
      }
      const size = isSelected ? 40 : 32;
      const badgeCls = isSelected ? 'train-badge train-badge-selected' : 'train-badge';
      const marker = L.marker([t.lat, t.lng], {
        zIndexOffset: isSelected ? 1000 : 0,
        icon: L.divIcon({
          className: '',
          html: `<div class="${badgeCls}" style="background:${cfg.color}"><i class="fa-solid ${cfg.icon}"></i></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2]
        })
      }).addTo(trainLayer);
      marker.on('click', (ev) => { L.DomEvent.stopPropagation(ev); window.__rsSelect(t.id); });
    });
  }

  async function refreshVmaxLayer(forceRefresh = false) {
    const seq = ++vmaxRequestSeq;
    vmaxLayer.clearLayers();
    const showVmax = state.railVisible && map.getZoom() >= 9;
    document.getElementById('vmaxLegend')?.classList.toggle('hidden', !showVmax);
    if (!showVmax || !window.RailSpotterVmax?.loadVmaxInBounds) return;

    const b = map.getBounds().pad(0.08);
    try {
      const items = await window.RailSpotterVmax.loadVmaxInBounds({
        bounds: { south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() },
        apikey: state.odsKey || '',
        forceRefresh
      });
      if (seq !== vmaxRequestSeq || !state.railVisible || map.getZoom() < 9) return;
      lastVmaxItems = items;

      items.forEach((seg) => {
        if (!seg.geometry) return;
        const st = window.RailSpotterVmax.getVmaxStyle(seg.vmaxKmh);
        const baseStyle = {
          color: st.color,
          weight: st.weight,
          opacity: st.opacity,
          dashArray: st.dashArray
        };
        const layer = L.geoJSON(seg.geometry, {
          pane: 'vmaxPane',
          renderer: vmaxCanvasRenderer,
          style: baseStyle
        });
        layer.on('mouseover', () => layer.setStyle({ weight: st.weight + 2, opacity: 1 }));
        layer.on('mouseout', () => layer.setStyle(baseStyle));
        const txt = [
          seg.vmaxKmh != null ? `Vmax : ${seg.vmaxKmh} km/h` : 'Vmax : n/c',
          seg.codeLigne ? `Ligne ${seg.codeLigne}` : '',
          (seg.pkDebut || seg.pkFin) ? `PK ${seg.pkDebut} → ${seg.pkFin}` : ''
        ].filter(Boolean).join(' · ');
        layer.bindTooltip(txt, { sticky: true, direction: 'top' });
        layer.addTo(vmaxLayer);
      });
    } catch (err) {
      console.warn('Vmax indisponible:', err);
    }
  }

  function saveSpots() { localStorage.setItem('railspotter_spots', JSON.stringify(state.spots)); }

  function renderSpots() {
    spotLayer.clearLayers();
    const el = document.getElementById('spotsList');
    if (!state.spots.length) { el.innerHTML = '<div class="text-xs theme-muted p-3 text-center">Aucun spot enregistré.</div>'; return; }
    el.innerHTML = state.spots.map(s => `
      <div class="p-2.5 rounded-xl border theme-card text-xs flex justify-between items-start gap-2">
        <button type="button" onclick="window.__rsGo(${s.lat},${s.lng})" class="text-left flex-1 min-w-0">
          <strong>${s.name}</strong>
          <div class="text-[10px] theme-muted truncate">${s.note || 'Sans note'}</div>
        </button>
        <button type="button" data-del="${s.id}" class="text-rose-400 px-1.5"><i class="fa-solid fa-trash"></i></button>
      </div>
    `).join('');
    el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      state.spots = state.spots.filter(x => x.id !== b.dataset.del);
      saveSpots(); renderSpots();
    }));
    state.spots.forEach(s => L.circleMarker([s.lat, s.lng], { radius: 6, color: '#f59e0b', fillOpacity: 0.9 }).addTo(spotLayer).bindPopup(s.name));
  }

  async function loadOdsStations(forceRefresh = false) {
    if (!state.odsDataset) {
      document.getElementById('stationSourceLabel').textContent = 'repli local';
      renderStations();
      return;
    }
    const cacheKey = `railspotter_ods_${state.odsDataset}`;
    if (!forceRefresh) {
      try {
        const raw = localStorage.getItem(cacheKey);
        if (raw) {
          const p = JSON.parse(raw);
          if (Date.now() - p.t < 86400000 && p.data?.length) {
            state.stations = p.data;
            document.getElementById('stationSourceLabel').textContent = 'cache 24h';
            renderStations();
            return;
          }
        }
      } catch {}
    }
    try {
      const qs = new URLSearchParams({ limit: '100', offset: '0' });
      if (state.odsKey) qs.set('apikey', state.odsKey);
      const res = await fetch(`https://data.sncf.com/api/explore/v2.1/catalog/datasets/${encodeURIComponent(state.odsDataset)}/records?${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const list = (json.results || []).map(r => ({
        code_uic: String(r.code_uic ?? ''),
        libelle: String(r.libelle ?? '').trim(),
        commune: String(r.commune ?? '').trim(),
        voyageurs: r.voyageurs === 'O',
        fret: r.fret === 'O',
        lat: r.geo_point_2d?.lat ?? r.y_wgs84,
        lon: r.geo_point_2d?.lon ?? r.x_wgs84
      })).filter(s => typeof s.lat === 'number' && typeof s.lon === 'number');
      if (list.length) {
        state.stations = list;
        localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), data: list }));
        document.getElementById('stationSourceLabel').textContent = 'ODS v2.1';
      }
    } catch {
      document.getElementById('stationSourceLabel').textContent = 'repli local';
    }
    renderStations();
  }

  function defaultWikiFallback(type) {
    if (type === 'TGV') return 'TGV';
    if (type === 'TER') return 'SNCF';
    if (type === 'IC') return 'Train Corail';
    if (type === 'INT') return 'Transport ferroviaire en France';
    if (type === 'FRET') return 'Fret SNCF';
    return 'Transport ferroviaire en France';
  }

  async function fetchWikiSummaryOnce(query) {
    if (!query) return null;
    if (state.wikiCache[query]) return state.wikiCache[query];
    try {
      const res = await fetch(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
      if (!res.ok) return null;
      const d = await res.json();
      const info = { extract: d.extract || '', thumb: d.thumbnail?.source || d.originalimage?.source || '' };
      state.wikiCache[query] = info;
      return info;
    } catch {
      return null;
    }
  }

  async function fetchWiki(query, fallbackQuery, type) {
    const primary = await fetchWikiSummaryOnce(query);
    if (primary && (primary.thumb || primary.extract)) {
      if (primary.thumb) return primary;
    }
    const fb = await fetchWikiSummaryOnce(fallbackQuery || defaultWikiFallback(type));
    if (fb && (fb.thumb || fb.extract)) {
      return {
        extract: primary?.extract || fb.extract || 'Fiche indisponible.',
        thumb: fb.thumb || primary?.thumb || ''
      };
    }
    return { extract: primary?.extract || 'Résumé Wikipédia indisponible hors ligne.', thumb: '' };
  }

  function setSidebar(open) {
    document.getElementById('sidebar').classList.toggle('-translate-x-full', !open);
    document.getElementById('sidebarBtnLabel').textContent = open ? 'Carte' : 'Radar';
    setTimeout(() => map.invalidateSize(), 220);
  }

  window.__rsGo = (lat, lng) => { setSidebar(false); map.setView([lat, lng], 12); };

  window.__rsSelect = async (id) => {
    const t = state.trains.find(x => x.id === id);
    if (!t) return;
    state.selectedTrainId = id;
    renderTrains();
    setSidebar(false);
    const cfg = TRAIN_TYPES[t.type] || TRAIN_TYPES.IC;
    const passage = computeTrainPassage(t);
    const dist = Number.isFinite(passage?.directDistKm)
      ? passage.directDistKm
      : haversineKm(state.userPos[0], state.userPos[1], t.lat, t.lng);

    const orig = String(t.originLabel || t.route?.[0]?.[2] || '').trim();
    const dest = String(t.destLabel || t.route?.[t.route.length - 1]?.[2] || '').trim();
    const routeEl = document.getElementById('detailRoute');
    const partialBadge = document.getElementById('detailRoutePartialBadge');
    let isPartial = Boolean(t.isPartialRoute);
    if (orig && dest && orig !== dest) {
      routeEl.textContent = `${orig} → ${dest}`;
    } else if (dest) {
      routeEl.textContent = `Terminus : ${dest}`;
      isPartial = true;
    } else if (orig) {
      routeEl.textContent = `Départ : ${orig}`;
      isPartial = true;
    } else {
      routeEl.textContent = 'Trajet non communiqué';
      isPartial = true;
    }
    partialBadge?.classList.toggle('hidden', !isPartial);

    document.getElementById('trainDetailCard').classList.remove('hidden');
    document.getElementById('detailTypeBadge').textContent = cfg.label;
    document.getElementById('detailTypeBadge').style.backgroundColor = cfg.color;
    document.getElementById('detailTitle').textContent = t.name;
    document.getElementById('detailLocoModel').textContent = t.locoModel;
    document.getElementById('detailOperator').textContent = t.operator;
    document.getElementById('detailSpeed').textContent = `${t.speedKmh} km/h`;
    document.getElementById('detailDistance').textContent = `${dist.toFixed(1)} km`;
    const delayEl = document.getElementById('detailDelay');
    delayEl.textContent = t.delayMin > 0 ? `+${t.delayMin} min` : "À l'heure";
    delayEl.className = `font-bold ${t.delayMin > 0 ? 'text-amber-400' : 'text-emerald-400'}`;

    const commercialNumber = String(t.name || '').match(/\d+$/)?.[0] || null;
    if (window.RailSpotterAlerts?.renderFor) {
      window.RailSpotterAlerts.renderFor({ commercialNumber }, 'rs-alerts-banner');
    }

    const vmaxMatch = window.RailSpotterVmax?.findNearestVmax(lastVmaxItems, t.lat, t.lng, t.codeLigne);
    const lineCode = vmaxMatch?.codeLigne || t.codeLigne || '';
    const lineEl = document.getElementById('detailLineCode');
    if (lineEl) lineEl.textContent = lineCode ? `L.${lineCode}` : 'N/C';

    const vmaxEl = document.getElementById('detailLineVmax');
    if (vmaxEl) {
      const st = window.RailSpotterVmax?.getVmaxStyle(vmaxMatch?.vmaxKmh);
      vmaxEl.style.color = st?.color || '#94a3b8';
      vmaxEl.textContent = vmaxMatch?.vmaxKmh != null
        ? `${vmaxMatch.vmaxKmh} km/h${vmaxMatch.codeLigne ? ` (L.${vmaxMatch.codeLigne})` : ''}`
        : 'N/C (zoom ≥ 9)';
    }

    const trackEl = document.getElementById('detailTrack');
    if (trackEl) {
      if (t.track) {
        const tag = t.trackConfirmed ? 'confirmée' : 'indicative';
        trackEl.textContent = `Voie ${t.track} (${tag})`;
        trackEl.className = `font-mono ${t.trackConfirmed ? 'text-emerald-400' : 'text-amber-300'}`;
      } else {
        trackEl.textContent = 'N/C (flux)';
        trackEl.className = 'font-mono theme-muted';
      }
    }

    document.getElementById('detailNextStop').textContent = t.nextStop;

    const etaClock = (Number.isFinite(t.etaNextStopSec) && t.etaNextStopSec >= 0 && t.etaNextStopSec < 7200)
      ? new Date(Date.now() + t.etaNextStopSec * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : (passage?.etaClock || '--:--');
    document.getElementById('detailEta').textContent = etaClock;

    const passageEl = document.getElementById('detailPassageEta');
    if (passageEl) {
      passageEl.textContent = formatPassageLabel(passage, dist);
    }

    document.getElementById('detailCoords').textContent = `${t.lat.toFixed(4)}, ${t.lng.toFixed(4)}`;
    document.getElementById('openGmapsBtn').href = `https://www.google.com/maps/search/?api=1&query=${t.lat},${t.lng}`;

    const carbonBox = document.getElementById('detailCarbonBox');
    const carbonGrid = document.getElementById('carbonModesGrid');
    const match = findCarbonMatch(orig, dest);
    if (match) {
      carbonBox.classList.remove('hidden');
      document.getElementById('carbonDistRail').textContent =
        `${match.distance_entre_les_gares} km${match.estimated ? ' · liaison proche' : ''}`;
      const modes = [
        ['Train', match.train_empreinte_carbone_kgco2e, 'text-emerald-400'],
        ['Car', match.autocar_longue_distance_empreinte_carbone_kgco2e, 'text-sky-300'],
        ['Élec (2,2p)', match.voiture_electrique_2_2_pers_empreinte_carbone_kgco2e, 'text-amber-300'],
        ['Thermique', match.voiture_thermique_2_2_pers_empreinte_carbone_kgco2e, 'text-rose-300']
      ];
      if (match.avion_empreinte_carbone_kgco2e != null) {
        modes.push(['Avion', match.avion_empreinte_carbone_kgco2e, 'text-purple-300']);
      }
      carbonGrid.innerHTML = modes.map(([label, val, cls]) => `
        <div class="p-1.5 rounded border theme-panel flex justify-between">
          <span>${label}</span><strong class="${cls}">${Number(val).toFixed(2)} kg</strong>
        </div>
      `).join('');
    } else {
      carbonBox.classList.add('hidden');
    }

    const img = document.getElementById('detailLocoImg');
    const ph = document.getElementById('detailLocoPlaceholder');
    img.classList.add('hidden'); ph.classList.remove('hidden');
    document.getElementById('detailLocoStatus').textContent = 'Chargement photo Wikipédia...';
    document.getElementById('detailWikiExtract').textContent = 'Chargement du résumé technique...';

    map.setView([t.lat, t.lng], 9);

    const info = await fetchWiki(t.wikiQuery || t.locoModel, t.wikiFallbackQuery, t.type);
    if (state.selectedTrainId !== id) return;
    document.getElementById('detailWikiExtract').textContent = info.extract;
    if (info.thumb) {
      img.src = info.thumb;
      img.onload = () => { img.classList.remove('hidden'); ph.classList.add('hidden'); };
    } else {
      document.getElementById('detailLocoStatus').textContent = 'Aucune illustration Wikipédia';
    }
  };

  function switchTab(name) {
    ['Radar', 'Stations', 'Spots'].forEach(k => {
      document.getElementById(`panel${k}`).classList.toggle('hidden', k !== name);
      const btn = document.getElementById(`tab${k}Btn`);
      btn.className = k === name
        ? 'py-2.5 border-b-2 border-sky-500 text-sky-400 flex items-center justify-center gap-1'
        : 'py-2.5 border-b-2 border-transparent theme-muted flex items-center justify-center gap-1';
    });
  }

  document.getElementById('tabRadarBtn').addEventListener('click', () => switchTab('Radar'));
  document.getElementById('tabStationsBtn').addEventListener('click', () => switchTab('Stations'));
  document.getElementById('tabSpotsBtn').addEventListener('click', () => switchTab('Spots'));

  document.getElementById('toggleSidebarBtn').addEventListener('click', () => setSidebar(document.getElementById('sidebar').classList.contains('-translate-x-full')));
  document.getElementById('fabRadarBtn').addEventListener('click', () => setSidebar(true));
  document.getElementById('mobileMapBtn').addEventListener('click', () => setSidebar(false));

  document.getElementById('radiusSelect').addEventListener('change', (e) => {
    state.trainRadiusKm = Number(e.target.value);
    updateTrainCircle();
    renderTrains();
    if (state.trainRadiusKm >= 900) map.setView([46.8, 2.5], 6);
  });
  document.getElementById('stationRadiusSelect').addEventListener('change', (e) => {
    state.stationRadiusKm = Number(e.target.value);
    renderStations();
  });

  document.getElementById('searchInput').addEventListener('input', (e) => { state.searchQuery = e.target.value; renderTrains(); });
  document.getElementById('stationSearchInput').addEventListener('input', (e) => { state.stationQuery = e.target.value; renderStations(); });
  document.getElementById('filterVoyageurs').addEventListener('change', (e) => { state.showVoyageurs = e.target.checked; renderStations(); });
  document.getElementById('filterFret').addEventListener('change', (e) => { state.showFret = e.target.checked; renderStations(); });
  document.getElementById('refreshStationsBtn').addEventListener('click', () => loadOdsStations(true));

  document.querySelectorAll('.filter-chip').forEach(btn => btn.addEventListener('click', () => {
    state.activeTypeFilter = btn.dataset.type;
    document.querySelectorAll('.filter-chip').forEach(b => b.className = 'filter-chip px-2.5 py-1 rounded-full text-[11px] font-semibold border theme-card');
    btn.className = 'filter-chip px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-sky-500 text-white border-sky-500';
    renderTrains();
  }));

  document.getElementById('locateBtn').addEventListener('click', () => {
    const etaApi = window.RailSpotterEta;
    const applyPos = (pos) => {
      state.userPos = [pos.lat, pos.lng];
      state.gpsAccuracyM = pos.accuracyM ?? null;
      updateUserPosMarker();
      updateTrainCircle();
      renderTrains();
      renderStations();
      map.setView(state.userPos, 9);
    };
    if (etaApi?.requestUserLocation) {
      etaApi.requestUserLocation(applyPos, (fb) => applyPos(fb), { lat: state.userPos[0], lng: state.userPos[1] });
    } else {
      navigator.geolocation?.getCurrentPosition((p) => applyPos({ lat: p.coords.latitude, lng: p.coords.longitude, accuracyM: p.coords.accuracy }));
    }
  });

  document.getElementById('basemapSelect').addEventListener('change', (e) => {
    state.basemap = e.target.value;
    map.removeLayer(currentBase);
    currentBase = (basemaps[state.basemap] || basemaps.street).addTo(map);
    currentBase.once('load', applyMapFilter); applyMapFilter();
  });
  document.getElementById('toggleRailBtn').addEventListener('click', () => {
    state.railVisible = !state.railVisible;
    if (state.railVisible) { openRailway.addTo(map); openRailway.bringToFront(); } else map.removeLayer(openRailway);
    refreshVmaxLayer(false);
  });

  function setPnBadge(text, visible = true) {
    const badge = document.getElementById('pnStatusBadge');
    if (!badge) return;
    badge.textContent = text || '';
    badge.classList.toggle('hidden', !visible || !text);
  }

  async function refreshPnLayer(forceRefresh = false) {
    const seq = ++pnRequestSeq;
    closeLayerTooltips(pnLayer);
    pnLayer.clearLayers();
    syncLayerStacking();
    const btn = document.getElementById('togglePnBtn');
    if (btn) {
      btn.classList.toggle('border-amber-500/60', state.pnVisible);
      btn.classList.toggle('bg-amber-500/15', state.pnVisible);
    }
    if (!state.pnVisible) {
      setPnBadge('', false);
      return;
    }

    const zoom = map.getZoom();
    const MIN_PN_ZOOM = 8;
    if (zoom < MIN_PN_ZOOM) {
      setPnBadge(`z≥${MIN_PN_ZOOM}`, true);
      return;
    }

    const pnApi = window.RailSpotterPn;
    if (!pnApi?.loadPnInBounds) return;

    const b = map.getBounds().pad(0.08);
    const maxPages = zoom >= 12 ? 10 : (zoom >= 10 ? 6 : 4);
    const radius = zoom >= 12 ? 5.5 : (zoom >= 10 ? 4.2 : 3.2);
    setPnBadge('…', true);

    try {
      const { items, totalCount, truncated } = await pnApi.loadPnInBounds({
        bounds: {
          south: b.getSouth(),
          west: b.getWest(),
          north: b.getNorth(),
          east: b.getEast()
        },
        apikey: state.odsKey || '',
        maxPages,
        forceRefresh
      });
      if (seq !== pnRequestSeq || !state.pnVisible) return;

      const renderer = L.svg({ pane: 'pnPane' });
      const drawn = items.slice(0, 1200);
      drawn.forEach((pn) => {
        const lat = Number(pn.lat);
        const lng = Number(pn.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        const marker = L.circleMarker([lat, lng], {
          pane: 'pnPane',
          renderer,
          interactive: true,
          radius,
          color: '#fef08a',
          weight: zoom >= 11 ? 1.4 : 1,
          fillColor: '#eab308',
          fillOpacity: 0.9
        }).addTo(pnLayer);
        const displayLabel = String(pn.libelle || 'Passage à Niveau').replace(/^PN\b/i, 'Passage à Niveau');
        const displayClass = (pn.classe && !/^PN$/i.test(pn.classe)) ? pn.classe : 'Passage à Niveau';
        const spotLabel = displayLabel.replace(/'/g, '').replace(/"/g, '');
        marker.bindPopup(
          `<strong>${displayLabel}</strong> · ${displayClass}<br>` +
          `${pn.commune}<br>` +
          `Ligne ${pn.codeLigne} · PK ${pn.pk} · ${pn.obstacle}<br>` +
          `<button type="button" onclick="window.__rsCreateSpotFromPn(${lat},${lng},'${spotLabel}')" class="mt-1.5 px-2 py-1 rounded bg-amber-500 text-slate-950 text-[11px] font-semibold">Créer un spot ici</button>`
        );
        const tipParts = [
          displayLabel,
          pn.commune ? pn.commune : '',
          pn.codeLigne ? `L.${pn.codeLigne}` : '',
          pn.pk ? `PK ${pn.pk}` : ''
        ].filter(Boolean);
        marker.bindTooltip(tipParts.join(' · '), {
          pane: 'tooltipPane',
          direction: 'top',
          offset: [0, -6],
          sticky: true,
          opacity: 0.92
        });
        marker.on('click', (ev) => { L.DomEvent.stopPropagation(ev); marker.closeTooltip(); marker.openPopup(); });
      });

      syncLayerStacking();
      const suffix = (truncated || totalCount > drawn.length) ? '+' : '';
      setPnBadge(`${drawn.length}${suffix}`, true);
    } catch (err) {
      if (seq === pnRequestSeq) setPnBadge('err', true);
      console.warn('PN indisponible:', err);
    }
  }

  function setPsBadge(text, visible = true) {
    const badge = document.getElementById('psStatusBadge');
    if (!badge) return;
    badge.textContent = text || '';
    badge.classList.toggle('hidden', !visible || !text);
  }

  async function refreshPsLayer(forceRefresh = false) {
    const seq = ++psRequestSeq;
    closeLayerTooltips(psLayer);
    psLayer.clearLayers();
    syncLayerStacking();
    const btn = document.getElementById('togglePsBtn');
    if (btn) {
      btn.classList.toggle('border-indigo-500/60', state.psVisible);
      btn.classList.toggle('bg-indigo-500/15', state.psVisible);
    }
    if (!state.psVisible) {
      setPsBadge('', false);
      return;
    }

    const zoom = map.getZoom();
    const MIN_PS_ZOOM = 8;
    if (zoom < MIN_PS_ZOOM) {
      setPsBadge(`z≥${MIN_PS_ZOOM}`, true);
      return;
    }

    const psApi = window.RailSpotterPs;
    if (!psApi?.loadPsInBounds) return;

    const b = map.getBounds().pad(0.08);
    const maxPages = zoom >= 12 ? 8 : 4;
    const radius = zoom >= 12 ? 5.5 : (zoom >= 10 ? 4.2 : 3.2);
    setPsBadge('…', true);

    try {
      const { items, totalCount, truncated } = await psApi.loadPsInBounds({
        bounds: {
          south: b.getSouth(),
          west: b.getWest(),
          north: b.getNorth(),
          east: b.getEast()
        },
        apikey: state.odsKey || '',
        maxPages,
        forceRefresh
      });
      if (seq !== psRequestSeq || !state.psVisible) return;

      const renderer = L.svg({ pane: 'psPane' });
      const drawn = items.slice(0, 1000);
      drawn.forEach((ps) => {
        const lat = Number(ps.lat);
        const lng = Number(ps.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        const marker = L.circleMarker([lat, lng], {
          pane: 'psPane',
          renderer,
          interactive: true,
          radius,
          color: '#c7d2fe',
          weight: zoom >= 11 ? 1.4 : 1,
          fillColor: '#6366f1',
          fillOpacity: 0.9
        }).addTo(psLayer);
        const spotLabel = String(ps.libelle || 'Passage souterrain').replace(/'/g, '').replace(/"/g, '');
        marker.bindPopup(
          `<strong>${ps.libelle}</strong>${ps.type ? ` · ${ps.type}` : ''}<br>` +
          `${ps.commune ? `${ps.commune}<br>` : ''}` +
          `${ps.codeLigne ? `Ligne ${ps.codeLigne}` : ''}${ps.pk ? ` · PK ${ps.pk}` : ''}<br>` +
          `<button type="button" onclick="window.__rsCreateSpotFromPn(${lat},${lng},'${spotLabel}')" class="mt-1.5 px-2 py-1 rounded bg-indigo-500 text-white text-[11px] font-semibold">Créer un spot ici</button>`
        );
        const tipParts = [
          ps.libelle,
          ps.type ? ps.type : '',
          ps.commune ? ps.commune : '',
          ps.codeLigne ? `L.${ps.codeLigne}` : ''
        ].filter(Boolean);
        marker.bindTooltip(tipParts.join(' · '), {
          pane: 'tooltipPane',
          direction: 'top',
          offset: [0, -6],
          sticky: true,
          opacity: 0.92
        });
        marker.on('click', (ev) => { L.DomEvent.stopPropagation(ev); marker.closeTooltip(); marker.openPopup(); });
      });

      syncLayerStacking();
      const suffix = (truncated || totalCount > drawn.length) ? '+' : '';
      setPsBadge(`${drawn.length}${suffix}`, true);
    } catch (err) {
      if (seq === psRequestSeq) setPsBadge('err', true);
      console.warn('Passages souterrains indisponibles:', err);
    }
  }

  map.on('moveend', () => {
    clearTimeout(mapMoveTimer);
    mapMoveTimer = setTimeout(() => {
      if (state.pnVisible) refreshPnLayer(false).catch(() => {});
      if (state.psVisible) refreshPsLayer(false).catch(() => {});
      refreshVmaxLayer(false).catch(() => {});
    }, 220);
  });

  window.__rsCreateSpotFromPn = (lat, lng, label) => {
    state.spots.unshift({
      id: 's_' + Date.now(),
      name: label || 'Passage à niveau',
      note: 'Repère ferroviaire (SNCF OpenDataSoft)',
      lat,
      lng
    });
    saveSpots();
    renderSpots();
  };

  document.getElementById('togglePnBtn')?.addEventListener('click', () => {
    state.pnVisible = !state.pnVisible;
    syncLayerStacking();
    refreshPnLayer(false).catch(() => {});
  });
  document.getElementById('togglePsBtn')?.addEventListener('click', () => {
    state.psVisible = !state.psVisible;
    syncLayerStacking();
    refreshPsLayer(false).catch(() => {});
  });
  document.getElementById('themeSelect').addEventListener('change', (e) => {
    document.body.setAttribute('data-theme', e.target.value);
    applyMapFilter();
  });

  document.getElementById('closeBoardBtn').addEventListener('click', () => document.getElementById('stationBoardModal').classList.add('hidden'));
  document.getElementById('boardTypeFilter').addEventListener('change', renderStationBoard);

  document.getElementById('closeDetailBtn').addEventListener('click', () => {
    state.selectedTrainId = null;
    trainFocusLayer.clearLayers();
    renderTrains();
    document.getElementById('trainDetailCard').classList.add('hidden');
  });
  document.getElementById('saveSpotFromTrainBtn').addEventListener('click', () => {
    const t = state.trains.find(x => x.id === state.selectedTrainId);
    if (!t) return;
    state.spots.unshift({ id: 's_' + Date.now(), name: `Repère ${t.name}`, note: `Arrêt: ${t.nextStop}`, lat: t.lat, lng: t.lng });
    saveSpots(); renderSpots();
  });

  const setPickMode = (on) => { state.pickSpotMode = on; document.body.classList.toggle('map-spot-mode', on); document.getElementById('spotModeBanner').classList.toggle('hidden', !on); };
  document.getElementById('togglePickSpotBtn').addEventListener('click', () => setPickMode(!state.pickSpotMode));
  document.getElementById('cancelPickSpotBtn').addEventListener('click', () => setPickMode(false));
  map.on('click', (e) => {
    if (!state.pickSpotMode) return;
    state.pendingSpotLatLng = e.latlng; setPickMode(false);
    document.getElementById('newSpotName').value = ''; document.getElementById('newSpotNote').value = '';
    document.getElementById('newSpotCoordsLabel').textContent = `Lat: ${e.latlng.lat.toFixed(5)}, Lng: ${e.latlng.lng.toFixed(5)}`;
    document.getElementById('addSpotModal').classList.remove('hidden');
  });
  document.getElementById('closeAddSpotModalBtn').addEventListener('click', () => document.getElementById('addSpotModal').classList.add('hidden'));
  document.getElementById('confirmAddSpotBtn').addEventListener('click', () => {
    if (!state.pendingSpotLatLng) return;
    state.spots.unshift({ id: 's_' + Date.now(), name: document.getElementById('newSpotName').value.trim() || 'Spot', note: document.getElementById('newSpotNote').value.trim(), lat: state.pendingSpotLatLng.lat, lng: state.pendingSpotLatLng.lng });
    saveSpots(); renderSpots(); document.getElementById('addSpotModal').classList.add('hidden');
  });

  document.getElementById('exportSpotsBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state.spots, null, 2)], { type: 'application/json' }));
    a.download = 'railspotter-spots.json'; a.click();
  });
  document.getElementById('importSpotsInput').addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { const arr = JSON.parse(await f.text()); if (Array.isArray(arr)) { state.spots = arr; saveSpots(); renderSpots(); } } catch {}
  });

  document.getElementById('carbonJsonInput').addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      const rows = Array.isArray(parsed?.results) ? parsed.results : (Array.isArray(parsed) ? parsed : null);
      if (!rows?.length) return;
      localStorage.setItem('railspotter_carbon_json', JSON.stringify(rows));
      updateCarbonStatusLabel();
    } catch {}
  });
  document.getElementById('resetCarbonBtn').addEventListener('click', () => {
    localStorage.removeItem('railspotter_carbon_json');
    updateCarbonStatusLabel();
  });

  document.getElementById('openSettingsBtn').addEventListener('click', () => {
    document.getElementById('odsDatasetInput').value = state.odsDataset;
    document.getElementById('odsApiKeyInput').value = state.odsKey;
    document.getElementById('liveUrlInput').value = localStorage.getItem('railspotter_live_url') || DEFAULT_LIVE_URL;
    updateCarbonStatusLabel();
    document.getElementById('settingsModal').classList.remove('hidden');
  });
  document.getElementById('closeSettingsBtn').addEventListener('click', () => document.getElementById('settingsModal').classList.add('hidden'));
  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    state.odsDataset = document.getElementById('odsDatasetInput').value.trim();
    state.odsKey = document.getElementById('odsApiKeyInput').value.trim();
    state.liveUrl = document.getElementById('liveUrlInput').value.trim();
    localStorage.setItem('railspotter_ods_dataset', state.odsDataset);
    localStorage.setItem('railspotter_ods_key', state.odsKey);
    if (state.liveUrl) localStorage.setItem('railspotter_live_url', state.liveUrl);
    else localStorage.removeItem('railspotter_live_url');
    document.getElementById('settingsModal').classList.add('hidden');
    loadOdsStations(true);
    refreshVmaxLayer(true);
    if (state.pnVisible) refreshPnLayer(true);
    if (state.psVisible) refreshPsLayer(true);
    startRadarLoop();
  });

  let liveTimer = null;

  async function syncLiveTrains() {
    const liveUrl = (localStorage.getItem('railspotter_live_url') || state.liveUrl || '').trim();
    if (!liveUrl) return false;
    try {
      const res = await fetch(liveUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data?.trains) ? data.trains : [];
      if (!list.length) return false;

      state.trains = list.map((item, i) => {
        const prev = state.trains.find(t => t.id === item.id);
        const lat = Number(item.lat);
        const lng = Number(item.lng);
        const originLabel = String(item.origin || item.originName || item.routeOrigin || '').trim();
        const destLabel = String(item.destination || item.destName || item.routeDestination || item.nextStop || '').trim();
        const route = prev?.route && prev.route.length >= 2
          ? prev.route
          : [
              [lat, lng, originLabel || (destLabel ? `Mission vers ${destLabel}` : 'Origine NC')],
              [lat, lng, destLabel || 'Destination NC']
            ];
        return {
          id: item.id || `live-${i}`,
          name: item.name || `Train ${i + 1}`,
          type: TRAIN_TYPES[item.type] ? item.type : 'IC',
          operator: item.operator || 'Flux Live',
          locoModel: item.locoModel || 'Matériel inconnu',
          codeLigne: item.codeLigne ? String(item.codeLigne) : (prev?.codeLigne || ''),
          track: item.track || item.platform || item.voie || prev?.track || '',
          trackConfirmed: Boolean(item.trackConfirmed ?? item.platformConfirmed ?? false),
          etaNextStopSec: Number.isFinite(item.etaNextStopSec) ? item.etaNextStopSec : null,
          originLabel,
          destLabel,
          isPartialRoute: Boolean(item.isPartialRoute),
          wikiQuery: item.wikiQuery || item.locoModel || 'Train',
          wikiFallbackQuery: item.wikiFallbackQuery || '',
          segmentFrom: item.segmentFrom || null,
          segmentTo: item.segmentTo || null,
          speedKmh: Number(item.speedKmh) || 0,
          delayMin: Number(item.delayMin) || 0,
          lat,
          lng,
          nextStop: item.nextStop || 'En ligne',
          progress: prev?.progress ?? 0.5,
          route
        };
      });
      renderTrains();
      return true;
    } catch {
      return false;
    }
  }

  function startRadarLoop() {
    if (liveTimer) clearInterval(liveTimer);
    const tick = async () => {
      document.getElementById('clockDisplay').textContent = new Date().toLocaleTimeString('fr-FR');
      const usedLive = await syncLiveTrains();
      setFeedModeBadge(usedLive);
      if (!usedLive) {
        state.trains.forEach(t => {
          t.progress = (t.progress + 0.008) % 1;
          const idx = Math.min(Math.floor(t.progress * (t.route.length - 1)), t.route.length - 2);
          const frac = (t.progress * (t.route.length - 1)) - idx;
          t.lat = t.route[idx][0] + (t.route[idx + 1][0] - t.route[idx][0]) * frac;
          t.lng = t.route[idx][1] + (t.route[idx + 1][1] - t.route[idx][1]) * frac;
          t.nextStop = t.route[idx + 1][2];
        });
        renderTrains();
      }
      if (!document.getElementById('stationBoardModal').classList.contains('hidden')) {
        renderStationBoard();
      }
    };
    tick();
    liveTimer = setInterval(tick, 20000);
  }

  function boot() {
    document.body.setAttribute('data-theme', state.theme);
    const themeSel = document.getElementById('themeSelect');
    if (themeSel) themeSel.value = state.theme;
    syncLayerStacking();
    currentBase.once('load', applyMapFilter);
    updateCarbonStatusLabel();
    updateTrainCircle();
    renderSpots();
    renderTrains();
    if (window.RailSpotterAlerts?.init) {
      window.RailSpotterAlerts.init().catch(() => {});
    }
    loadOdsStations(false);
    refreshVmaxLayer(false);
    startRadarLoop();
    setTimeout(() => map.invalidateSize(), 300);
  }

  if (window.RailSpotterVmax && window.RailSpotterPn && window.RailSpotterPs && window.RailSpotterEta) {
    boot();
  } else {
    window.addEventListener('railspotter:modules-ready', boot, { once: true });
  }
})();
