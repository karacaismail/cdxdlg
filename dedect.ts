/**
 * Contextual self-report form, not a validated psychological identity test.
 * Runtime dependencies: none. No network, persistence, analytics or randomness.
 * Rules define this product's vocabulary; they do not establish universal identities.
 */
export const MODEL_VERSION = "contextual-roles/0.1.0";

export type Answer = "yes" | "no" | "unsure";
export type Truth = "yes" | "no" | "unknown";
export type FeatureId =
  | "giveAuthority"
  | "receiveAuthority"
  | "giveAction"
  | "receiveAction"
  | "careGive"
  | "challengeGive"
  | "structureReceive"
  | "broadDelegation"
  | "challengeReceive"
  | "careReceive"
  | "painGive"
  | "ropeReceive"
  | "degradationReceive";
export type Role =
  | "Dominant"
  | "Submissive"
  | "Top"
  | "Bottom"
  | "Slave"
  | "Obedient"
  | "Brat"
  | "Brat Tamer"
  | "Daddy Dom"
  | "little girl"
  | "Sadist"
  | "Rope Bunny"
  | "Degradee";
export type QuestionId = "eligibility" | FeatureId | `${FeatureId}.clarify`;
export type Event =
  | { type: "answer" | "revise"; questionId: QuestionId; value: Answer }
  | { type: "choose_primary"; role: Role | null }
  | { type: "set_context"; context: string }
  | { type: "reset" };

interface Feature {
  readonly id: FeatureId;
  readonly gate?: FeatureId;
  readonly prompt: string;
  readonly clarify: string;
}
interface Rule {
  readonly role: Role;
  readonly category: "base" | "archetype" | "channel";
  readonly all: readonly FeatureId[];
  readonly refines?: Role;
  readonly label: string;
}

// These are original contextual questions, not translations of scale items.
export const FEATURES: readonly Feature[] = Object.freeze(
  [
    {
      id: "giveAuthority",
      prompt:
        "Bu bağlamda, birlikte belirlediğiniz sınırlar içinde kararları yöneten taraf olmak ister misiniz?",
      clarify:
        "İkiniz de kabul ettiniz. Partneriniz kararları size bırakıyor. Bu düzeni ister misiniz?",
    },
    {
      id: "receiveAuthority",
      prompt:
        "Bu bağlamda, belirlediğiniz sınırlar içinde kararları partnerinize bırakmak ister misiniz?",
      clarify:
        "Sınırları birlikte belirlediniz. Partneriniz sizi yönlendiriyor. İstediğinizde durdurabildiğiniz bu düzeni ister misiniz?",
    },
    {
      id: "giveAction",
      prompt:
        "Bu bağlamda, uzlaştığınız bedensel etkinliği uygulayan taraf olmak ister misiniz?",
      clarify:
        "Kararları kimin verdiğinden bağımsız düşünün. Uzlaştığınız bedensel etkinliği partnerinize uygulamak ister misiniz?",
    },
    {
      id: "receiveAction",
      prompt:
        "Bu bağlamda, uzlaştığınız bedensel etkinliği kendi bedeninizde deneyimlemek ister misiniz?",
      clarify:
        "Kararları kimin verdiğinden bağımsız düşünün. Uzlaştığınız bedensel etkinliği partnerinizden almak ister misiniz?",
    },
    {
      id: "careGive",
      gate: "giveAuthority",
      prompt:
        "Yönetirken bakım veren, koruyan bir yetişkin rolünü özellikle benimsemek ister misiniz?",
      clarify:
        "Yönettiğiniz ilişkide bakım ve koruma ana tema oluyor. Bu rolü ister misiniz?",
    },
    {
      id: "challengeGive",
      gate: "giveAuthority",
      prompt:
        "Önceden uzlaştığınız şakacı karşı çıkma oyununu yöneten taraf olmak ister misiniz?",
      clarify:
        "Partneriniz oyun gereği karşı çıkıyor. Bu oyunu yönetmek ister misiniz? Gerçek ret oyunu durdurur.",
    },
    {
      id: "structureReceive",
      gate: "receiveAuthority",
      prompt:
        "Açık talimatlara uymak ve kararlaştırdığınız görevleri tamamlamak size özellikle uygun geliyor mu?",
      clarify:
        "Partneriniz kabul ettiğiniz görevleri açıkça söylüyor. Talimatları yerine getirmek bu deneyimin ana amacı mı?",
    },
    {
      id: "broadDelegation",
      gate: "receiveAuthority",
      prompt:
        "Karar devrini, konuşup sınırlandırarak oyun dışındaki yaşamınıza da taşımak ister misiniz?",
      clarify:
        "Kararlaştırdığınız günlük konularda da yönlendirilmek ister misiniz? Her karar devrini geri alabilirsiniz.",
    },
    {
      id: "challengeReceive",
      gate: "receiveAuthority",
      prompt:
        "Yönlendirilirken, önceden uzlaştığınız şakacı karşı çıkma oyununu başlatmak ister misiniz?",
      clarify:
        "Partnerinizin yönettiği oyunda şakacı itirazlarla karşılık almak ister misiniz? Gerçek ret oyunu durdurur.",
    },
    {
      id: "careReceive",
      gate: "receiveAuthority",
      prompt:
        "Oyunda bakım alan, korunan ve oyuncu bir yetişkin rolünü özellikle benimsemek ister misiniz?",
      clarify:
        "Yetişkinler arasındaki oyunda sorumlulukları bırakıp bakım alan rolü ister misiniz? Yaşınız değişmez.",
    },
    {
      id: "painGive",
      gate: "giveAction",
      prompt:
        "Partnerinizin açıkça istediği acı duyumunu, uzlaştığınız sınırlar içinde vermek ilginizi çekiyor mu?",
      clarify:
        "Partnerinizin onayladığı acı duyumu, uygulayan taraf olma isteğinizin özel bir parçası mı?",
    },
    {
      id: "ropeReceive",
      gate: "receiveAction",
      prompt:
        "İple bağlanan taraf olmak, bu bağlamdaki ilginizin özel bir parçası mı?",
      clarify:
        "Genel bedensel deneyimden ayrı düşünün. İple hareketinizin kısıtlandığı, onayladığınız deneyimi özellikle ister misiniz?",
    },
    {
      id: "degradationReceive",
      prompt:
        "Yalnız uzlaştığınız oyunda, size yönelik küçültücü sözler veya simgesel roller ilginizi çekiyor mu?",
      clarify:
        "Sınırları belirlenmiş oyunda, simgesel olarak küçümsenen taraf olmak ister misiniz? Gerçek değersizleştirme bunun dışındadır.",
    },
  ].map((feature) => Object.freeze(feature as Feature)),
);

