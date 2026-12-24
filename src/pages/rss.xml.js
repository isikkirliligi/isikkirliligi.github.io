import { getCollection } from 'astro:content';
import { yaziAdresi } from '../lib/yazi';

const kacir = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET({ site }) {
  const yazilar = (await getCollection('yazilar', (y) => !y.data.taslak && y.data.tarih)).sort((a, b) => b.data.tarih - a.data.tarih).slice(0, 30);
  const ogeler = yazilar
    .map((y) => {
      const u = new URL(yaziAdresi(y), site);
      return `<item><title>${kacir(y.data.baslik)}</title><link>${u}</link><guid>${u}</guid><description>${kacir(y.data.ozet)}</description><pubDate>${y.data.tarih.toUTCString()}</pubDate></item>`;
    })
    .join('');
  const govde = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>isikkirliligi.org</title><link>${site}</link><description>Türkiye’de ışık kirliliğini engelleme çalışmaları</description><language>tr</language>${ogeler}</channel></rss>`;
  return new Response(govde, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
