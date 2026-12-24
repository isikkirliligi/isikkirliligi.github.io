# isikkirliligi.org

Türkiye’de ışık kirliliğini engelleme çalışmalarını toplayan sitenin kaynağı. Site [Astro](https://astro.build) ile derlenir ve GitHub Pages üzerinde yayımlanır. Sunucu ve veritabanı yoktur.

- **Ölçüm göndermek:** sitedeki [ölçüm gönderme sayfası](https://isikkirliligi.github.io/olcum-gonder/). GitHub hesabı gerekmez.
- **Yazı eklemek ve siteyi yönetmek:** [yönetici kılavuzu](docs/yonetici.md)
- **Kod ya da düzeltme katkısı:** [katkı kuralları](KATKI.md) ve [geliştirici kılavuzu](docs/gelistirici.md)

## Hızlı başlangıç

Node.js 22.12 ya da üstü gerekir.

```sh
npm install
npm run dev
```

Site `http://localhost:4321` adresinde açılır.

## Klasörler

| Klasör | İçerik |
|---|---|
| `src/content/` | Yazılar, belge listesi, görseller, videolar |
| `data/olcumler/` | SQM ölçümleri. Onaylanan gönderiler `gonderiler/` altına eklenir |
| `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/` | Sayfalar ve tasarım |
| `src/lib/` | SQM dosyası okuyucusu, renk ölçeği, harita |
| `public/` | Olduğu gibi yayımlanan dosyalar. `public/yonetim/` yönetim panelidir |
| `worker/` | Ölçüm gönderme hizmeti (Cloudflare Worker) |
| `tests/`, `scripts/` | Testler ve yayın denetimi |
| `docs/` | Kılavuzlar |
