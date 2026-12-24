import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import worker, { uygulamaJwt, istekMetni } from './index.js';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = (type) => privateKey.export({ type, format: 'pem' });
const SITE = 'https://isikkirliligi.github.io';
const veri = {
  jeton: 'x', adYayimla: true, ad: 'Ayşe <b>@biri</b>', not: 'Işıklı yol',
  olcumler: [{ tarih: '2026-12-20', enlem: 39.7667, boylam: 30.5256, okumalar: [['21:00', 19.41], ['21:05', 19.45]] }],
};

function kur({ insan = true, bozuk = '', hiz = true } = {}) {
  const cagri = [];
  globalThis.fetch = async (adres, a = {}) => {
    const c = { yontem: a.method ?? 'GET', adres: String(adres), veri: a.body && JSON.parse(a.body) };
    cagri.push(c);
    if (c.adres.includes('siteverify')) return Response.json({ success: insan });
    if (bozuk && c.adres.endsWith(bozuk)) return Response.json({}, { status: 500 });
    if (c.yontem === 'DELETE') return new Response(null, { status: 204 });
    return Response.json({ token: 't', object: { sha: 'abc' } });
  };
  const env = {
    DEPO: 'isikkirliligi/isikkirliligi.github.io', IZINLI_SITELER: `${SITE},https://www.isikkirliligi.org`, TURNSTILE_GIZLI: 's',
    UYGULAMA_KIMLIGI: '1', KURULUM_KIMLIGI: '2', UYGULAMA_ANAHTARI: pem('pkcs1'), HIZ_SINIRI: { limit: async () => ({ success: hiz }) },
  };
  const gonder = (v = veri, { kaynak = SITE, method = 'POST' } = {}) =>
    worker.fetch(new Request('https://w.test/', { method, headers: { Origin: kaynak }, ...(method === 'POST' && { body: typeof v === 'string' ? v : JSON.stringify(v) }) }), env);
  return { cagri, gonder };
}

test('JWT iki anahtar biçimiyle de geçerli imzalanır', async () => {
  for (const b of ['pkcs1', 'pkcs8']) {
    const [x, y, imza] = (await uygulamaJwt('1', pem(b))).split('.');
    assert.ok(createVerify('RSA-SHA256').update(`${x}.${y}`).verify(publicKey, Buffer.from(imza, 'base64url')));
  }
});

test('geçerli gönderi yalnızca yeni dala yazar ve onay isteği açar', async () => {
  const { cagri, gonder } = kur();
  const c = await gonder();
  assert.equal(c.status, 201);
  assert.equal(c.headers.get('Access-Control-Allow-Origin'), SITE);
  const { kimlik } = await c.json();
  const put = cagri.find((k) => k.yontem === 'PUT');
  assert.equal(put.veri.branch, `olcum/${kimlik}`);
  assert.ok(put.adres.endsWith(`/data/olcumler/gonderiler/${kimlik}.json`));
  const dosya = JSON.parse(Buffer.from(put.veri.content, 'base64').toString('utf8'));
  assert.equal(dosya.not, 'Işıklı yol');
  assert.equal(dosya.olcumler[0].sqm, 19.43);
  assert.doesNotMatch(dosya.gozlemci, /[<>@]/);
  const pr = cagri.find((k) => k.adres.endsWith('/pulls'));
  assert.equal(pr.veri.base, 'main');
});

test('izinsiz site, doğrulanmamış kişi, sık gönderim ve bozuk veri reddedilir', async () => {
  assert.equal((await kur().gonder(veri, { kaynak: 'https://kotu.example' })).status, 403);
  assert.equal((await kur({ insan: false }).gonder()).status, 403);
  assert.equal((await kur({ hiz: false }).gonder()).status, 429);
  assert.equal((await kur().gonder('{')).status, 400);
  assert.equal((await kur().gonder({ jeton: 'x', olcumler: [] })).status, 400);
  assert.equal((await kur().gonder('"' + 'a'.repeat(1100000) + '"')).status, 413);
  assert.equal((await kur().gonder(null, { method: 'GET' })).status, 405);
  assert.equal((await kur().gonder(null, { method: 'OPTIONS' })).status, 204);
});

test('reddedilen gönderi GitHub’a hiç ulaşmaz', async () => {
  const { cagri, gonder } = kur({ insan: false });
  await gonder();
  assert.ok(!cagri.some((k) => k.adres.includes('api.github.com')));
});

test('istek açılamazsa dal silinir ve genel bir hata döner', async () => {
  const { cagri, gonder } = kur({ bozuk: '/pulls' });
  const c = await gonder();
  assert.equal(c.status, 502);
  assert.ok(cagri.some((k) => k.yontem === 'DELETE' && k.adres.includes('/git/refs/heads/olcum/')));
  assert.doesNotMatch((await c.json()).hata, /GitHub/);
});

test('istek metni çok sayıda ölçümde kısaltılır', () => {
  const o = { tarih: '2026-12-20', sqm: 19.4, adet: 1, enlem: 39, boylam: 30 };
  assert.match(istekMetni({ olcumler: Array(60).fill(o) }), /ve 10 ölçüm daha/);
});
