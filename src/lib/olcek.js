// Eski haritadaki SQM sınıfları. Sınırlar korunur, renkler haritada ayırt edilecek biçimde seçilir.
export const SINIFLAR = [
  { alt: 21.99, ad: 'Mükemmel (ideal) gökyüzü', aralik: '21,99 ve üzeri', renk: '#7d8bb8' },
  { alt: 21.89, ad: 'Karanlık gökyüzü', aralik: '21,89 – 21,99', renk: '#5f7fe0' },
  { alt: 21.69, ad: 'Kırsal alanlar', aralik: '21,69 – 21,89', renk: '#3fa7e8' },
  { alt: 21.25, ad: 'Kırsal alan sınırları', aralik: '21,25 – 21,69', renk: '#3fc39a' },
  { alt: 20.49, ad: 'Kenar mahalle sınırları', aralik: '20,49 – 21,25', renk: '#e8d24a' },
  { alt: 19.5, ad: 'Kenar mahalle gökyüzü', aralik: '19,50 – 20,49', renk: '#f29b38' },
  { alt: 18.38, ad: 'Parlak banliyö gökyüzü', aralik: '18,38 – 19,50', renk: '#ec5b4b' },
  { alt: -Infinity, ad: 'Şehir ve şehir merkezi', aralik: '18,38 altı', renk: '#fff3d6' },
];
export const sinifNo = (sqm) => SINIFLAR.findIndex((s) => sqm >= s.alt);
