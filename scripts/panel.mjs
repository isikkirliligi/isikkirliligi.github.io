// Sveltia CMS dosyalarını paketten public/yonetim/cms içine kopyalar. Panel böylece dış bir CDN'e bağlı kalmaz.
import { cpSync, rmSync } from 'node:fs';

const hedef = 'public/yonetim/cms';
rmSync(hedef, { recursive: true, force: true });
cpSync('node_modules/@sveltia/cms/dist', hedef, { recursive: true, filter: (y) => !/\.(map|mjs)$/.test(y) });
