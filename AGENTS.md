# Paket kuralları

## Kapsam

Motor, yetişkinlerin kendi bildirdiği bağlamsal tercihleri değerlendirir.
Bilimsel olarak kesin kimlik veya tanı iddiası eklemeyin.
Birden fazla rolü ve belirsizliği koruyun.
Kural sonucunu psikolojik geçerlikle karıştırmayın.

## Form

Her form için ayrı motor oluşturun.
İş kurallarının tek kaynağı `dedect.ts` dosyasıdır.
Form, `Snapshot.answers` kopyasını kullanır.
Ayrı bir yanıt deposu oluşturmayın.
Yanıtları ağ, tarayıcı depolaması veya günlük dosyalarına yazmayın.
Yeni soru için ayrıca “İleri” düğmesi eklemeyin.
Radio alanlarında ok tuşlarını gönderim saymayın.
Metinleri DOM üzerinde `textContent` ile ekleyin.
Motor yanıtı değişince soruları ve sonucu birlikte güncelleyin.

## Arayüz

Önce 320 CSS px görünümünü koruyun.
Outfit, varsayılan yazı tipidir.
Gövde 16 CSS px, diğer okunabilir metinler en az 14 CSS px olmalıdır.
Değerleri `form/styles.css` içindeki semantik tokenlardan alın.
Tek yerleşim, bütün giriş türleri için ortak mantık kullanır.
Farklı cihazlar için ayrı kaynak paketi yoktur.

Çevreleyen odak halkası normal temalarda yasaktır.
Görünür klavye odağı alt çizgiyle gösterilir.
Yalnız Tab ve Shift+Tab klavye modunu açar.
İşaretçi veya dokunma görsel modu kapatır.
Zorlanmış renklerde klavye odağı için 2px CanvasText çerçevesi kullanılır.
Odak, seçili yanıttan farklı görünmelidir.

Normal hareket süresi 180ms olarak tanımlıdır.
Eğri `cubic-bezier(.65, 0, .35, 1)` olarak tanımlıdır.
Geçişler temel durumda tanımlanır.
Böylece giriş ve çıkış aynı süreyi kullanır.
Azaltılmış hareket isteğinde süre sıfırlanır.
Yanıt, ARIA ve odak güncellemeleri animasyon beklemez.

## Kullanıcı kararı: testsiz ve anında yayın

Kullanıcı bu kararı 11 Aralık 2026 Cuma günü verdi.
Kullanıcı istemedikçe hiçbir test çalıştırmayın.
Başka ajanlara da test yaptırmayın.
Her değişikliği hemen derleyin ve yayımlayın.
Derleme komutu `npm run build` komutudur.
Bu karar aşağıdaki doğrulama bölümünün önüne geçer.

## Doğrulama

Anlamlı davranış değişikliğinde önce başarısız regresyon testi yazın.
Sonra uygulamayı değiştirin ve testi tekrar çalıştırın.
Bağımsız UI incelemesi yapın.

```sh
npm ci --ignore-scripts
npm run verify
npm run build
npm run test:ui
```

Tarayıcı testleri gerçek Chrome ve mevcut WebKit motorunu kullanır.
WebKit sonucunu Safari sonucu olarak sunmayın.
Firefox'u kullanıcı istemedikçe çalıştırmayın.
Yeni tarayıcıyı sessizce kurmayın.
Formdan kaynaklanan hataları düzeltin.
Başarısız testleri geçerli saymak için kontrolleri zayıflatmayın.

## Teslim bütçesi

Tek HTML dosyasının sıkıştırılmamış boyutu en çok 200.000 bayt olmalıdır.
Kullanıcı oyun ve slayt eklemelerini istedi. Bu yüzden sınır 11 Aralık 2026 Cuma günü 200.000 bayta çıktı.
Bu sınır gömülü yazı tiplerini, JavaScript'i ve CSS'i kapsar.
İlk açılış ve yanıt akışında dış ağ isteği olmamalıdır.
Ölçüm, boş önbellekle tek dosya üzerinde yapılır.
Tarayıcı, işletim sistemi ve görünüm kanıtını kaydedin.
Gerçek cihaz, ekran okuyucu ve CI sınırlarını açıkça belirtin.

## İkinci sürümün veri sözleşmesi

Form ifadeleri Evet ve Hayır ile sorar.
Evet 3 puan, Hayır 1 puan sayılır.
Bu karar kullanıcının 11 Aralık 2026 Cuma günkü isteğidir.

Yeni form `DiscoveryEngine` kullanır.
`DedectEngine` yalnız ilk sürümün uyumluluk API'sidir.
Soru bankası `role-model.ts` dosyasında tutulur.
Model verisi derin salt okunur ve çalışma zamanında dondurulmuş olmalıdır.
Hayal ve gerçek istek profilleri birbirine aktarılmaz.
Boş, belirsiz ve atlanan yanıtlar sıfır sayılmaz.
Erken durma bütün sayısal tamamlamalar aynı sınıfı verdiğinde uygulanır.
İlgili veri değişince birleşim onayını ve kişisel ad seçimini temizleyin.
Eşikleri değiştirmek model sürümünü değiştirmeyi gerektirir.
Eşikleri doğrulanmış psikolojik sınır diye sunmayın.
Derleme `soru-bankasi.json` dosyasını aynı kaynaktan üretir.

## Claude verilerinin kullanımı