function rule(
  role: Role,
  category: Rule["category"],
  all: FeatureId[],
  label: string,
  refines?: Role,
): Rule {
  return Object.freeze({
    role,
    category,
    all: Object.freeze(all),
    label,
    ...(refines === undefined ? {} : { refines }),
  });
}

export const ROLE_RULES: readonly Rule[] = Object.freeze([
  rule("Dominant", "base", ["giveAuthority"], "Yöneten taraf"),
  rule("Submissive", "base", ["receiveAuthority"], "Yönetimi devreden taraf"),
  rule("Top", "base", ["giveAction"], "Uygulayan taraf"),
  rule("Bottom", "base", ["receiveAction"], "Bedensel deneyimi alan taraf"),
  rule(
    "Slave",
    "archetype",
    ["receiveAuthority", "broadDelegation"],
    "Kapsamlı karar devrini seçen yetişkin",
    "Submissive",
  ),
  rule(
    "Obedient",
    "archetype",
    ["receiveAuthority", "structureReceive"],
    "Açık talimatları izlemeyi seçen taraf",
    "Submissive",
  ),
  rule(
    "Brat",
    "archetype",
    ["receiveAuthority", "challengeReceive"],
    "Şakacı karşı çıkma oyununu başlatan taraf",
    "Submissive",
  ),
  rule(
    "Brat Tamer",
    "archetype",
    ["giveAuthority", "challengeGive"],
    "Şakacı karşı çıkma oyununu yöneten taraf",
    "Dominant",
  ),
  rule(
    "Daddy Dom",
    "archetype",
    ["giveAuthority", "careGive"],
    "Bakım veren yönetici yetişkin",
    "Dominant",
  ),
  rule(
    "little girl",
    "archetype",
    ["receiveAuthority", "careReceive"],
    "Bakım alan oyuncu yetişkin",
    "Submissive",
  ),
  rule(
    "Sadist",
    "channel",
    ["giveAction", "painGive"],
    "Onaylanan acı duyumunu veren taraf",
    "Top",
  ),
  rule(
    "Rope Bunny",
    "channel",
    ["receiveAction", "ropeReceive"],
    "İple bağlanmayı seçen taraf",
    "Bottom",
  ),
  rule(
    "Degradee",
    "channel",
    ["degradationReceive"],
    "Onaylanan simgesel küçümsenmeyi seçen taraf",
  ),
]);

