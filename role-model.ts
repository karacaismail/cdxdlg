/**
 * Original Turkish exploratory item bank, not a validated psychological scale.
 * Sources guide construct separation, not thresholds or individual identity.
 * All statements concern consenting adults who may stop at any time.
 */
type Immutable<T> = T extends object
  ? { readonly [Key in keyof T]: Immutable<T[Key]> }
  : T;

function freeze<T>(value: T): Immutable<T> {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value as Immutable<T>;
}

export const DISCOVERY_VERSION = "role-discovery/0.3.0";
export const SOURCE_IDS = freeze([
  "SMCL",
  "AMORE",
  "KOS",
  "IFAKBDSM",
  "COSMIN",
  "user-draft",
  "claude-draft",
] as const);

/** Optional descriptions, not scale items or role evidence. Multiple choices are allowed. */
export const MOTIVES = freeze([
  { id: "ownPower", label: "Kendi gücümü hissetmek" },
  { id: "partnerPower", label: "Partnerimin gücünü hissetmek" },
  { id: "giveCare", label: "Partnerime bakım ve şefkat vermek" },
  { id: "receiveCare", label: "Bakım ve şefkat görmek" },
  { id: "relief", label: "Rahatlamak" },
  { id: "closeness", label: "Partnerime yakınlık hissetmek" },
] as const);
export type MotiveId = (typeof MOTIVES)[number]["id"];
function dimension<const Id extends string>(
  id: Id,
  label: string,
  meaning: string,
  prompts: readonly [string, string, string],
  sources: readonly string[],
) {
  return {
    id,
    label,
    meaning,
    sources,
    items: prompts.map((prompt, index) => ({
      id: `${id}.${index + 1}`,
      dimensionId: id,
      prompt,
      position: index,
    })),
  };
}

