import type { CollectionEntry } from 'astro:content';

export const KATEGORILER = {
  'isik-kirliligi': { ad: 'Işık kirliliği', adres: '/isik-kirliligi/' },
  tike: { ad: 'TİKE projesi', adres: '/tike/' },
  haber: { ad: 'Haberler', adres: '/haberler/' },
} as const;

export const yaziAdresi = (y: CollectionEntry<'yazilar'>) => `${KATEGORILER[y.data.kategori].adres}${y.id}/`;
export const tarihYaz = (d: Date) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'UTC' }).format(d);
export const BELGE_TURLERI: Record<string, string> = {
  kitap: 'Kitap', makale: 'Makale', dergi: 'Dergi ve gazete yazısı', bildiri: 'Bildiri', sunum: 'Sunum', mevzuat: 'Mevzuat', brosur: 'Broşür', duyuru: 'Duyuru',
};