export interface Question {
  id: QuestionId;
  feature: FeatureId | null;
  kind: "eligibility" | "preference" | "clarification";
  prompt: string;
  help: string;
  options: { value: Answer; label: string }[];
}
export interface RuleEvidence {
  role: Role;
  state: Truth;
  conditions: { feature: FeatureId; value: Truth }[];
}
export interface Snapshot {
  answers: Partial<Record<QuestionId, Answer>>;
  version: string;
  context: string;
  status: "asking" | "complete" | "needs_clarification" | "ineligible";
  outcome: "single" | "multiple" | "outside_catalog" | "undetermined";
  nextQuestion: Question | null;
  roles: Role[];
  displayCandidates: Role[];
  primary: Role | null;
  primaryBasis: "single_rule_candidate" | "user_selected" | null;
  unresolvedRoles: Role[];
  evidence: RuleEvidence[];
  answeredCount: number;
  completeness: "rule_complete" | "incomplete";
  measurementValidity: "not_validated";
}
type Answers = Partial<Record<QuestionId, Answer>>;

function contextValue(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > 200
  ) {
    throw new TypeError("Bağlam, 1 ile 200 karakter arasında metin olmalıdır.");
  }
  return value.trim();
}
function truth(answers: Answers, id: FeatureId): Truth {
  const value = answers[`${id}.clarify`] ?? answers[id];
  return value === "yes" || value === "no" ? value : "unknown";
}
function evaluate(answers: Answers): RuleEvidence[] {
  return ROLE_RULES.map((r) => {
    const conditions = r.all.map((feature) => ({
      feature,
      value: truth(answers, feature),
    }));
    const state = conditions.some((c) => c.value === "no")
      ? "no"
      : conditions.every((c) => c.value === "yes")
        ? "yes"
        : "unknown";
    return { role: r.role, state, conditions };
  });
}
function options(): Question["options"] {
  return [
    { value: "yes", label: "Evet" },
    { value: "no", label: "Hayır" },
    { value: "unsure", label: "Emin değilim" },
  ];
}
function eligibilityQuestion(): Question {
  return {
    id: "eligibility",
    feature: null,
    kind: "eligibility",
    prompt:
      "18 yaşını doldurdunuz mu? Form, yalnız yetişkinler arasındaki gönüllü tercihlerinizi mi kapsıyor?",
    help: "Evet, iki koşulu da onaylar. Herkes onayını istediği anda geri alabilir. Bu form izin belgesi değildir.",
    options: options(),
  };
}

/**
 * ECA: answer event -> validate guard -> replace evidence -> recompute -> next field.
 * Gates precede their children. No hidden value is treated as zero/no.
 * Stopping is exact for the declared AND rules, not a claim about latent identity.
 */
export class DedectEngine {
  #context: string;
  #answers: Answers = {};
  #primary: Role | null = null;

  constructor(context: string) {
    this.#context = contextValue(context);
  }

  #next(evidence: RuleEvidence[]): Question | null {
    const relevant = new Set<FeatureId>();
    for (const r of evidence) {
      if (r.state !== "unknown") continue;
      for (const c of r.conditions)
        if (c.value === "unknown") relevant.add(c.feature);
    }
    const candidates = FEATURES.filter((f) => relevant.has(f.id))
      .filter(
        (f) =>
          this.#answers[f.id] === undefined ||
          (this.#answers[f.id] === "unsure" &&
            this.#answers[`${f.id}.clarify`] === undefined),
      )
      .sort((a, b) => {
        // All gates first. More dependent rules first; canonical order breaks scheduling ties only.
        const score = (f: Feature) =>
          (f.gate ? 0 : 100) +
          ROLE_RULES.filter((r) => r.all.includes(f.id)).length;
        return score(b) - score(a) || FEATURES.indexOf(a) - FEATURES.indexOf(b);
      });
    const f = candidates[0];
    if (!f) return null;
    const clarification = this.#answers[f.id] === "unsure";
    return {
      id: clarification ? `${f.id}.clarify` : f.id,
      feature: f.id,
      kind: clarification ? "clarification" : "preference",
      prompt: clarification ? f.clarify : f.prompt,
      help: "Seçtiğiniz ilişkiyi ve dönemi düşünün. İki karşıt tercihe de evet diyebilirsiniz. Emin değilseniz bunu seçin.",
      options: options(),
    };
  }

