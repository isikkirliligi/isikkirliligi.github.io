# Yönetici kılavuzu

## Panele giriş

Panel adresi: <https://isikkirliligi.github.io/yonetim/>

İlk girişte bir GitHub erişim anahtarı gerekir:

1. Panelde **Sign In Using Access Token** düğmesine basın ve açılan penceredeki bağlantıyla GitHub’ın anahtar sayfasına gidin.
2. Anahtarı şöyle ayarlayın: **Resource owner** `isikkirliligi`, **Repository access** yalnızca `isikkirliligi.github.io`, **Contents** izni *Read and write*. Bir bitiş tarihi seçin.
3. Anahtarı kopyalayıp panele yapıştırın.

Anahtar yalnızca o tarayıcıda saklanır. Kimseyle paylaşmayın, ortak bilgisayarda kullanmayın. Kaybolursa GitHub’da silip yenisini oluşturun.

## Yazı eklemek

1. **Yazılar** bölümünde yeni yazı açın.
2. Başlık, kısa özet ve bölümü doldurun. Haberlerde tarih de girin.
3. Metni yazın, gerekirse kart görseli ekleyin.
4. Yazı bitmediyse **Taslak** seçeneğini açık bırakın.
5. Kaydedin. Yazı birkaç dakika içinde sitede görünür.

Taslaklar sitede görünmez ama depo herkese açık olduğu için GitHub’da okunabilir. Gizli kalması gereken bir metni panele yazmayın.

Yayımlanmış bir yazının başlığını değiştirmek adresini değiştirmez.

## Belge eklemek

**Belgeler** bölümünde yeni belge açın. PDF yükleyin ya da `https://` ile başlayan bir bağlantı verin. Yalnızca yayımlama hakkı sizde olan dosyaları yükleyin.

## Gelen ölçümleri onaylamak

1. Yeni ölçüm gelince GitHub bildirim gönderir. Bekleyenler [değişiklik istekleri](https://github.com/isikkirliligi/isikkirliligi.github.io/pulls) sayfasındadır.
2. Tablodaki tarih, SQM değeri ve konum bağlantısını denetleyin. Altta "derle" denetimi yeşil olmalı.
3. **Onay:** "Merge pull request". Ölçüm birkaç dakika içinde haritada görünür.
4. **Ret:** "Close pull request". Haritaya eklenmez.

Onaylanmış bir ölçümü kaldırmak için `data/olcumler/gonderiler/` altındaki dosyasını GitHub’da silin.

## Bir şey ters giderse

- Son değişiklik sitede görünmüyorsa [Actions](https://github.com/isikkirliligi/isikkirliligi.github.io/actions) sayfasına bakın. Kırmızı çalışma varsa site eski hâliyle yayında kalır.
- Her değişiklik geçmişte saklanır. GitHub’da ilgili değişikliği açıp geri alabilirsiniz.
