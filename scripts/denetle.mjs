// Derlenen siteyi denetler: kırık iç bağlantı, eksik alt metni, spam sözcükleri, yayımlanmaması gereken dosyalar.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const kok = 'dist';
const hatalar = [];
const dosyalar = readdirSync(kok, { recursive: true }).map(String).filter((f) => statSync(join(kok, f)).isFile());
const varMi = (y) => {
  const p = join(kok, decodeURIComponent(y));
  return existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html')));
};
let bag = 0;
for (const f of dosyalar) {
  if (/\.(sql|php|zip|gz|env)$|FTPerisim|sunucueri/i.test(f)) hatalar.push(`${f}: yayımlanmamalı`);
  if (!f.endsWith('.html') || f.startsWith('yonetim')) continue;
  const h = readFileSync(join(kok, f), 'utf8');
  if (/\b(porn|xxx|viagra|casino)/i.test(h)) hatalar.push(`${f}: spam sözcüğü`);
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt[=\s>]/.test(m[0])) hatalar.push(`${f}: alt metni yok: ${m[0].slice(0, 80)}`);
  for (const m of h.matchAll(/(?:href|src)="(\/[^"/][^"#?]*)/g)) {
    bag++;
    if (!varMi(m[1])) hatalar.push(`${f}: kırık bağlantı ${m[1]}`);
  }
}
console.log(`${dosyalar.length} dosya, ${bag} iç bağlantı denetlendi`);
if (hatalar.length) {
  console.error([...new Set(hatalar)].join('\n'));
  process.exit(1);
}
console.log('Sorun yok');
