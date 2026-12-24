import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { sqmOku } from '../src/lib/sqm.js';
import { gonderiDogrula } from '../src/lib/gonderi.js';
import { sinifNo } from '../src/lib/olcek.js';

const oku = (ad) => readFileSync(new URL(`./ornekler/${ad}`, import.meta.url), 'utf8');

test('bildirim formatı: üç konum, ortanca ve yükseklik', () => {
  const r = sqmOku(oku('bildirim.txt'));
  assert.equal(r.bicim, 'bildirim');
  assert.deepEqual(r.hatalar, []);
  assert.equal(r.olcumler.length, 3);
  const [a, b, c] = r.olcumler;
  assert.deepEqual([a.enlem, a.boylam, a.yukseklik, a.sqm, a.adet, a.tarih], [41.131, 42.143, 1464, 21.2, 3, '2011-06-20']);
  assert.deepEqual([b.enlem, b.boylam], [39.893, 32.797]);
  assert.equal(r.uyarilar.length, 1);
  assert.deepEqual([c.enlem, c.boylam, c.yukseklik], [36.902, 30.674, 63]);
});

test('Unihedron: geceyi yerel tarihe göre ayırır', () => {
  const r = sqmOku(oku('unihedron.txt'));
  assert.equal(r.bicim, 'unihedron');
  assert.deepEqual(r.hatalar, []);
  assert.deepEqual(r.olcumler.map((o) => [o.tarih, o.adet, o.sqm]), [['2026-12-20', 2, 19.43], ['2026-12-21', 1, 19.8]]);
});

test('Windows ve eski Mac satır sonları aynı sonucu verir', () => {
  const m = oku('bildirim.txt').replace(/\r\n/g, '\n');
  assert.deepEqual(sqmOku(m.replace(/\n/g, '\r\n')).olcumler, sqmOku(m).olcumler);
  assert.deepEqual(sqmOku(m.replace(/\n/g, '\r')).olcumler, sqmOku(m).olcumler);
});

test('bozuk dosyalar hata verir, ölçüm üretmez', () => {
  for (const m of [
    '',
    'merhaba',
    '20.06.2011 21:25:55,21.23',
    'Boylam 2.1 Enlem 48.8\n20.06.2011 21:25:55,21.23',
    'Boylam 32.1 Enlem 39.8\n31.02.2011 21:25:55,21.23',
    'Boylam 32.1 Enlem 39.8\n20.06.2011 21:25:55,99',
    'Boylam 32.1 Enlem 39.8\n20.06.2011 21:25:55,abc',
    'Boylam 32.1 Enlem 39.8\n20.06.2011 21:25:55,',
    'Boylam 32.1 Enlem 39.8\n2011/06/20 21:25:55,21.23',
  ]) {
    const r = sqmOku(m);
    assert.equal(r.olcumler.length, 0, m);
    assert.ok(r.hatalar.length > 0, m);
  }
});

test('geçersiz konumdan sonraki okumalar önceki konuma yazılmaz', () => {
  const r = sqmOku('Boylam 32.1 Enlem 39.8\n20.06.2011 21:25:55,21\nBoylam 2 Enlem 48\n20.06.2011 22:25:55,18');
  assert.deepEqual(r.olcumler.map((o) => o.okumalar.length), [1]);
});

test('gönderi: bilinmeyen alanlar atılır, ad yalnızca izinle kalır', () => {
  const g = { ...sqmOku(oku('bildirim.txt')), ad: 'Deneme <b>Kişi</b>', eposta: 'x' };
  const kapali = gonderiDogrula(g, 'g1');
  assert.equal(kapali.gozlemci, undefined);
  assert.equal(kapali.eposta, undefined);
  assert.equal(JSON.stringify(kapali).includes('Adres'), false);
  assert.equal(kapali.olcumler[0].id, 'g1-1');
  const acik = gonderiDogrula({ ...g, adYayimla: true, not: 'bkz https://spam.example/x [a](b)' }, 'g1');
  assert.equal(/[<>]/.test(acik.gozlemci), false);
  assert.equal(/spam|\[/.test(acik.not), false);
});

test('gönderi: SQM değeri istemciden alınmaz, okumalardan hesaplanır', () => {
  const g = sqmOku(oku('bildirim.txt'));
  g.olcumler[0].sqm = 15;
  assert.equal(gonderiDogrula(g, 'g').olcumler[0].sqm, 21.2);
});

test('gönderi: geçersiz veri reddedilir', () => {
  const boz = [
    (g) => (g.olcumler = []),
    (g) => (g.olcumler[0].enlem = '39'),
    (g) => (g.olcumler[0].tarih = '2099-01-01'),
    (g) => (g.olcumler[0].okumalar = []),
    (g) => (g.olcumler[0].okumalar[0] = ['21:00', null]),
    (g) => (g.olcumler[0] = null),
  ];
  for (const b of boz) {
    const g = sqmOku(oku('unihedron.txt'));
    b(g);
    assert.throws(() => gonderiDogrula(g, 'g'));
  }
  assert.throws(() => gonderiDogrula(null, 'g'));
});

test('renk sınıfları', () => {
  assert.deepEqual([22, 21.9, 21.7, 21.3, 20.5, 19.5, 18.38, 17].map(sinifNo), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('depodaki bütün ölçümler geçerli ve kimlikler tekil', () => {
  const k = new URL('../data/olcumler/', import.meta.url);
  const ids = new Set();
  for (const f of readdirSync(k, { recursive: true }).filter((x) => x.endsWith('.json'))) {
    const d = JSON.parse(readFileSync(new URL(f.replaceAll('\\', '/'), k), 'utf8'));
    for (const o of Array.isArray(d) ? d : d.olcumler) {
      assert.ok(!ids.has(o.id), `tekrarlanan kimlik ${o.id}`);
      ids.add(o.id);
      assert.ok(o.sqm > 10 && o.sqm < 23 && o.enlem > 35 && o.enlem < 43 && o.boylam > 25 && o.boylam < 46, `${f}: ${o.id}`);
    }
  }
  assert.ok(ids.size >= 817);
});
