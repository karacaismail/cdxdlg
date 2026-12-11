# Rol modeli ve arayüz doğrulama kaydı

Kontroller 11 Aralık 2026 Cuma günü yapıldı.
Model sürümü `role-discovery/0.3.0` olarak güncellendi.
Arayüz 0.4 için 44 yerel kod testi geçti.
Chrome ve WebKit üzerinde toplam 54 tarayıcı vakası doğrulandı.
Her tarayıcıda 27 vaka vardır.
İlk koşuda 52 vaka geçti.
İki vaka belirsiz test seçicisi nedeniyle durdu.
Seçici düzeltildikten sonra bu iki vaka tekrar çalıştırıldı ve geçti.
Bu düzeltmede uygulama davranışı değiştirilmedi.
GitHub üzerinde test çalıştırılmadı.

## Sürümler

| Araç | Manifest | Lockfile | Gözlenen |
|---|---|---|---|
| Node.js | En az 24 | Uygulanmaz. | 24.21.0 |
| TypeScript | 5.9.3 | 5.9.3 | 5.9.3 |
| Biome | 2.3.8 | 2.3.8 | 2.3.8 |
| esbuild | 0.27.0 | 0.27.0 | 0.27.0 |
| Playwright | 1.65.1 | 1.65.1 | 1.65.1 |

İşletim sistemi macOS 26.5.1 olarak gözlendi.
Gerçek Chrome sürümü 158.0.8127.109 olarak gözlendi.
Safari uygulamasının sürümü 26.5 olarak gözlendi.
Otomatik WebKit motorunun sürüm kaydı 2388 idi.
WebKit sonuçları gerçek Safari sonucu sayılmadı.

## Çalıştırılan kapı

Çalışma dizini teslim paketinin `outputs` klasörüdür.

```sh
npm run verify
```

Bu komut şu sırayı çalıştırır:

1. TypeScript tip denetimi.
2. Biome biçim ve kod denetimi.
3. Motor testleri.
4. Tek HTML ve JSON soru bankası derlemesi.
5. Chrome ve WebKit tarayıcı testleri.

Derleme, HTML çıktısı 150.000 baytı aşarsa başarısız olur.
Bütçe gömülü Outfit dosyalarını da kapsar.
Gerçek çıktı boyutu `evidence/ui-verification.json` dosyasındadır.
Bu kapı yereldir.
Uzak CI çalıştırılmadı.

## Motor kapsamı

Yeni sürümün testleri şu durumları kapsar:

- 19 boyut, 57 ifade ve 13 hedef rol.
- Karşı aidiyet ve Master / Owner birleşim onayı.
- Birden fazla nedenin puanları ve soru sırasını değiştirmemesi.
- Nedenlerin bağlamlar ve roller arasında karışmaması.
- Eski nedenlerin ilgili veri veya birleşim değişince temizlenmesi.
- Boş, belirsiz ve reddedilen yanıtların sıfır sayılmaması.
- İki güçlü yanıttan sonra üçüncü yanıtın sonucu değiştirebilmesi.
- 125 sayısal üçlüde bağımsız beklenen sınıfla karşılaştırma.
- Atlanan ifade doldurulduğunda sınıfın korunması.
- Yetki yönleri ve etkinlik yönlerinin bağımsız korunması.
- Bakımdan tek başına Daddy Dom veya Little üretilmemesi.
- Daddy Dom için baba figürü ve birleşim onayı.
- Karşı etkinlik yönlerinden yanlış hedef rol üretilmemesi.
- Brat ve Obedient tarzlarının birlikte korunması.
- Hayal, gerçek istek ve deneyimin ayrılması.
- Veri değişince eski onay ve kişisel adın temizlenmesi.
- Konuyu kapatmanın düşük ilgi sayılmaması.
- Yanıt sırasının rol sonucunu değiştirmemesi.
- Bütün yanıtlar belirsizken sonlu akış ve boş öneri.
- Tam soru modunun atlanan ifadeleri açması.
- Geçersiz olayların veriyi değiştirmeden reddedilmesi.
- Motor kopyalarının ve ortak modelin dışarıdan değiştirilememesi.

İlk sürümün 18 testi de korunmuştur.
Bunların 8.192 profil kontrolü eski ikili modele aittir.
Bu sayı yeni 57 ifadeli modelin bütün birleşimleri diye sunulmaz.

## Arayüz kapsamı

Chrome ve WebKit şu görünümlerde denetlendi:

