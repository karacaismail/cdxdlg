# İkinci sürümün kararları

## Sorunun başlangıcı

İlk motor 13 temel tercihi ikili yanıtlarla değerlendiriyordu.
Tek olumlu yanıt, bazı rol koşullarını karşılıyordu.
Bu yapı mantıksal olarak tutarlıydı.
Ancak kişinin farklı durumlarını değerlendirmek için veri azdı.

Güncel havuz 19 boyutta 57 ifade içerir.
Her boyutta üç farklı ifade bulunur.
Bu artış tek başına psikolojik güvenilirlik kanıtı değildir.

## Eleştirilerden alınanlar

| Eksik | Yeni uygulama |
|---|---|
| Tek sorudan rol çıkarılıyordu. | Her boyutta üç ifade vardır. En az iki sayısal yanıt gerekir. |
| Hayal ile gerçek istek karışabiliyordu. | İki bağlamın yanıtları ayrı profillerde tutulur. |
| Deneyim, istek gibi okunabiliyordu. | Deneyim isteğe bağlıdır. İlgi sonucunu değiştirmez. |
| Rol önerisi, kimlik gibi okunabiliyordu. | Kişinin ad seçimi ayrı kaydedilir. |
| Eksik yanıt düşük ilgi sanılabiliyordu. | Belirsiz ve atlanan yanıtlar olası sonuç aralığını açık bırakır. |
| Zıt yönler birbirini silebiliyordu. | Yönetme, bırakma, uygulama ve alma ayrı ölçülür. |
| Sıcaklık, bakım ve yaş rolü karışabiliyordu. | Bakım alma, bakım verme ve yaş rolü ayrı konulardır. |
| Baba figürü, bakım vermeden çıkarılabiliyordu. | Baba figürü üç ayrı ifadeyle sorulur. |
| İlk 13 rol herkesi kapsamıyordu. | Karşı yönler ve ek rol adları tanımlandı. |
| Eski onay yeni sonuca taşınabiliyordu. | İlgili veri değişince birleşim ve ad seçimi temizlenir. |
| Konu menüsü bazı tercihleri hiç göstermeyebilirdi. | Bütün konular baştan erişilebilir. Normal akış hepsini kapsar. |
| Ortalama, farklı koşulları gizleyebiliyordu. | En az üç basamak ayrışma ayrıca gösterilir. |

## Kapsam

İlk 39 maddelik taslağın konu ayrımları korundu.
Türkçe ifadeler kısaltıldı ve yeniden yazıldı.
Beş yeni konu eklendi.
Bunlar acı alma, ip uygulama, küçültme temasını uygulama, bakım alma ve baba figürüdür.
Her yeni konuda üç ifade vardır.

İlk 13 hedef rol korunur.
Little ana adı kullanılır.
Kişi Little adını benimsedikten sonra “little girl” adını seçebilir.
Sistem cinsiyet çıkarımı yapmaz.

Beş ek rol Switch, Masochist, Rigger, Degrader ve Caregiver adlarıdır.
Bakım alma ayrıca görünür.
Bakım alma tek başına yeni bir rol adı üretmez.
Bu katalog bütün olası tercihleri kapsama iddiası taşımaz.

## Puan anahtarı

Yanıtlar 0 ile 4 arasındadır.
0 hiç, 1 biraz, 2 orta, 3 oldukça, 4 çok anlamına gelir.
“Emin değilim” ve “Yanıtlamak istemiyorum” sayısal değildir.
Form ortalama veya toplam kişilik puanı üretmez.

Tam sayısal yanıtlar şu sırayla değerlendirilir:

1. En büyük ve küçük yanıt arasında en az üç basamak varsa “Bağlama göre değişiyor” çıkar.
2. En az iki yanıt 3 veya 4 ise “Belirgin ilgi” çıkar.
3. Üç yanıt da 0 veya 1 ise “İlgi düşük” çıkar.
4. Kalan birleşimlerde “Keşfe açık” çıkar.

Bu eşikler araştırmayla doğrulanmış eşikler değildir.
Kullanıcının önerdiği taslak temel alınarak açık bir çalışma kuralı seçildi.

## Eksik veri ve erken durma

Motor her boş yanıt için 0, 1, 2, 3 ve 4 olasılıklarını inceler.
Boyutta en çok üç ifade olduğu için tarama sonludur.
Tam üçlüde 125 sayısal birleşim vardır.

En az iki doğrudan sayısal yanıt gerekir.
Bütün tamamlamalar aynı sınıfı veriyorsa kalan ifade atlanabilir.
Farklı sınıflar mümkünse motor sonucu kesinleştirmez.
Yanıtlamak istemeyen kişi soruyu geçebilir.
Bu durumda sonuçta veri eksiği kalabilir.

| Yanıtlar | Sonuç |
|---|---|
| 4, 3, boş | Veri eksik kalır. Son yanıt 0 olursa bağlam farkı oluşur. |
| 4, 4, 0 | Bağlama göre değişir. |
| 3, 3, 2 | Belirgin ilgi vardır. |
| 3, 2, 2 | Keşfe açık kalır. |
| 2, 2, boş | Bütün tamamlamalarda keşfe açık kalır. Son soru atlanabilir. |
| 0, 4, boş | Bütün tamamlamalarda bağlam farkı vardır. Açıklama sorulur. |
| 4, belirsiz, boş | Veri yetersizdir. |
| 0, 0, 0 | İlgi düşüktür. |
| Üç belirsiz yanıt | Veri yetersizdir. Rol uydurulmaz. |