  snapshot(): Snapshot {
    const eligible = this.#answers.eligibility;
    const base = {
      answers: { ...this.#answers },
      version: MODEL_VERSION,
      context: this.#context,
      answeredCount: Object.keys(this.#answers).length,
      measurementValidity: "not_validated" as const,
    };
    if (eligible !== "yes") {
      return {
        ...base,
        status: eligible === undefined ? "asking" : "ineligible",
        outcome: "undetermined",
        nextQuestion: eligible === undefined ? eligibilityQuestion() : null,
        roles: [],
        displayCandidates: [],
        primary: null,
        primaryBasis: null,
        unresolvedRoles: [],
        evidence: [],
        completeness: "incomplete",
      };
    }
    const evidence = evaluate(this.#answers);
    const roles = evidence.filter((r) => r.state === "yes").map((r) => r.role);
    const unresolvedRoles = evidence
      .filter((r) => r.state === "unknown")
      .map((r) => r.role);
    const complete = unresolvedRoles.length === 0;
    const nextQuestion = complete ? null : this.#next(evidence);
    const refined = new Set(
      ROLE_RULES.filter((r) => roles.includes(r.role)).map((r) => r.refines),
    );
    const displayCandidates = roles.filter((r) => !refined.has(r));
    const automatic =
      displayCandidates.length === 1 ? (displayCandidates[0] ?? null) : null;
    const selected =
      this.#primary !== null && displayCandidates.includes(this.#primary)
        ? this.#primary
        : null;
    return {
      ...base,
      status: complete
        ? "complete"
        : nextQuestion
          ? "asking"
          : "needs_clarification",
      outcome: !complete
        ? "undetermined"
        : displayCandidates.length === 0
          ? "outside_catalog"
          : displayCandidates.length === 1
            ? "single"
            : "multiple",
      nextQuestion,
      roles,
      displayCandidates,
      primary: complete ? (selected ?? automatic) : null,
      primaryBasis: !complete
        ? null
        : selected !== null
          ? "user_selected"
          : automatic !== null
            ? "single_rule_candidate"
            : null,
      unresolvedRoles,
      evidence,
      completeness: complete ? "rule_complete" : "incomplete",
    };
  }

  dispatch(event: unknown): Snapshot {
    if (event === null || typeof event !== "object" || Array.isArray(event)) {
      throw new TypeError("Olay bir nesne olmalıdır.");
    }
    const e = event as Record<string, unknown>;
    if (e.type === "reset" || e.type === "set_context") {
      const context =
        e.type === "set_context" ? contextValue(e.context) : this.#context;
      this.#context = context;
      this.#answers = {};
      this.#primary = null;
      return this.snapshot();
    }
    if (e.type === "choose_primary") {
      const snapshot = this.snapshot();
      if (
        snapshot.status !== "complete" ||
        (e.role !== null &&
          !snapshot.displayCandidates.some((r) => r === e.role))
      ) {
        throw new TypeError(
          "Yalnız tamamlanan sonuçtaki adaylardan birini seçebilirsiniz.",
        );
      }
      this.#primary = e.role as Role | null;
      return this.snapshot();
    }
    if (
      (e.type !== "answer" && e.type !== "revise") ||
      (e.value !== "yes" && e.value !== "no" && e.value !== "unsure")
    ) {
      throw new TypeError("Olay türü veya yanıt geçersiz.");
    }
    const id = e.questionId;
    const validId =
      typeof id === "string" &&
      (id === "eligibility" ||
        FEATURES.some((f) => id === f.id || id === `${f.id}.clarify`));
    if (!validId) throw new TypeError("Soru kimliği geçersiz.");
    const questionId = id as QuestionId;
    if (
      e.type === "answer" &&
      this.snapshot().nextQuestion?.id !== questionId
    ) {
      throw new TypeError("Yalnız açık soruyu yanıtlayabilirsiniz.");
    }
    if (e.type === "revise" && !Object.hasOwn(this.#answers, questionId)) {
      throw new TypeError("Yalnız verdiğiniz bir yanıtı değiştirebilirsiniz.");
    }
    this.#primary = null;
    if (questionId === "eligibility" && e.value !== "yes") this.#answers = {};
    if (FEATURES.some((f) => f.id === questionId)) {
      delete this.#answers[`${questionId}.clarify` as QuestionId];
    }
    this.#answers[questionId] = e.value;
    return this.snapshot();
  }
}

export type {
  DiscoveryEvent,
  DiscoverySnapshot,
  ItemResponse,
} from "./discovery-engine.ts";
// v2: multidimensional discovery. The v1 API above remains compatible.
export {
  assessDimension,
  DiscoveryEngine,
  DiscoveryEngine as default,
} from "./discovery-engine.ts";