export const DIMENSIONS = freeze([
  dimension(
    "giveAuthority",
    "Kararları üstlenme",
    "Etkinliği kimin uyguladığından ayrı olarak karar yetkisini düşünün.",
    [
      "Ortak sınırlarımızı belirledikten sonra akışla ilgili kararları üstlenmek isterim.",
      "İkimizin de istediği seçenekler arasında son kararı partnerimin bana bırakması hoşuma gider.",
      "Etkinliği partnerim uygulasa da akışı ben yönlendirmek isterim.",
    ],
    ["AMORE", "user-draft"],
  ),
  dimension(
    "receiveAuthority",
    "Kararı partnere bırakma",
    "Karar bırakmak, vazgeçme hakkınızı bırakmak anlamına gelmez.",
    [
      "İkimizin de istediği seçenekler arasında kararı partnerime bırakmak hoşuma gider.",
      "Kendi tercihlerimi söyleyebildiğim bir ilişkide partnerimin yönlendirmesini isterim.",
      "Etkinliği ben uygulasam da akışla ilgili kararları partnerime bırakmak isterim.",
    ],
    ["AMORE", "user-draft"],
  ),
  dimension(
    "giveAction",
    "Etkinliği uygulama",
    "Burada karar yetkisini değil, birlikte seçilen etkinliği kimin uyguladığını düşünün.",
    [
      "Birlikte seçtiğimiz etkinliği partnerime uygulayan taraf olmak isterim.",
      "Her adıma birlikte karar versek de uygulamayı ben üstlenmek isterim.",
      "Akışı partnerim yönetse de seçtiğimiz etkinliği ona uygulamak isterim.",
    ],
    ["SMCL", "user-draft"],
  ),
  dimension(
    "receiveAction",
    "Etkinliği alma",
    "Etkinliği almak ile kararları partnere bırakmak farklı tercihlerdir.",
    [
      "Birlikte seçtiğimiz etkinliği partnerimin bana uygulaması hoşuma gider.",
      "Her adıma birlikte karar versek de etkinliği alan taraf olmak isterim.",
      "Akışı ben yönetsem de etkinliği partnerimin bana uygulamasını isterim.",
    ],
    ["SMCL", "user-draft"],
  ),
  dimension(
    "belonging",
    "Sembolik aidiyet",
    "Burada kişinin hakları değil, iki yetişkinin seçtiği bir rol anlatılır.",
    [
      "Partnerime ait olma fikrini seçtiğim rolün bir parçası olarak yaşamak isterim.",
      "Birlikte seçtiğimiz bir davranışın bu aidiyeti simgelemesi hoşuma gider.",
      "Anlaştığımız süre boyunca bu aidiyetin aramızdaki ilişkide anlam taşımasını isterim.",
    ],
    ["user-draft"],
  ),
  dimension(
    "ownership",
    "Aidiyetin karşı tarafında olma",
    "Partneriniz bu rolü kendi seçer. İkiniz de istediğiniz zaman rolden çıkabilirsiniz.",
    [
      "Partnerimin bana ait olma fikrini bir rol olarak benimsemesi hoşuma gider.",
      "Birlikte seçtiğimiz bir davranışla partnerimin bana aidiyetini simgelemesini isterim.",
      "Anlaştığımız süre boyunca bu aidiyetin ilişkimizde anlam taşımasını isterim.",
    ],
    ["claude-draft"],
  ),
  dimension(
    "obedience",
    "Talimatı izleme",
    "Gerçek zorunluluğu değil, kendi isteğinizle kabul ettiğiniz talimatı düşünün.",
    [
      "Kabul ettiğim bir talimatı söylendiği gibi uygulamak bana keyif verir.",
      "Yapılacak işi bilsem de partnerimin talimat vermesi hoşuma gider.",
      "İki seçenek de bana uygunken partnerimin talimatını izlemeyi seçmek isterim.",
    ],
    ["user-draft"],
  ),
  dimension(
    "givePain",
    "Acı duyumunu verme",
    "Yalnız partnerinizin istediği ve durdurabildiği bir etkileşimi düşünün.",
    [
      "Partnerimin istediği acı duyumunu ona veren taraf olmak ilgimi çeker.",
      "Partnerim başka bir etkinlik de istese özellikle bu duyumu vermeyi seçmek isterim.",
      "Kararları eşit paylaşsak da istenen acı duyumunu vermek ilgimi çeker.",
    ],
    ["SMCL", "user-draft"],
  ),
  dimension(
    "receivePain",
    "Acı duyumunu alma",
    "Yalnız sizin istediğiniz ve durdurabildiğiniz bir etkileşimi düşünün.",
    [
      "Ortak sınırlarımız içinde seçtiğim acı duyumunu almak ilgimi çeker.",
      "Başka bir etkinlik de mümkünken özellikle bu duyumu almayı seçmek isterim.",
      "Akışı ben yönetsem de seçtiğim acı duyumunu almak ilgimi çeker.",
    ],
    ["SMCL"],
  ),
  dimension(
    "receiveRope",
    "İple bağlanan taraf",
    "İpin görünüşünü beğenmek ile bağlanan tarafı istemek farklıdır.",
    [
      "Birlikte seçtiğimiz ip etkinliğinde bağlanan taraf olmak isterim.",
      "İpin görünüşünü beğenmenin ötesinde bağlanan kişi olmayı merak ederim.",
      "Akışla ilgili kararları ben alsam da bağlanan taraf olmak isterim.",
    ],
    ["SMCL", "user-draft"],
  ),
  dimension(
    "giveRope",
    "İple bağlayan taraf",
    "Burada bağlanan kişiyi değil, uygulamayı üstlenen kişiyi düşünün.",
    [
      "Birlikte seçtiğimiz ip etkinliğinde bağlayan taraf olmak isterim.",
      "İpin görünüşünü beğenmenin ötesinde uygulamayı ben üstlenmek isterim.",
      "Akışı partnerim yönetse de bağlayan taraf olmak isterim.",
    ],
    ["SMCL"],
  ),
  dimension(
    "receiveDegradation",
    "Küçük düşürülme temasını alma",
    "Günlük kötü davranışı değil, sınırları önceden seçilen bir canlandırmayı düşünün.",
    [
      "Anlaştığımız canlandırmada küçük düşürülme temasının bana yöneltilmesi ilgimi çeker.",
      "Sınırlarını belirlediğimiz oyunda geçici olarak daha aşağıda gösterilen rolü almak isterim.",
      "Sözcükleri ve sınırları ben seçsem de bu temayı alan taraf olmak isterim.",
    ],
    ["SMCL", "user-draft"],
  ),
  dimension(
    "giveDegradation",
    "Küçük düşürülme temasını yöneltme",
    "Yalnız partnerinizin istediği bir canlandırmayı düşünün.",
    [
      "Partnerimin istediği canlandırmada küçük düşürülme temasını ona yöneltmek ilgimi çeker.",
      "Birlikte seçtiğimiz sözlerle bu canlandırmayı uygulayan taraf olmak isterim.",
      "Kararları eşit paylaşsak da istenen bu temayı yöneltmek ilgimi çeker.",
    ],
    ["SMCL"],
  ),
  dimension(
    "challenge",
    "Şakacı meydan okumayı başlatma",
    "Gerçek itirazı değil, iki tarafın da oyun saydığı takılmayı düşünün.",
    [
      "İkimizin de oyun saydığı bir anda şakacı meydan okumayı başlatmak isterim.",
      "Oyun içindeki talimata, önceden anlaştığımız bir takılmayla karşılık vermek hoşuma gider.",
      "Karşılıklı atışmayı başlatan ilk takılmayı benim yapmam ilgimi çeker.",
    ],
    ["user-draft"],
  ),
  dimension(
    "meetChallenge",
    "Şakacı meydan okumayı karşılama",
    "İstenmeyen direnci kırmayı değil, karşılıklı oyundan keyif almayı düşünün.",
    [
      "Partnerim oyun içinde bana takıldığında atışmayı yönlendirmek hoşuma gider.",
      "Partnerimin şakacı meydan okumasını oyunun bir parçası olarak karşılamak isterim.",
      "Kararları ortak alsak da bu takılmaya yanıt veren taraf olmak isterim.",
    ],
    ["user-draft"],
  ),
  dimension(
    "giveCare",
    "Bakım ve rehberlik verme",
    "Bakım vermek tek başına karar yetkisi veya belirli bir rol adı gerektirmez.",
    [
      "Etkileşimde bakım veren taraf olmak özellikle hoşuma gider.",
      "Partnerimin istediği rehberliği sunmak benim için başlı başına çekicidir.",
      "Kararları eşit paylaşsak da bakım veren taraf olmak isterim.",
    ],
    ["AMORE", "user-draft"],
  ),
  dimension(
    "receiveCare",
    "Bakım ve destek alma",
    "Destek almak istemek tek başına yaş rolü anlamına gelmez.",
    [
      "Etkileşimde partnerimden bakım ve destek almak özellikle hoşuma gider.",
      "Karar yetkisini bırakmasam da partnerimin istediğim desteği sunması beni çeker.",
      "Yaş rolü olmadan da bakım alan taraf olmak isterim.",
    ],
    ["AMORE"],
  ),
  dimension(
    "paternal",
    "Baba figürünü canlandırma",
    "İki yetişkin arasındaki rolü düşünün. Bu tercih cinsiyetinizi belirlemez.",
    [
      "İki yetişkin arasındaki canlandırmada baba figürünü üstlenmek bana çekici gelir.",
      "Bakım vermenin yanında özellikle bu baba figürü rolünü de isterim.",
      "Genel bir rehber rolü yerine bu figürün ilişkimizde anlam taşımasını isterim.",
    ],
    ["user-draft"],
  ),
  dimension(
    "ageRole",
    "Yetişkinler arasında yaş rolü",
    "Bütün taraflar yetişkindir. Bakım ihtiyacı ile yaş rolünü ayrı düşünün.",
    [
      "Yetişkin partnerimle canlandırmada kendimi olduğumdan daha küçük yaşta temsil etmek isterim.",
      "İki seçenekte de ilgi göreceksem özellikle yaş rolü olan canlandırmayı seçmek isterim.",
      "Akışı kimin yönettiğinden ayrı olarak bu yetişkinler arası yaş rolü ilgimi çeker.",
    ],
    ["user-draft"],
  ),
] as const);
export type DimensionId = (typeof DIMENSIONS)[number]["id"];
export type DiscoveryItem = (typeof DIMENSIONS)[number]["items"][number];
export type ItemId = string;

