# Geliştirici kılavuzu

## Komutlar

| Komut | İş |
|---|---|
| `npm run dev` | Yerel site, `http://localhost:4321`. Panel: `/yonetim/index.html` |
| `npm test` | SQM okuyucusu, ölçüm verisi ve Worker testleri |
| `npm run build` | `dist/` klasörüne derleme |
| `npm run denetle` | Derlenen sitede kırık iç bağlantı, eksik görsel açıklaması ve spam denetimi |

`main` dalına giden her değişiklik `.github/workflows/yayin.yml` ile denetlenir ve yayımlanır. Değişiklik isteklerinde yalnızca denetim çalışır.

## İçerik

Alanlar `src/content.config.ts` içinde tanımlıdır. Bir alan eklerken `public/yonetim/config.yml` dosyasını da güncelleyin. Dosya adı sayfanın adresidir.

Eski Joomla adreslerinin yönlendirmeleri `src/data/eski-adresler.json` içindedir.

## Ölçümler

`data/olcumler/` altındaki bütün JSON dosyaları derlemede birleştirilir. Birleşik veri `/veri/olcumler.json` ve `/veri/olcumler.csv` adreslerinde yayımlanır.

Bir ölçümün alanları: `id`, `tur`, `tarih` (YYYY-AA-GG), `sqm`, `enlem`, `boylam`, isteğe bağlı `yukseklik`, `enAz`, `enCok`, `adet`, `okumalar`. Bir dosyadaki aynı konum ve güne ait okumalar tek ölçümde toplanır, `sqm` bunların ortancasıdır.

### Yeni gözlem türü eklemek

1. Yeni tür için bir `tur` değeri seçin, örneğin `ciplak-goz`.
2. `src/lib/sqm.js` yanına o türün okuyucusunu ve testini ekleyin.
3. `src/lib/gonderi.js` içinde türün alanlarını doğrulayın.
4. `src/pages/harita/index.astro` içinde türe ayrı bir katman verin.

## Ölçüm gönderme hizmeti

`worker/` klasöründeki Cloudflare Worker gönderiyi alır, Turnstile ile insan doğrulaması yapar, `src/lib/gonderi.js` ile veriyi yeniden denetler ve depoda bir değişiklik isteği açar. `main` dalına yazmaz.

### Kurulum (bir kez, organizasyon yöneticisi yapar)

1. **GitHub uygulaması:** organizasyon ayarlarında Developer settings > GitHub Apps > New GitHub App. Webhook kapalı, izinler: *Contents* ve *Pull requests* için Read and write. Uygulamayı yalnızca bu depoya kurun. App ID değerini, kurulum sayfasının adresindeki numarayı ve indirilen özel anahtarı (`.pem`) alın.
2. **Turnstile:** Cloudflare panelinde bir widget açın, site adlarını ekleyin. Site anahtarını ve gizli anahtarı alın.
3. `worker/wrangler.jsonc` içine `UYGULAMA_KIMLIGI` ve `KURULUM_KIMLIGI` değerlerini yazın. Bunlar gizli değildir.
4. Yayımlayın ve gizli değerleri girin:

   ```sh
   cd worker
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put TURNSTILE_GIZLI
   npx wrangler secret put UYGULAMA_ANAHTARI
   ```

   `UYGULAMA_ANAHTARI` olarak `.pem` dosyasının bütün metnini verin. PowerShell’de: `Get-Content anahtar.pem -Raw | npx wrangler secret put UYGULAMA_ANAHTARI`. Sonra dosyayı silin.
5. `src/data/ayarlar.json` içine Worker adresini (`gonderimAdresi`) ve Turnstile site anahtarını (`turnstileAnahtari`) yazın. Gönderme düğmesi ancak bundan sonra açılır.

## Alan adını değiştirmek

1. `astro.config.mjs` içindeki `site` değerini değiştirin.
2. Depo ayarlarında Pages > Custom domain alanına yeni adresi yazın.
3. `README.md`, `KATKI.md`, `docs/` içindeki adresleri ve Turnstile site adlarını güncelleyin. Worker’ın `IZINLI_SITELER` listesinde yeni adres olmalı.
