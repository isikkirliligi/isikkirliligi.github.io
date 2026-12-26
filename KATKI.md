# Katkı kuralları

## Ölçüm

Ölçümleri [siteden](https://isikkirliligi.github.io/olcum-gonder/) gönderin, dosyaları elle eklemeyin. Cihaz çıktısını değiştirmeyin. Her gönderi, yönetici onayladıktan sonra haritada görünür.

## Yazı ve belge

- Açık, kısa cümleler kullanın. Sayısal bilgilerin kaynağını yazın.
- Yalnızca yayımlama hakkı sizde olan metin, görsel ve dosyaları ekleyin. Görselin kaynağını belirtin.
- Telefon, adres gibi kişisel bilgileri eklemeyin. Depo herkese açıktır ve geçmişi silinmez.
- Görseller en çok 1600 piksel genişlikte ve tercihen WebP olsun.

## Kod

1. Büyük bir değişiklikten önce konu (issue) açıp ne yapmak istediğinizi yazın.
2. Depoyu çatallayın, `main` üzerinden bir dal açın.
3. Değişikliği küçük tutun, bir istekte tek iş yapın.
4. Göndermeden önce şunları çalıştırın:

   ```sh
   npm test
   npm run build
   npm run denetle
   ```

5. Değişiklik isteğinde (pull request) neyi, neden değiştirdiğinizi yazın. Görünüm değiştiyse masaüstü ve telefon görüntüsü ekleyin.

Uyulacak ilkeler:

- Dosya, sınıf ve değişken adları Türkçedir. Kodda Türkçe harf kullanılmaz (`olcum`, `gonder`).
- Yeni paket eklemeden önce konu açın. Site hızlı ve küçük kalmalı.
- Ana içerik JavaScript olmadan okunabilmeli.
- Her görselin açıklaması olmalı, sayfalar klavyeyle kullanılabilmeli, yazılar beyaz zeminde rahat okunmalı.
- SQM okuyucusunda ya da ölçüm hizmetinde yapılan değişiklik testle gelmeli.
- Parola, anahtar ve erişim bilgisi hiçbir dosyaya yazılmaz.

## Güvenlik açığı

Açıkları konu açarak duyurmayın. Depodaki **Security** bölümünden "Report a vulnerability" ile özel olarak bildirin.
