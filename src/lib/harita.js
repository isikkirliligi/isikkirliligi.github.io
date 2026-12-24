import L from 'leaflet';

export function haritaKur(kimlik) {
  const h = L.map(kimlik, { preferCanvas: true, minZoom: 4, maxZoom: 17, zoomControl: false }).fitBounds([[35.9, 25.8], [42.1, 44.8]]);
  L.control.zoom({ zoomInTitle: 'Yakınlaştır', zoomOutTitle: 'Uzaklaştır' }).addTo(h);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları',
  }).addTo(h);
  h.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  return h;
}
