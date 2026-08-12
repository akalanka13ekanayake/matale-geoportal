// ============================================================
// Matale Geo-Portal — Leaflet map, layers, search, data export
// ============================================================

(function () {
  const mapEl = document.getElementById('geo-map');
  if (!mapEl) return;

  const COLORS = {
    heritage: '#B5651D',
    spice: '#4F6F52',
    roads: '#D9A404',
    boundary: '#7A2E2E'
  };

  /* ---------------- Data (real coordinates for Matale District landmarks) ---------------- */
  const heritageSites = [
    { name: 'Aluvihara Rock Temple', lat: 7.497194, lng: 80.621861, desc: 'Buddhist cave monastery, 3rd c. BC — site of the first written Pāli Canon.' },
    { name: 'Sri Muthumariamman Kovil', lat: 7.474722, lng: 80.626667, desc: 'Hindu temple (1874) with a 33 m gopuram, one of the tallest in Sri Lanka.' },
    { name: 'Nalanda Gedige', lat: 7.66972, lng: 80.64556, desc: 'Stone image-house, 8th–11th c., fusing Hindu and Buddhist styles.' }
  ];

  const spiceGardens = [
    { name: 'National Spice Garden of Sri Lanka', lat: 7.4430, lng: 80.6010, desc: '20+ hectare public spice garden with cinnamon, pepper, cardamom, nutmeg and clove.' },
    { name: 'Community Cinnamon Cooperative Plot', lat: 7.4550, lng: 80.6300, desc: 'Smallholder cinnamon plots managed by the village farming cooperative.' }
  ];

  const roadRoute = [
    [7.2906, 80.6337], // Kandy
    [7.3800, 80.6180],
    [7.4675, 80.6234], // Matale town
    [7.5800, 80.6400],
    [7.8567, 80.6494]  // Dambulla
  ];

  // Approximate village administrative boundary (illustrative polygon around Matale town)
  const boundaryCoords = [
    [7.4850, 80.6020],
    [7.4900, 80.6350],
    [7.4700, 80.6480],
    [7.4400, 80.6420],
    [7.4350, 80.6100],
    [7.4550, 80.5950]
  ];

  /* ---------------- Map init ---------------- */
  const map = L.map('geo-map', { scrollWheelZoom: true }).setView([7.4675, 80.6234], 12);

  const basemaps = {
    streets: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors', maxZoom: 19
    }),
    satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri', maxZoom: 19
    }),
    terrain: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap', maxZoom: 17
    })
  };
  basemaps.streets.addTo(map);

  document.getElementById('basemapSelect').addEventListener('change', (e) => {
    Object.values(basemaps).forEach(l => map.removeLayer(l));
    basemaps[e.target.value].addTo(map);
  });

  /* ---------------- Marker icon factory ---------------- */
  function dotIcon(color) {
    return L.divIcon({
      className: '',
      html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:2.5px solid #FBF8F1;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
  }

  const featureInfo = document.getElementById('featureInfo');
  const featureTitle = document.getElementById('featureTitle');
  const featureDesc = document.getElementById('featureDesc');
  const featureCoords = document.getElementById('featureCoords');

  function showInfo(name, desc, lat, lng) {
    featureInfo.style.display = 'block';
    featureTitle.textContent = name;
    featureDesc.textContent = desc;
    featureCoords.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }

  /* ---------------- Layer groups ---------------- */
  const heritageLayer = L.layerGroup(
    heritageSites.map(s => L.marker([s.lat, s.lng], { icon: dotIcon(COLORS.heritage) })
      .bindTooltip(s.name)
      .on('click', () => showInfo(s.name, s.desc, s.lat, s.lng)))
  ).addTo(map);

  const spiceLayer = L.layerGroup(
    spiceGardens.map(s => L.marker([s.lat, s.lng], { icon: dotIcon(COLORS.spice) })
      .bindTooltip(s.name)
      .on('click', () => showInfo(s.name, s.desc, s.lat, s.lng)))
  ).addTo(map);

  const roadsLayer = L.layerGroup([
    L.polyline(roadRoute, { color: COLORS.roads, weight: 4, opacity: 0.85, dashArray: '1,8', lineCap: 'round' })
      .bindTooltip('Kandy — Matale — Dambulla Road')
  ]).addTo(map);

  const boundaryLayer = L.layerGroup([
    L.polygon(boundaryCoords, { color: COLORS.boundary, weight: 2, fillOpacity: 0.08 })
      .bindTooltip('Matale village administrative area (illustrative)')
  ]).addTo(map);

  document.getElementById('layerHeritage').addEventListener('change', e => toggleLayer(heritageLayer, e.target.checked));
  document.getElementById('layerSpice').addEventListener('change', e => toggleLayer(spiceLayer, e.target.checked));
  document.getElementById('layerRoads').addEventListener('change', e => toggleLayer(roadsLayer, e.target.checked));
  document.getElementById('layerBoundary').addEventListener('change', e => toggleLayer(boundaryLayer, e.target.checked));

  function toggleLayer(layer, on) { on ? map.addLayer(layer) : map.removeLayer(layer); }

  /* ---------------- Search ---------------- */
  const allPoints = [...heritageSites, ...spiceGardens];
  const searchInput = document.getElementById('geoSearch');
  const resultsBox = document.getElementById('searchResults');

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    resultsBox.innerHTML = '';
    if (!q) return;
    const matches = allPoints.filter(p => p.name.toLowerCase().includes(q));
    matches.slice(0, 5).forEach(p => {
      const item = document.createElement('div');
      item.className = 'py-1 border-bottom';
      item.style.cursor = 'pointer';
      item.textContent = p.name;
      item.addEventListener('click', () => {
        map.flyTo([p.lat, p.lng], 15, { duration: 1.1 });
        showInfo(p.name, p.desc, p.lat, p.lng);
        resultsBox.innerHTML = '';
        searchInput.value = p.name;
      });
      resultsBox.appendChild(item);
    });
    if (!matches.length) resultsBox.innerHTML = '<span class="text-secondary">No matching place found.</span>';
  });

  /* ---------------- GeoJSON export ---------------- */
  document.getElementById('downloadGeoJSON').addEventListener('click', () => {
    const featureCollection = {
      type: 'FeatureCollection',
      features: [
        ...heritageSites.map(s => toFeature(s, 'heritage')),
        ...spiceGardens.map(s => toFeature(s, 'spice_garden'))
      ]
    };
    const blob = new Blob([JSON.stringify(featureCollection, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'matale-village-landmarks.geojson';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  function toFeature(s, category) {
    return {
      type: 'Feature',
      properties: { name: s.name, category, description: s.desc },
      geometry: { type: 'Point', coordinates: [s.lng, s.lat] }
    };
  }

})();
