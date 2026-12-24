// data/olcumler altındaki onaylı kayıtları tek listede toplar (derleme sırasında çalışır).
const dosyalar = import.meta.glob('/data/olcumler/**/*.json', { eager: true, import: 'default' });

export const olcumler = Object.values(dosyalar)
  .flatMap((d) => (Array.isArray(d) ? d : d.olcumler.map((o) => (d.gozlemci ? { ...o, gozlemci: d.gozlemci } : o))))
  .map(({ okumalar, ...o }) => o)
  .sort((a, b) => (a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : 0));