export interface DiscoveryRole {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly dimensions: readonly DimensionId[];
  readonly target: boolean;
  readonly joint?: string;
}
export const DISCOVERY_ROLES: readonly DiscoveryRole[] = freeze([
  {
    id: "Dominant",
    label: "Dominant",
    description: "Anlaşılan kapsamda kararları üstlenme.",
    dimensions: ["giveAuthority"],
    target: true,
  },
  {
    id: "Submissive",
    label: "Submissive",
    description: "Bazı kararları kendi isteğinizle partnere bırakma.",
    dimensions: ["receiveAuthority"],
    target: true,
  },
  {
    id: "Top",
    label: "Top",
    description: "Birlikte seçilen etkinliği uygulayan taraf olma.",
    dimensions: ["giveAction"],
    target: true,
  },
  {
    id: "Bottom",
    label: "Bottom",
    description: "Birlikte seçilen etkinliği alan taraf olma.",
    dimensions: ["receiveAction"],
    target: true,
  },
  {
    id: "Slave",
    label: "Slave",
    description: "Karar devrini sembolik aidiyetle birlikte isteme.",
    dimensions: ["receiveAuthority", "belonging"],
    target: true,
    joint:
      "Karar devri ile sembolik aidiyeti aynı ilişkide birlikte ister misiniz?",
  },
  {
    id: "Obedient",
    label: "Obedient",
    description: "Kararlaştırılan talimatı izlemekten keyif alma.",
    dimensions: ["obedience"],
    target: true,
  },
  {
    id: "Sadist",
    label: "Sadist",
    description: "Partnerin istediği acı duyumunu vermekten keyif alma.",
    dimensions: ["givePain"],
    target: true,
  },
  {
    id: "Rope Bunny",
    label: "Rope Bunny",
    description: "İp etkinliğinde bağlanan taraf olma.",
    dimensions: ["receiveRope"],
    target: true,
  },
  {
    id: "Degradee",
    label: "Degradee",
    description: "Anlaşılan küçük düşürülme temasını alan taraf olma.",
    dimensions: ["receiveDegradation"],
    target: true,
  },
  {
    id: "Brat",
    label: "Brat",
    description: "Karşılıklı oyunda şakacı meydan okumayı başlatma.",
    dimensions: ["challenge"],
    target: true,
  },
  {
    id: "Brat Tamer",
    label: "Brat Tamer",
    description:
      "Karşılıklı oyunda şakacı meydan okumayı karşılayıp yönlendirme.",
    dimensions: ["meetChallenge"],
    target: true,
  },
  {
    id: "Daddy Dom",
    label: "Daddy Dom",
    description:
      "Karar yetkisini, bakım vermeyi ve baba figürünü birlikte isteme.",
    dimensions: ["giveAuthority", "giveCare", "paternal"],
    target: true,
    joint:
      "Kararları üstlenmeyi, bakım vermeyi ve baba figürünü aynı etkileşimde birlikte ister misiniz?",
  },
  {
    id: "Little",
    label: "Little",
    description: "İki yetişkin arasında daha küçük bir yaş rolünü benimseme.",
    dimensions: ["ageRole"],
    target: true,
  },
  {
    id: "Switch",
    label: "Switch",
    description:
      "Kararları üstlenme ve partnere bırakma arasında geçiş isteme.",
    dimensions: ["giveAuthority", "receiveAuthority"],
    target: false,
    joint:
      "Farklı zamanlarda veya partnerlerle kararları üstlenme ve bırakma arasında geçmek ister misiniz?",
  },
  {
    id: "Masochist",
    label: "Masochist",
    description: "Kendi seçtiğiniz acı duyumunu almaya ilgi.",
    dimensions: ["receivePain"],
    target: false,
  },
  {
    id: "Rigger",
    label: "Rigger",
    description: "İp etkinliğinde bağlayan taraf olma.",
    dimensions: ["giveRope"],
    target: false,
  },
  {
    id: "Degrader",
    label: "Degrader",
    description: "İstenen küçük düşürülme temasını uygulayan taraf olma.",
    dimensions: ["giveDegradation"],
    target: false,
  },
  {
    id: "Master / Owner",
    label: "Master / Owner",
    description:
      "Karar yetkisiyle partnerin seçtiği sembolik aidiyeti birlikte isteme.",
    dimensions: ["giveAuthority", "ownership"],
    target: false,
    joint:
      "Kararları üstlenmeyi ve partnerinizin size sembolik aidiyetini aynı ilişkide birlikte ister misiniz?",
  },
  {
    id: "Caregiver",
    label: "Caregiver",
    description:
      "Belirli bir yetki veya baba figürü gerekmeksizin bakım verme.",
    dimensions: ["giveCare"],
    target: false,
  },
]);
