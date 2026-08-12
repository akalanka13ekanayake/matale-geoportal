# Matale Village Geo-Portal — Website

Built for **PL1106: Communication Technologies — Assignment 2** (A Web-Based Geo-Platform for Village Identity).

## Structure
```
index.html        Home — hero, intro, attractions, Geo-Portal preview, community voices
about.html         History & Culture — timeline, heritage, spice craft
gallery.html       Filterable photo gallery with lightbox
geoportal.html     Interactive Leaflet map: layers, search, GeoJSON export
contact.html       Contact form + community comment board
css/style.css      All styling (Bootstrap 5 + custom design system)
js/main.js         Shared behaviour: nav, scroll reveal, gallery, comments, forms
js/geoportal.js    Leaflet map logic: markers, layers, search, GeoJSON download
```

## Tools & services used
- **Bootstrap 5.3** (CDN) — grid, forms, navbar
- **Leaflet.js 1.9** (CDN) — the Geo-Portal map
- **OpenStreetMap / Esri / OpenTopoMap** — free basemap tiles (street, satellite, terrain)
- **Google Fonts** — Fraunces, Work Sans, IBM Plex Mono
- Vanilla JavaScript — no build step required

## How to run it
Just open `index.html` in a browser — no server needed. For the cleanest experience
(and so the comment board persists), serve it locally, e.g.:
```
python3 -m http.server 8000
```
then visit `http://localhost:8000`.

## To host it for submission (free options)
- **GitHub Pages**: push this folder to a repo, enable Pages in Settings.
- **Netlify Drop**: drag the folder onto app.netlify.com/drop for an instant URL.
- **Vercel**: `vercel` CLI or drag-and-drop import.

## To make it genuinely yours before submitting
1. Swap in your own photos of Matale (or your own village) in `index.html`,
   `about.html`, and `gallery.html`.
2. Update the landmark coordinates and descriptions in `js/geoportal.js`
   (`heritageSites`, `spiceGardens`, `roadRoute`, `boundaryCoords`) with your
   own surveyed or sourced points — this is the core "Geo-Portal" deliverable.
3. Rewrite the copy in your own words, and add your own history/interviews —
   remember the module's originality rules (max 10% quoted, properly cited).
4. Update contact details and social links.
5. Replace the placeholder GitHub/Facebook/Instagram links.

## Data note
Photos are hotlinked from Wikimedia Commons (CC BY-SA, attributed in each
page footer). Landmark coordinates for Aluvihara, Nalanda Gedige and Sri
Muthumariamman Kovil are sourced from public records; the village boundary
polygon and road line are illustrative and should be replaced with surveyed
or OSM-extracted geometry for a final submission.