Soru havuzu 19 boyutta 57 özgün ifade içerir.
Aidiyetin iki yönü ayrı değerlendirilir.
Master / Owner için yetki, karşı aidiyet ve birleşim onayı gerekir.
Bu rol ilk 13 hedefin dışındaki ek seçenektir.
İsteğe bağlı nedenler rol puanını ve soru sırasını değiştirmez.
Birden fazla neden seçilebilir. Nedenlerden rol veya kişilik çıkarılmaz.
İlgili yanıt veya birleşim onayı değişirse nedenleri de temizleyin.
Hayal ve gerçek istek için nedenleri ayrı tutun.
İş yeri davranışlarını mahrem rolün kanıtı saymayın.
Kaynak kopyasını bağımsız bilimsel doğrulama diye sunmayın.

## Yayın kararı

Kullanıcı GitHub üzerinde test çalıştırılmamasını istedi.
GitHub test iş akışı eklemeyin.
Pages yayını hazır `docs/index.html` dosyasını kullanır.
Yayın kaynağı `main` dalındaki `/docs` klasörüdür.
Yerel kontroller korunur.
Kaynak değişince `npm run build` çalıştırın.
Derleme `form.html`, `docs/index.html` ve `docs/sw.js` dosyalarını yazar.
Depo MIT lisansı ile yayımlanır.

## İnternetsiz kullanım

`docs/sw.js` sayfa dosyasını cihaza kaydeder.
Sayfa sonra internetsiz açılır.
Hizmet işçisi yanıtları kaydetmez.
Sayfa değişince eski kayıt silinir.

## İkonlar

İkonlar Phosphor Icons setindendir. Set MIT lisansı ile yayımlanır.
`form/icons.ts` dosyası bu setten üretilir.

## Oyunlaştırma sınırı

Tema yalnız yetişkinlerin gönüllü bakım ve rol oyunu bağlamını kapsar.
Keşif ilerlemesi karar motoruna veri göndermez.
Belirli rol, yüksek puan veya kimlik seçimi ödüllendirilmez.
Belirsiz ve atlanan yanıtlar diğer yanıtlarla eşit sayılır.
Aynı yanıtı tekrarlamak ilerlemeyi artırmaz.
İlerleme mevcut yanıtlardan hesaplanır. Ayrı depo veya ağ kaydı tutulmaz.
İfade turunun bitmesi kesin rol veya eksiksiz kanıt anlamına gelmez.
Birleşim ve açıklama soruları varken son rozet açılmaz.
Yıldız, seviye ve sıradaki rozet yalnız ele alınan ifade sayısından gelir.

## Uyarlanan teslim ve oyun efektleri

Kullanıcı 11 Aralık 2026 Cuma günü önce 320 px düzenini ve uyarlanan teslimi istedi.

- Soru kartı önce 320 px için kurulur. Düğmelerin üstünde ve altında boş alan kalmaz.
- Oyun efektleri `docs/fx.js` dosyasındadır. Kaynak `form/fx/fx.ts` dosyasıdır.
- Sayfa bu dosyayı yalnız iki koşulda indirir: cihaz hareketi azaltmak istemiyor ve veri tasarrufu kapalı.
- Dosya inmezse form aynı biçimde çalışır. Bitiş ekranı efektsiz de görünür.
- Efektler yanıt değerini bilmez. Efektler yalnız ilerleme olayını alır.

## Oyun kütüphaneleri

Kullanıcı 11 Aralık 2026 Cuma günü zengin oyun kütüphaneleri istedi. Bu kütüphaneler kullanılır:

| Kütüphane | Sürüm | Lisans | Görevi |
| --- | --- | --- | --- |
| anime.js | 5.0.1 | MIT | Zaman çizelgeleri ve sıralı animasyonlar |
| canvas-confetti | 1.9.4 | ISC | Konfeti ve havai fişek |
| tsParticles | 4.6.0 | MIT | Arka plan yıldızları |
| ZzFX | 1.4.0 | MIT | Kodla üretilen oyun sesleri |

- Kütüphaneler ana sayfaya girmez. `docs/fx.js` ve `docs/fx-bg.js` dosyalarına girer.
- `docs/fx-bg.js` yalnız en az 4 çekirdekli cihazda iner. Bu bilgi yoksa dosya inmez.
- Animasyon eğrisi ve süresi CSS hareket tokenlarından okunur.
- Ses kapalı başlar. Kişi sağ alttaki "Ses kapalı" düğmesiyle sesi açar.
- Lisans metinleri derlenen dosyaların sonunda durur.

## Küçük Uzay konsolu ve hazır arka kart

Kullanıcı 12 Aralık 2026 Cumartesi günü iki şey istedi. Birincisi "little space" temalı gerçek bir oyun çerçevesidir. İkincisi arka kartın boş görünmemesidir.

- Soru ekranı ve bitiş ekranı "Küçük Uzay" oyun konsolunun içinde durur. Kod `form/view/toy.ts` dosyasındadır.
- Konsoldaki ışık, ızgara ve çıkartmalar süstür. Bunlar düğme değildir. Sahte düğme eklemeyin.
- Arka kart sıradaki soruyu bulanık gösterir. `FormViewModel.preview` motorun kopyasını kurar. Gerçek motor değişmez.
- Ön kart sürüklendikçe arka kart netleşir. Sağ "Evet" sonrasını, sol "Hayır" sonrasını gösterir.
