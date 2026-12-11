# Claude verilerinin mevcut forma katkısı

Karşılaştırma 11 Aralık 2026 Cuma günü yapıldı.
Claude'un karar motoru, soru metinleri, arayüzü ve testleri okundu.
Kaynak dosyalar değiştirilmedi.

## Eklenen veri

### Aidiyetin karşı yönü

Önceki form kişinin partnere ait olma isteğini soruyordu.
Claude taslağı partnerin kendisine ait olmasını istemeyi de ayırıyordu.
Bu ayrım mevcut havuzda eksikti.

Yeni bölüm “Aidiyetin karşı tarafında olma” adını taşır.
Üç ifade, iki yetişkinin seçtiği sembolik ilişkiyi değerlendirir.
Mesai süresi veya bütün kararları devretme zorunluluğu eklenmedi.
İki taraf da rolden çıkabilir.

Master / Owner artık ek rol seçeneğidir.
Öneri için üç koşul birlikte gerekir:

1. Kararları üstlenmeye belirgin ilgi.
2. Aidiyetin karşı tarafında olmaya belirgin ilgi.
3. Bu iki tercihi aynı ilişkide birleştirme onayı.

Yalnız yönetmek istemek bu öneriyi üretmez.
Kişinin partnere ait olma isteği de karşı yönün kanıtı sayılmaz.
İlk 13 hedef rol korunur.
Toplam altı ek rol seçeneği vardır.

### Çekicilik nedenleri

Claude taslağındaki neden sorusu faydalı bulundu.
Yeni bölüm her desteklenen tercihin altında isteğe bağlıdır.
Kişi birden fazla neden seçebilir.

Seçenekler şunlardır:

- Kendi gücünü hissetmek.
- Partnerin gücünü hissetmek.
- Partnerine bakım ve şefkat vermek.
- Bakım ve şefkat görmek.
- Rahatlamak.
- Partnere yakınlık hissetmek.

Bunlar doğrulanmış bir ölçeğin maddeleri değildir.
Liste bütün nedenleri kapsamaz.
Boş bırakılması herhangi bir nedenin bulunmadığı anlamına gelmez.
Nedenler rol puanını, soru sırasını veya kimlik seçimini değiştirmez.

Hayal ve gerçek istek için seçimler ayrı tutulur.
İlgili yanıt değişirse eski nedenler temizlenir.
Birleşim onayı değişirse ilgili rolün nedenleri de temizlenir.
Diğer rollerin bağımsız seçimleri korunur.

## Alınmayan kurallar

| Claude taslağındaki yaklaşım | Mevcut formdaki karar |
|---|---|
| Yönetici, çalışan ve mesai üzerinden sorular. | Sorular doğrudan gönüllü yetişkin ilişkisini anlatır. |
| Yetki veya genel etkinlik yanıtıyla alt konuyu kapatma. | Her konu bağımsız incelenir. |
| İki evet yanıtıyla kesin sınıflama. | Eksik yanıtın olası sonuçları kontrol edilir. |
| Tek ana rolü seçmeye zorlama. | Birden fazla rol ve ad kullanmama seçeneği korunur. |
| Sekiz aynı yanıttan sonra güvenilmez sonucu. | Aynı yanıtlar tek başına güvenilirlik hükmü üretmez. |
| Bakım veya itaati ters cümlelerle tekrar sorma. | Aynı sonucu tekrarlayan yeni maddeler eklenmez. |
| Ana role göre tek çekicilik nedeni seçtirme. | Nedenler her tercih için ayrı ve çoklu seçilir. |
| Baba figürü varsa Caregiver seçeneğini gizleme. | Birlikte desteklenen adlar korunur. |

İş yeri davranışı mahrem rolü doğrulamaz.
Örneğin yöneticinin talimatını izlemek, gönüllü rol tercihiyle aynı bilgi değildir.
Bu yüzden iş benzetmeleri sadeleştirme amacıyla da aktarılmadı.

## Kaynakların durumu

Claude klasöründeki kaynak listesi önceki Codex listesinin kopyasıydı.
Dosya kendi girişinde bu aktarımı belirtiyordu.
Bu liste yeni yayın veya ikinci bağımsız doğrulama sayılmadı.
Yeni eşik ya da doğrulanmış psikolojik sınıflandırma iddiası eklenmedi.

## Veri ve karar sayısı

Havuz 18 boyuttan 19 boyuta çıktı.
İfade sayısı 54'ten 57'ye çıktı.
Her konu açıkken sayısal ifade sayısı 38 ile 57 arasındadır.
Belirsiz yanıtlar ek açıklama ihtiyacını ortadan kaldırmaz.
En çok 19 bağlam açıklaması ve dört birleşim sorusu bulunur.
Giriş, bağlam ve isteğe bağlı seçimler bu sayılara dahil değildir.
Önceki yanıtı değiştirmek de bu sayılara dahil değildir.
Neden bölümü zorunlu akışa yeni adım eklemez.

## Doğrulama sınırı

Yeni kurallar önce başarısız testlerle tanımlandı.
Sonuçlar ve tarayıcı kapsamı `DOGRULAMA.md` dosyasındadır.
Yazılım testleri kişisel rolün bilimsel doğruluğunu kanıtlamaz.
Gerçek okurla denenmedi.
