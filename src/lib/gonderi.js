// Gönderilen ölçümleri sunucu tarafında yeniden denetler ve yalnızca bilinen alanları bırakır.
import { SINIR, ortanca, tarihGecerli } from './sqm.js';

const icinde = (d, [a, b]) => typeof d === 'number' && Number.isFinite(d) && d >= a && d <= b;
const yuvarla = (d, n) => Math.round(d * 10 ** n) / 10 ** n;
const metin = (d, n) =>
  typeof d === 'string'
    ? d.replace(/https?:\S*/gi, ' ').replace(/[^\p{L}\p{N} .,;:()'"%+/-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
    : '';

export function gonderiDogrula(veri, kimlik, bugun = new Date()) {
  const hata = (m) => { throw new Error(m); };
  if (!veri || !Array.isArray(veri.olcumler) || veri.olcumler.length < 1) hata('Ölçüm yok');
  if (veri.olcumler.length > 400) hata('Bir gönderide en çok 400 ölçüm noktası olabilir');
  let toplam = 0;
  const yarin = new Date(bugun.getTime() + 864e5).toISOString().slice(0, 10);
  const olcumler = veri.olcumler.map((o, i) => {
    const no = `${i + 1}. ölçüm: `;
    if (!o || typeof o !== 'object') hata(no + 'okunamadı');
    if (!icinde(o.enlem, SINIR.enlem) || !icinde(o.boylam, SINIR.boylam)) hata(no + 'konum geçersiz');
    if (typeof o.tarih !== 'string' || !tarihGecerli(o.tarih) || o.tarih > yarin) hata(no + 'tarih geçersiz');
    if (!Array.isArray(o.okumalar) || o.okumalar.length < 1) hata(no + 'okuma yok');
    toplam += o.okumalar.length;
    if (toplam > 20000) hata('Dosyada çok fazla okuma var');
    const okumalar = o.okumalar.map((k) => {
      if (!Array.isArray(k) || !/^\d{2}:\d{2}(:\d{2})?$/.test(k[0]) || !icinde(k[1], SINIR.sqm)) hata(no + 'okuma geçersiz');
      return [k[0], yuvarla(k[1], 2)];
    });
    const d = okumalar.map((k) => k[1]);
    const c = {
      id: `${kimlik}-${i + 1}`,
      tur: 'sqm',
      tarih: o.tarih,
      sqm: yuvarla(ortanca(d), 2),
      enlem: yuvarla(o.enlem, 5),
      boylam: yuvarla(o.boylam, 5),
      enAz: Math.min(...d),
      enCok: Math.max(...d),
      adet: d.length,
    };
    if (icinde(o.yukseklik, [-10, 5200])) c.yukseklik = yuvarla(o.yukseklik, 0);
    return { ...c, okumalar };
  });
  const sonuc = { surum: 1, olcumler };
  const ad = veri.adYayimla === true ? metin(veri.ad, 80) : '';
  if (ad) sonuc.gozlemci = ad;
  const not = metin(veri.not, 300);
  if (not) sonuc.not = not;
  return sonuc;
}
