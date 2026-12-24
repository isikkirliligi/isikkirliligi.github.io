import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const bosIseYok = (v: unknown) => (v === '' || v === null ? undefined : v);
const metin = z.preprocess(bosIseYok, z.string().optional());
const adres = z.preprocess(bosIseYok, z.string().regex(/^(https:\/\/|\/)/).optional());

const yazilar = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/yazilar' }),
  schema: z.object({
    baslik: z.string(),
    ozet: z.string(),
    kategori: z.enum(['isik-kirliligi', 'tike', 'haber']),
    sira: z.number().default(100),
    tarih: z.preprocess(bosIseYok, z.coerce.date().optional()),
    yazar: metin,
    gorsel: adres,
    gorselAciklama: metin,
    taslak: z.boolean().default(false),
  }),
});

const belgeler = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/belgeler' }),
  schema: z
    .object({
      baslik: z.string(),
      tur: z.enum(['kitap', 'makale', 'dergi', 'bildiri', 'sunum', 'mevzuat', 'brosur', 'duyuru']),
      yazar: metin,
      yayin: metin,
      yil: z.preprocess(bosIseYok, z.number().int().optional()),
      aciklama: metin,
      dosya: adres,
      baglanti: adres,
      sira: z.number().default(100),
    })
    .refine((b) => b.dosya || b.baglanti, 'Belge için dosya ya da bağlantı gerekli'),
});

const galeri = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/galeri' }),
  schema: z.object({ baslik: z.string(), gorsel: z.string(), kaynak: metin, sira: z.number().default(100) }),
});

const videolar = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/videolar' }),
  schema: z.object({ baslik: z.string(), youtube: z.string().regex(/^[\w-]{11}$/), sira: z.number().default(100) }),
});

export const collections = { yazilar, belgeler, galeri, videolar };
