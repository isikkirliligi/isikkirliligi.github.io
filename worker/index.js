// SQM ölçümü gönderme hizmeti (Cloudflare Worker).
// Gönderiyi denetler ve depoda onay bekleyen bir değişiklik isteği (pull request) açar. Hiçbir şeyi kendisi yayımlamaz.
import { gonderiDogrula } from '../src/lib/gonderi.js';

const EN_BUYUK = 1024 * 1024;
const API = 'https://api.github.com';

class Hata extends Error {
  constructor(kod, mesaj) { super(mesaj); this.kod = kod; }
}

const b64url = (v) => {
  const b = typeof v === 'string' ? new TextEncoder().encode(v) : new Uint8Array(v);
  let s = '';
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const b64 = (metin) => {
  const d = b64url(metin).replace(/-/g, '+').replace(/_/g, '/');
  return d + '='.repeat((4 - (d.length % 4)) % 4);
};

// GitHub anahtarı PKCS#1 verir, WebCrypto PKCS#8 ister. Gerekirse sarar.
export function anahtarCoz(pem) {
  const ham = Uint8Array.from(atob(pem.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s/g, '')), (c) => c.charCodeAt(0));
  if (!/BEGIN RSA PRIVATE KEY/.test(pem)) return ham;
  const uzunluk = (n) => (n < 128 ? [n] : n < 256 ? [0x81, n] : [0x82, n >> 8, n & 255]);
  const sar = (etiket, ic) => [etiket, ...uzunluk(ic.length), ...ic];
  const rsa = [0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00];
  return new Uint8Array(sar(0x30, [0x02, 0x01, 0x00, ...rsa, ...sar(0x04, [...ham])]));
}

export async function uygulamaJwt(kimlik, pem, simdi = Date.now()) {
  const anahtar = await crypto.subtle.importKey('pkcs8', anahtarCoz(pem), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const t = Math.floor(simdi / 1000);
  const govde = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify({ iat: t - 60, exp: t + 540, iss: kimlik }))}`;
  return `${govde}.${b64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', anahtar, new TextEncoder().encode(govde)))}`;
}

async function github(yol, jeton, yontem = 'GET', veri) {
  const c = await fetch(API + yol, {
    method: yontem,
    headers: {
      Authorization: `Bearer ${jeton}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'olcum-gonder',
      ...(veri && { 'Content-Type': 'application/json' }),
    },
    body: veri && JSON.stringify(veri),
  });
  if (!c.ok) throw new Error(`GitHub ${yontem} ${yol}: ${c.status}`);
  return c.status === 204 ? null : c.json();
}

async function insanMi(jeton, ip, env) {
  if (typeof jeton !== 'string' || !jeton || jeton.length > 2048) return false;
  const c = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_GIZLI, response: jeton, remoteip: ip }),
  });
  return (await c.json()).success === true;
}

const tr = (n) => String(n).replace('.', ',');

export function istekMetni(g) {
  const satirlar = g.olcumler.slice(0, 50).map((o) =>
    `| ${o.tarih.split('-').reverse().join('.')} | ${tr(o.sqm)} | ${o.adet} | [${o.enlem}, ${o.boylam}](https://www.openstreetmap.org/?mlat=${o.enlem}&mlon=${o.boylam}#map=12/${o.enlem}/${o.boylam}) |`);
  return [
    'Siteden yeni SQM ölçümü gönderildi.',
    '',
    '- **Onaylamak için:** aşağıdaki "Merge pull request" düğmesine basın. Birkaç dakika içinde haritada görünür.',
    '- **Reddetmek için:** "Close pull request" düğmesine basın. Haritaya eklenmez.',
    '',
    `Gözlemci: ${g.gozlemci ?? 'belirtilmedi'}`,
    ...(g.not ? [`Not: ${g.not}`] : []),
    '',
    '| Tarih | SQM (ortanca) | Okuma | Konum |',
    '|---|---|---|---|',
    ...satirlar,
    ...(g.olcumler.length > 50 ? ['', `ve ${g.olcumler.length - 50} ölçüm daha`] : []),
  ].join('\n');
}

async function istekAc(g, kimlik, env) {
  const depo = `/repos/${env.DEPO}`;
  const jwt = await uygulamaJwt(env.UYGULAMA_KIMLIGI, env.UYGULAMA_ANAHTARI);
  const { token } = await github(`/app/installations/${env.KURULUM_KIMLIGI}/access_tokens`, jwt, 'POST', {
    repositories: [env.DEPO.split('/')[1]],
    permissions: { contents: 'write', pull_requests: 'write' },
  });
  const dal = `olcum/${kimlik}`;
  const { object } = await github(`${depo}/git/ref/heads/main`, token);
  await github(`${depo}/git/refs`, token, 'POST', { ref: `refs/heads/${dal}`, sha: object.sha });
  try {
    const n = g.olcumler.length;
    await github(`${depo}/contents/data/olcumler/gonderiler/${kimlik}.json`, token, 'PUT', {
      message: `Ölçüm gönderisi ${kimlik}`,
      content: b64(JSON.stringify(g) + '\n'),
      branch: dal,
    });
    await github(`${depo}/pulls`, token, 'POST', { title: `Onay bekleyen SQM ölçümü: ${n} nokta (${kimlik})`, head: dal, base: 'main', body: istekMetni(g) });
  } catch (h) {
    await github(`${depo}/git/refs/heads/${dal}`, token, 'DELETE').catch(() => {});
    throw h;
  }
}

async function govdeOku(istek) {
  if (Number(istek.headers.get('Content-Length')) > EN_BUYUK) throw new Hata(413, 'Gönderi çok büyük');
  const metin = await istek.text();
  if (metin.length > EN_BUYUK) throw new Hata(413, 'Gönderi çok büyük');
  try { return JSON.parse(metin); } catch { throw new Hata(400, 'Gönderi okunamadı'); }
}

export default {
  async fetch(istek, env) {
    const kaynak = istek.headers.get('Origin') ?? '';
    const izinli = env.IZINLI_SITELER.split(',').includes(kaynak);
    const baslik = { Vary: 'Origin', ...(izinli && { 'Access-Control-Allow-Origin': kaynak }) };
    const yanit = (kod, veri) => Response.json(veri, { status: kod, headers: baslik });
    if (!izinli) return yanit(403, { hata: 'Bu adresten gönderim yapılamaz' });
    if (istek.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...baslik, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    }
    if (istek.method !== 'POST') return yanit(405, { hata: 'Yalnızca POST kabul edilir' });
    try {
      const ip = istek.headers.get('CF-Connecting-IP') ?? '';
      if (!(await env.HIZ_SINIRI.limit({ key: ip })).success) throw new Hata(429, 'Çok sık gönderim yapıldı. Bir dakika sonra yeniden deneyin.');
      const veri = await govdeOku(istek);
      if (!(await insanMi(veri?.jeton, ip, env))) throw new Hata(403, 'İnsan doğrulaması geçmedi. Sayfayı yenileyip yeniden deneyin.');
      const simdi = new Date();
      const kimlik = `${simdi.toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 8)}`;
      let g;
      try { g = gonderiDogrula(veri, kimlik, simdi); } catch (h) { throw new Hata(400, h.message); }
      await istekAc(g, kimlik, env);
      return yanit(201, { kimlik });
    } catch (h) {
      if (h instanceof Hata) return yanit(h.kod, { hata: h.message });
      console.error(h.message);
      return yanit(502, { hata: 'Hizmette geçici bir sorun var. Daha sonra yeniden deneyin.' });
    }
  },
};