- 320 × 740 CSS px.
- 360 × 800 CSS px.
- 375 × 812 CSS px.
- 390 × 844 CSS px.
- 844 × 390 CSS px.
- 768 × 1024 CSS px.
- 1440 × 900 CSS px.

Açık düzenleyiciyle 367, 368 ve 369px genişlikleri denetlendi.
Aynı kontrol 895, 896 ve 897px genişliklerinde tekrarlandı.
Döndürme sırasında yanıt ve açık düzenleyici korundu.

12px kök yazı boyutunda metinler 14px altına inmedi.
32px kök boyutuyla yüzde 200 metin büyütme sınandı.
Bu kontrolde sayfa yatay taşmadı.
Ayrıca rol adı 180px kapsayıcıya daraltılarak kaydırma sınandı.
Bu ek testte sağ ve sol oklar çalıştı.
Dar kapsayıcı testi, gerçek cihaz testi değildir.

Fare tıklaması ve hover denetlendi.
Tab, Shift+Tab, Enter, Escape ve yatay oklar denetlendi.
Dokunma emülasyonu, yanıt verme ve sıfırlamayı kapsadı.
Normal odak halkası reddedildi.
Görünür klavye alt çizgisi denetlendi.
Zorlanmış renklerde belgeli çerçeve istisnası denetlendi.
Azaltılmış harekette iki geçiş süresi de sıfırlandı.

Bağlam açıklaması seçilince önceki puanların korunduğu denetlendi.
Açık konu ve seçili açıklama da korundu.
Switch onayı, öneri ve kişisel ad seçimi sırayla denetlendi.
İlgili yanıt değişince bu seçimler temizlendi.

Dış HTTP isteği gözlenmedi.
LocalStorage ve sessionStorage boş kaldı.
Yenileme yanıtları temizledi.

## Önceki sürümün gerçek Safari kontrolü
Aşağıdaki gözlem ikinci sürüme aittir.
Üçüncü sürümün yeni alanları gerçek Safari ile bu turda denenmedi.

Safari'de yeni bir deneme sekmesi açıldı.
İlk giriş ve bağlam seçimi gözlendi.
Yanıt seçince sonraki soruya geçildi.
Hayal profiline geçince gerçek yanıt taşınmadı.
Gerçek profile dönünce önceki yanıt korundu.
Yalnız açılan deneme sekmesi kapatıldı.

Bu gözlem masaüstü fare akışıyla sınırlıdır.
Safari'nin CSS görünüm ölçüsü kaydedilmedi.
Tam Safari matrisi ve gerçek iOS cihazı denenmedi.

## Önceki sürümün bağımsız incelemesi

Uygulayıcıdan ayrı inceleyici kaynak ve gerçek farkı okudu.
İnceleyici 320px ve 1440px Chrome görüntülerini de değerlendirdi.
İnceleyici komut çalıştırmadı ve dosya değiştirmedi.

İnceleme sonucunda şu düzeltmeler yapıldı:

- Ortak model nesneleri çalışma zamanında derin donduruldu.
- İlk giriş ve sıfırlama duyuruları tamamlanma mesajından ayrıldı.
- Düzenleme düğmeleri boşluklu bir gruba alındı.
- Erişilebilir düğme adlarına görünür metin eklendi.
- Bağlam açıklaması ve birleşim onayı tarayıcıda ayrıca denetlendi.

Yeni motor ve ilk arayüz testleri uygulamadan önce başarısız oldu.
Model dondurma, duyuru ve düğme boşluğu testleri de önce başarısız oldu.
Düzeltmeler sonrasında ilgili kontroller tekrar çalıştırıldı.

Erişilebilir ad testi başlangıçta kapalı konu içindeki düğmeye baktı.
Bu test, konu açıldıktan sonra adı denetleyecek şekilde düzeltildi.
Gizli düğmenin boş adı uygulama hatası diye sunulmadı.

## Kanıt ve sınırlar

`evidence/ui-verification.json` son sayıları ve çıktı özetini içerir.
`evidence/v3-*` görüntüleri yapay yanıtlarla üretildi.
`evidence/v2-*` görüntüleri önceki sürümün kanıtlarıdır.
Gerçek kişinin yanıtları kanıt dosyalarına alınmadı.

Şu kontrollerin durumu `not_run` olarak kaydedildi:

- Gerçek telefon ve tablet.
- Gerçek ekran okuyucu oturumu.
- Üçüncü sürüm için gerçek Safari ve tam Safari matrisi.
- Firefox. Bu görevde kullanıcı istemedi.
- Piksel farkı ve onaylı görsel taban karşılaştırması.
- Uzak CI.
- Türkçe psikolojik geçerlik araştırması.
- Gerçek okur denemesi.

