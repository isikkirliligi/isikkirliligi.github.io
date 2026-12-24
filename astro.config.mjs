import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync, readFileSync } from 'node:fs';

// Alan adı geçişinde yalnızca bu satır ve public/CNAME değişir.
const site = 'https://isikkirliligi.github.io';

// Eski Joomla adreslerinin yeni karşılıkları.
const eski = new URL('./src/data/eski-adresler.json', import.meta.url);
const redirects = existsSync(eski) ? JSON.parse(readFileSync(eski, 'utf8')) : {};

export default defineConfig({
  site,
  redirects,
  integrations: [sitemap({ filter: (s) => !s.includes('/index.php/') && !s.includes('/yonetim') })],
});
