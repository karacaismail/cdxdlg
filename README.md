# cdxdlg

[Güncel formu açın](https://karacaismail.github.io/cdxdlg/).

Arayüz sürümü 0.4. Karar modeli sürümü 0.3.

`form.html` dosyasını Chrome veya Safari ile açın.
Dosya internet olmadan çalışır.
Yanıt seçince sıradaki soru açılır.
Ayrıca “İleri” düğmesine basmanız gerekmez.

Bu sürüm, ilk formdaki tek soruluk kararları genişletir.
Havuzda 19 boyut ve 57 Türkçe ifade vardır.
İlk 13 rol korunur.
Switch, Masochist, Rigger, Degrader, Caregiver ve Master / Owner ek seçeneklerdir.
Bu ek seçenekler, kişiyi ilk listeye zorlamayı önler.

## Keşif günlüğü

Tema, yetişkinler arasında gönüllü bakım ve güven fikrinden esinlenir.
İfade ilerlemesini ve dört keşif rozetini görebilirsiniz.
Rozetler rolünüzü veya kişisel değerinizi ölçmez.
“Bilmiyorum” ve “Atla” yanıtları da eşit sayılır.
Belirli bir rol seçmek ek ödül kazandırmaz.
Hayal ve gerçek istek için ilerleme ayrı tutulur.
Sayfa kapanınca ilerleme de silinir.
Rozetler için ek soru veya “İleri” düğmesi yoktur.

## Sonuç nasıl oluşur?

Form şu bilgileri ayrı tutar:

- Hayalde çekici gelen tercih.
- Gerçekte istenen tercih.
- Daha önce denenmiş olma.
- Soruların desteklediği rol önerisi.
- Kişinin kendisi için seçtiği rol adı.
- Tercihin çekici gelme nedenleri. Bu seçimler isteğe bağlıdır.

Form kişiyi tek bir ada zorlamaz.
Boş, belirsiz ve yanıtlanmak istenmeyen sorular sıfır sayılmaz.
Bağlama göre değişen yanıtlar ortalamayla gizlenmez.
Aynı yanıtlar ve model sürümü aynı sonucu verir.
Bu yazılım özelliği, değişmez insan kimliğini kesin belirlediğimiz anlamına gelmez.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `form.html` | Çalışan çevrimdışı form. |
| `dedect.ts` | Yeni motorun giriş noktası ve eski API. |
| `discovery-engine.ts` | Yeni karar motoru. |
| `form/journey.ts` | Rol sonucundan ayrı keşif ilerlemesi. |
| `role-model.ts` | 57 ifade, 19 boyut, rol koşulları ve isteğe bağlı nedenler. |
| `soru-bankasi.json` | Aynı modelin taşınabilir veri çıktısı. |
| `example.ts` | Ayrı form örneği oluşturma. |
| `GELISTIRME-NOTU.md` | Eleştiriler, kararlar ve puan kuralları. |
| `KAYNAKLAR-V2.md` | Kaynak bulguları ve kullanım sınırları. |
| `FORM-KULLANIM.md` | Formu kullanma adımları. |
| `CLAUDE-KARSILASTIRMA.md` | Claude verilerinden alınanlar ve alınmayanlar. |
| `DOGRULAMA.md` | Gerçek kontrol sonuçları ve yapılmayan kontroller. |

## TypeScript ile kullanım

```ts
import DiscoveryEngine from "./dedect.ts";

const form = new DiscoveryEngine();
form.dispatch({ type: "eligibility", value: true });
form.dispatch({ type: "frame", value: "real" });

const state = form.snapshot();
if (state.next?.kind === "item") {
  // Bu değer yalnız gerçek kullanıcı seçiminden gelmelidir.
  form.dispatch({
    type: "answer",
    itemId: state.next.item.id,
    value: 3,
  });
}
```

Olay, kullanıcı eylemini temsil eder.
Motor önce olayın türünü ve değerini denetler.
Ardından veriyi günceller ve bütün sonuçları yeniden hesaplar.
Bu sıra ECA yaklaşımını uygular.
ECA, olay, koşul ve eylem anlamına gelir.

Her form için ayrı bir motor oluşturun.
Sunucuda kullanıcılar arasında tek motor paylaşmayın.
Arayüzde sonuç ve geçmiş için `snapshot()` çıktısını kullanın.
Yanıtları ikinci bir kopyada bağımsız hesaplamayın.

Yeni motor için üç TypeScript dosyasını birlikte kullanın.
Bunlar `dedect.ts`, `discovery-engine.ts` ve `role-model.ts` dosyalarıdır.

## Eski API

`DedectEngine`, ilk sürümün ikili yanıt API'sidir.
Geriye uyum için korunmuştur.
Yeni form `DiscoveryEngine` kullanır.
Varsayılan dışa aktarım da yeni motordur.
Yeni entegrasyonda `createDiscoveryForm()` kullanın.

Eski `createForm()` ve `syntheticExample()` yalnız uyumluluk örnekleridir.
Eski psikolojik ölçek puanlayıcıları yeni rol önerilerini etkilemez.
`psychometrics.ts` dosyası ayrı yardımcı olarak kalır.

## Yerel doğrulama

Node.js 24 veya sonrası gerekir.
Bu çalışma Node.js 24.21.0 ile denetlendi.

```sh
npm ci --ignore-scripts
npm run verify
```

`verify`, tip, biçim, motor, derleme ve tarayıcı kontrollerini çalıştırır.
Tarayıcı kontrolleri kurulu Chrome ve uygun WebKit motorunu gerektirir.
WebKit, gerçek Safari uygulaması değildir.
`npm run verify:core` yalnız kaynak ve motor kontrollerini çalıştırır.
`npm run build` tek HTML dosyasını yeniden üretir.

Sabitlenmiş araçlar TypeScript 5.9.3, Biome 2.3.8 ve esbuild 0.27.0 sürümleridir.
Playwright sürümü 1.65.1 olarak sabitlenmiştir.

## Bilimsel sınır

Bu 57 ifade, doğrulanmış bir Türkçe psikolojik ölçek değildir.
Eşikler açık tasarım kararlarıdır.
Referanslar, soru ayrımlarını destekler.
Referanslar bu eşikleri veya bireysel rol atamasını doğrulamaz.
Üretim kullanımı öncesinde gerçek katılımcılarla değerlendirme gerekir.
Ayrıntılar geliştirme notundadır.

## GitHub Pages yayını

Yayın kaynağı `main` dalındaki `docs` klasörüdür.
GitHub üzerinde test çalıştırılmaz.
Pages, hazır HTML dosyasını yayımlar.
Yerel test komutları kaynakta korunur.

Kaynak değişince yerelde derleyin ve yayın dosyasını güncelleyin:

```sh
npm run build
cp form.html docs/index.html
```

Sonra değişiklikleri commit edin ve `main` dalını gönderin.
Yeni gönderim Pages yayınını günceller.

## İnternetsiz kullanım

Form ilk açılışta kendini cihaza kaydeder. Sonra form internet olmadan da açılır.

1. Formu bir kez internet varken açın.
2. Sayfa “Form bu cihaza kaydedildi.” yazısını gösterene kadar bekleyin.
3. Sonra formu internetsiz açabilirsiniz.

Yanıtlar cihaza kaydedilmez. Sayfayı yenileyince form baştan başlar.

## İkonlar

İkonlar Phosphor Icons setindendir. Set MIT lisansı ile yayımlanır.

## Lisans

Bu depo MIT lisansı ile yayımlanır.
Lisans metni `LICENSE` dosyasındadır.
Gömülü Outfit dosyalarının OFL bildirimi `form/assets/outfit-OFL.txt` dosyasındadır.
