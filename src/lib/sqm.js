// SQM txt dosyalarını okur. Tarayıcıda ve testlerde aynı kod çalışır.
// Desteklenen biçimler: isikkirliligi.org bildirim formatı ve Unihedron veri kaydedici çıktısı.

export const SINIR = { enlem: [35, 43], boylam: [25, 46], sqm: [10, 23] };
export const EN_BUYUK_DOSYA = 1024 * 1024;

const icinde = (d, [a, b]) => Number.isFinite(d) && d >= a && d <= b;

export function tarihGecerli(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return t.getUTCMonth() === +m[2] - 1 && t.getUTCDate() === +m[3] && +m[1] >= 2000;
}

export function ortanca(dizi) {
  const s = [...dizi].sort((a, b) => a - b);
  const o = s.length >> 1;
  return s.length % 2 ? s[o] : (s[o - 1] + s[o]) / 2;
}

function konumOku(satir) {
  const al = (ad) => {
    const m = new RegExp(ad + '\\s*[:=]?\\s*(-?\\d{1,3}(?:\\.\\d+)?)', 'i').exec(satir);
    return m ? +m[1] : undefined;
  };
  const enlem = al('enlem');
  const boylam = al('boylam');
  const y = /(-?\d+(?:\.\d+)?)\s*m(?![a-zçğıöşü])/i.exec(satir);
  const yukseklik = y ? +y[1] : undefined;
  if (enlem !== undefined && boylam !== undefined) return { enlem, boylam, yukseklik, etiketli: true };
  const iki = /(\d{2}\.\d{2,})[\s,;]+(\d{2}\.\d{2,})/.exec(satir);
  if (iki) return { boylam: +iki[1], enlem: +iki[2], yukseklik, etiketli: false };
  return null;
}

export function sqmOku(metin) {
  const satirlar = String(metin).replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);
  const unihedron = satirlar.some((s) => /Light Pollution Monitoring Data Format/i.test(s));
  const hatalar = [];
  const uyarilar = [];
  const gruplar = new Map();
  let konum = null;
  let konumNo = 0;
  let konumHatali = false;

  const konumAyarla = (k, no) => {
    konumNo++;
    konumHatali = false;
    if (!icinde(k.enlem, SINIR.enlem) || !icinde(k.boylam, SINIR.boylam)) {
      hatalar.push({ satir: no, mesaj: `Konum Türkiye sınırları dışında: enlem ${k.enlem}, boylam ${k.boylam}` });
      konum = null;
      konumHatali = true;
      return;
    }
    if (!k.etiketli) uyarilar.push({ satir: no, mesaj: `Etiketsiz konum "boylam enlem" sırasında okundu: boylam ${k.boylam}, enlem ${k.enlem}` });
    konum = k;
  };

  const ekle = (no, tarih, saat, sqm) => {
    if (!konum) {
      if (!konumHatali) hatalar.push({ satir: no, mesaj: 'Bu ölçümden önce enlem ve boylam verilmemiş' });
      return;
    }
    if (!tarihGecerli(tarih)) return void hatalar.push({ satir: no, mesaj: `Geçersiz tarih: ${tarih}` });
    if (!icinde(sqm, SINIR.sqm)) return void hatalar.push({ satir: no, mesaj: `Beklenen aralığın dışında SQM değeri: ${sqm}` });
    const a = `${konumNo}|${tarih}`;
    if (!gruplar.has(a)) gruplar.set(a, { tarih, enlem: konum.enlem, boylam: konum.boylam, yukseklik: konum.yukseklik, okumalar: [] });
    gruplar.get(a).okumalar.push([saat, sqm]);
  };

  if (unihedron) {
    let sutun = 5;
    satirlar.forEach((ham, i) => {
      const s = ham.trim();
      if (!s) return;
      if (s.startsWith('#')) {
        const p = /^#\s*Position[^:]*:\s*([+-]?[\d.]+)\s*,\s*([+-]?[\d.]+)(?:\s*,\s*([+-]?[\d.]+))?/i.exec(s);
        if (p) konumAyarla({ enlem: +p[1], boylam: +p[2], yukseklik: p[3] ? +p[3] : undefined, etiketli: true }, i + 1);
        if (/UTC Date/i.test(s) && /MSAS/i.test(s)) {
          const b = s.replace(/^#\s*/, '').split(/[,;]/).findIndex((x) => /MSAS/i.test(x));
          if (b > 1) sutun = b;
        }
        return;
      }
      const h = s.split(';');
      const t = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}(?::\d{2})?)/.exec(h[1] || '');
      if (!t || h[sutun] === undefined || h[sutun].trim() === '') return void hatalar.push({ satir: i + 1, mesaj: 'Ölçüm satırı okunamadı' });
      ekle(i + 1, t[1], t[2], Number(h[sutun]));
    });
  } else {
    satirlar.forEach((ham, i) => {
      const s = ham.trim();
      if (!s || /^date\s*\/\s*time/i.test(s)) return;
      const v = /^(\d{2})\s*\.(\d{2})\.(\d{4})\s+(\d{2}:\d{2}(?::\d{2})?)\s*[,;]\s*([^,;]*)/.exec(s);
      if (v) return void ekle(i + 1, `${v[3]}-${v[2]}-${v[1]}`, v[4], v[5].trim() === '' ? NaN : Number(v[5]));
      const k = konumOku(s);
      if (k) return void konumAyarla(k, i + 1);
      if (/^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}/.test(s)) hatalar.push({ satir: i + 1, mesaj: 'Tarih biçimi GG.AA.YYYY SS:DD:SS olmalı' });
    });
  }

  const olcumler = [...gruplar.values()].map((g) => {
    const d = g.okumalar.map((o) => o[1]);
    return { ...g, tur: 'sqm', sqm: Math.round(ortanca(d) * 100) / 100, enAz: Math.min(...d), enCok: Math.max(...d), adet: d.length };
  });
  if (!olcumler.length && !hatalar.length) hatalar.push({ satir: 1, mesaj: 'Dosyada SQM ölçümü bulunamadı' });
  return { bicim: unihedron ? 'unihedron' : 'bildirim', olcumler, hatalar, uyarilar };
}
