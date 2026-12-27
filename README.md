RailSpotter

Radar ferroviaire web en temps réel interpolé, avec carte Leaflet, calcul d'ETA de passage par géolocalisation, fiches matériel via Wikipédia, gestion de spots et suivi carbone.

Architecture en bref

GitHub Pages : héberge index.html, railspotter-eta.js, uic-stations.json et la PWA.

Cloudflare Worker : proxy /api/trains (worker.js), fusionne les codes UIC, classe les trains (TGV, TER, IC, INT, FRET) et applique un cache edge court.

Sources externes : Train Nomade (sncf.json), Wikipédia REST API, OpenDataSoft SNCF (gares, optionnel).

Déploiement rapide

GitHub Pages : déposer index.html, railspotter-eta.js et uic-stations.json à la racine du dépôt, puis activer Pages.

Cloudflare Worker : déployer worker.js avec FEED_URL et STATIONS_URL configurés dans wrangler.toml.

Limites connues

Le mode LIVE dépend des flux amont (le fret est souvent absent ou partiel dans sncf.json ; un repli SIM prend le relais si besoin).

L'ETA « passage devant moi » reste une estimation tant que la télémétrie officielle SNCF n'est pas branchée.
