import { olcumler } from '../../lib/olcumler.js';
const alanlar = ['id', 'tur', 'tarih', 'sqm', 'enlem', 'boylam', 'adet'];
export const GET = () =>
  new Response('\ufeff' + [alanlar.join(','), ...olcumler.map((o) => alanlar.map((a) => o[a] ?? '').join(','))].join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