Gönderilen taslak, “4, 3, boş” birleşimini belirgin ilgi sayıyordu.
Yeni motor bu kararı daha temkinli uygular.
Üçüncü yanıt sonucu değiştirebileceği için kesin sınıf üretmez.

## Kısalık neyi garanti eder?

Normal akış bütün açık konuları kapsar.
Önce konuların ilk ifadeleri sorulur.
Sonra ikinci ve gerekli üçüncü ifadeler gelir.
Hiçbir konu, otorite veya genel kink puanıyla kapatılmaz.

Bütün konular açıkken 38 ile 57 sayısal ifade sorulabilir.
Belirsiz yanıtlar, sorulan ifade sayısına dahildir.
Bağlam açıklamaları ve birleşim soruları bu sayıya dahil değildir.
En çok 19 bağlam açıklaması ve dört birleşim sorusu vardır.
Giriş, bağlam seçimi, isteğe bağlı deneyim ve ad seçimi ayrıca değerlendirilir.

Bu sınırlar motorun sabit soru havuzuna aittir.
Kullanıcının düzeltmeleri ve yeniden açtığı sorular sınırın dışındadır.
Form, küresel olarak en az insan kararını bulduğunu iddia etmez.
Garanti, atlanan ifadenin tanımlı sınıfı değiştiremeyecek olmasıdır.

Kalibre edilmiş madde tepki kuramı kullanılmaz.
Bu nedenle sistem bilimsel uyarlamalı test diye sunulmaz.
İlk araştırma için “57 ifadenin tamamını göster” seçeneği vardır.
Bu seçenek erken atlamaları kapatır.

## Rol koşulları

| Rol | Gerekli belirgin ilgi |
|---|---|
| Dominant | Kararları üstlenme. |
| Submissive | Kararı partnere bırakma. |
| Top | Etkinliği uygulama. |
| Bottom | Etkinliği alma. |
| Slave | Karar devri ve sembolik aidiyet. Aynı ilişki için birleşim onayı gerekir. |
| Obedient | Anlaşılan talimatı izleme. |
| Sadist | İstenen acı duyumunu verme. |
| Rope Bunny | İple bağlanan taraf olma. |
| Degradee | Anlaşılan küçük düşürülme temasını alma. |
| Brat | Karşılıklı oyunda şakacı meydan okumayı başlatma. |
| Brat Tamer | Şakacı meydan okumayı karşılayıp yönlendirme. |
| Daddy Dom | Karar yetkisi, bakım verme ve baba figürü. Birleşim onayı gerekir. |
| Little | Yetişkinler arasındaki yaş rolüne doğrudan ilgi. |
| Switch | İki yetki yönüne ilgi ve geçiş isteğinin onayı. |
| Masochist | İstenen acı duyumunu alma. |
| Rigger | İple bağlayan taraf olma. |
| Degrader | Anlaşılan küçük düşürülme temasını uygulama. |
| Caregiver | Bakım verme. |

Bunlar evrensel topluluk tanımları değil, bu sürümün çalışma tanımlarıdır.
Gönderilen belgelerde Brat ve Obedient koşulları birbiriyle çelişiyordu.
Yeni sürüm, bu iki tarzı birbirinin düşük puanına bağlamaz.
Bu tercih 39 maddelik son taslakla uyumludur.
Bazı topluluklar daha dar tanımlar kullanabilir.
Bu nedenle rol açıklaması görünürdür ve ad seçimi kullanıcıdadır.

Little için otorite bırakma şartı konmadı.
Rope Bunny ve Degradee için de otorite devri varsayılmadı.
Slave için belirli bir süre veya sürekli yaşam biçimi zorunlu tutulmadı.
Daddy Dom için yalnız bakım vermek yeterli sayılmadı.

## Bağlam ve kişi seçimi

“Bağlama göre değişiyor” sonucu otomatik olarak hatalı yanıt sayılmaz.
Kişi farkın nedenini seçebilir.
Açıklama, puanları yükseltmez veya önceki yanıtı silmez.
Kişi gerekirse soruyu yeniden yanıtlar.

Rol adları için dört seçenek vardır:

- Bu adı seçiyorum.
- Tarif uyuyor, adı kullanmıyorum.
- Bu ad bana uymuyor.
- Henüz karar vermedim.

Kişisel ad seçimi, ölçülen tercihleri değiştirmez.
İlgili kanıt değişirse eski seçim temizlenir.
Hayal profilindeki seçim gerçek istek profiline taşınmaz.

## Araştırmada kalan işler

Kaynak incelemesi, gerçek katılımcı verisinin yerine geçmez.
Şu kontroller henüz yapılmadı:

1. Katılımcılar her soruyu kendi sözleriyle anlatsın.
2. Verme ve alma ifadelerinin aynı anlaşıldığı denetlensin.
3. Üç ifadenin aynı konuyu yeterince kapsadığı incelensin.
4. Eşik yakınındaki bir basamak değişimlerin etkisi ölçülsün.
5. Kısa akış ile bütün ifadeler aynı katılımcılarda karşılaştırılsın.
6. Farklı deneyim düzeylerindeki eksik veya yanlış öneriler ayrı ölçülsün.
7. Kişinin sonucu görmeden seçtiği adlar ayrıca kaydedilsin.
8. Kurallar ayrı bir katılımcı grubunda yeniden sınansın.

Tek bir genel doğruluk yüzdesi yeterli değildir.
Her rol için gereksiz öneri ve kaçırılan tercih ayrıca ölçülmelidir.
Nadir rollerin örneklem yeterliliği ayrıca değerlendirilmelidir.
Örneklem sayısı için doğrulanmamış bir garanti verilmedi.
Gerçek okurla denenmedi.