Kod ve görsel inceleme, psikolojik geçerlik kanıtı değildir.
Gerçek okurla denenmedi.

## Yazı denetimi

Kullanım, kaynak ve geliştirme belgeleri otomatik denetlendi.
Soru havuzunun Türkçe metinleri de denetlendi.
Uzun kelime uyarıları elle incelendi.
Kod adları ve gerekli kaynak adları korundu.
Uyarı yokluğu anlama garantisi sayılmadı.

## Üçüncü sürümün ek kontrolleri

Yeni alanların motor testleri uygulamadan önce başarısız oldu.
Yeni arayüz testleri de bulunmayan alanlarda başarısız oldu.
İlk uygulamada neden seçince açık panel kapanıyor ve odak kayboluyordu.
Panelin açık durumu korundu. Odak aynı düğmeye döndürüldü.
Chrome ve WebKit tekrarında bu kontrol geçti.

Yeni neden paneli açıkken bütün yedi görünüm boyutu denetlendi.
320px genişlikte 12px ve 32px kök yazı boyutları ayrıca denetlendi.
Metinler 14px altına inmedi. Sayfa yatay taşmadı.
Panelin açık durumu ve seçili neden korundu.
Bu ek hedefli tekrar iki tarayıcıda geçti.

Neden seçimi Space tuşuyla da denetlendi.
Seçimden sonra odak aynı düğmede kaldı.
Yanıt değişince öneri ve önceki nedenler temizlendi.
Birleşim onayı olmadan Master / Owner önerilmedi.

Kontrollerin komutları şunlardır:

```sh
npm run verify
npm run test:ui -- -g "reciprocal ownership"
```

İkinci komut, bağımsız incelemenin istediği büyütme kanıtını tekrarlar.
Bu tekrar yeni bir test sayısı olarak toplam sayıya eklenmedi.

## Üçüncü sürümün bağımsız inceleme sonucu

Bağımsız inceleyici kaynakları, gerçek farkı, sürümleri ve test kayıtlarını okudu.
320px Chrome ve 1440px WebKit ownership görüntülerini inceledi.
Açık panelin büyütme kontrolünü istedi.
Ek kontrol iki tarayıcıda geçti.
İnceleyici açık kod veya arayüz kusuru bildirmedi.
Sonradan düzenlenen bu doğrulama belgesi bağımsız incelemeye dahil değildir.

## Metin denetimi notu

Değişen yedi belge otomatik denetimde sıfır hata verdi.
Uzun kelime uyarıları elle incelendi.
Kaynak, araç ve rol adları anlamı korumak için tutuldu.
Eğik çizgi yalnız “Master / Owner” adında korundu.
11 ile 15 kelimelik açıklamalar ayrıca incelendi.
Bunlar açıklama hedefini aşmıyor. Yeni uzun talimat eklenmedi.
Gerçek okur denemesi yapılmadı.

## Arayüz 0.4 ve keşif günlüğü

Karar modeli sürümü 0.3 olarak kaldı.
Oyunlaştırma rol hesaplarına bağlanmadı.
Beş yeni test ilerlemenin sınırlarını denetler.
Üç yeni tarayıcı senaryosu iki tarayıcıda çalışır.

Şu durumlar denetlendi:

- Her yanıtın ilerlemeye eşit katılması.
- Belirsiz yanıtlarla turun bitmesi ve kimlik uydurulmaması.
- Tekrarlanan yanıtlardan ek ilerleme üretilmemesi.
- Otomatik atlanan ve kapatılan ifadelerin bir kez sayılması.
- İfade turu bitse bile birleşim onayının beklenmesi.
- Bağlam değiştirme, yanıt silme ve sıfırlama.
- Açık rozetlerde yedi görünüm boyutu.
- 320px genişlikte 12px ve 32px kök yazı boyutu.
- Görünür klavye odağı, Enter ve azaltılmış hareket.

İlk yeni motor ve arayüz testleri uygulamadan önce başarısız oldu.
Sonraki yerel kontrollerde yeni davranış doğrulandı.
Yeni görseller `evidence/v4-*` adını taşır.
Önceki sürüm görselleri tarihsel kanıt olarak korunur.
Bu sürüm gerçek Safari ve gerçek cihazlarla denenmedi.
Ekran okuyucu, piksel karşılaştırması ve psikolojik geçerlik sınanmadı.
