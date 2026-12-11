import type {
  DiscoveryEvent,
  DiscoverySnapshot,
  ItemResponse,
} from "../dedect.ts";
import { DiscoveryEngine } from "../dedect.ts";
import type { AxisStatus, IdentityResponse } from "../discovery-engine.ts";
import type { DiscoveryItem } from "../role-model.ts";
import {
  DIMENSIONS,
  DISCOVERY_ROLES,
  DISCOVERY_VERSION,
  MOTIVES,
} from "../role-model.ts";

import { ICONS, type IconName } from "./icons.ts";
import { journeyProgress } from "./journey.ts";

/** Süs ikonu. Ekran okuyucu ikonu okumaz. */
function icon(name: IconName, className = "icon"): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 256 256");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", className);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}
const roleIcons: Record<string, IconName> = {
  Dominant: "crown",
  Submissive: "hands-praying",
  Top: "hand-pointing",
  Bottom: "hand-palm",
  Slave: "lock-key",
  Obedient: "seal-check",
  Sadist: "lightning",
  "Rope Bunny": "rabbit",
  Degradee: "megaphone",
  Brat: "smiley-wink",
  "Brat Tamer": "lasso",
  "Daddy Dom": "shield-star",
  Little: "balloon",
  Switch: "arrows-left-right",
  Masochist: "fire",
  Rigger: "link",
  Degrader: "megaphone",
  "Master / Owner": "key",
  Caregiver: "hand-heart",
};
/** Form bu cihaza kaydedilince true olur. Kayıt yalnız sayfa dosyasını kapsar. */
let offlineReady = false;
function offlineChip(): HTMLElement {
  const chip = node(
    "p",
    "offline-chip",
    " Form bu cihaza kaydedildi. Form internet olmadan da açılır.",
  );
  chip.id = "offline-ready";
  chip.prepend(icon("cloud-check"));
  return chip;
}

const engine = new DiscoveryEngine();
const root = document.querySelector<HTMLElement>("#app");
if (!root) throw new Error("Form kökü bulunamadı.");
const app: HTMLElement = root;
let editing: string | null = null;
let resetPending = false;
/** Kişi sonucu sorular bitmeden açtıysa true olur. */
let showResults = false;
/** Yanıtlanan ifadelerin sırası. “Geri” düğmesi bu sırayı kullanır. */
const trail: string[] = [];
/** Son cevaptan sonra oyuncu panelinde kısa süre görünen ödül yazısı. */
let flash = "";
/** Art arda verilen cevap sayısı. “Geri” düğmesi seriyi sıfırlar. */
let streak = 0;
/** Seviyeyle açılan avatarlar. Avatar yalnız cevap sayısına bağlıdır. */
const AVATARS: IconName[] = [
  "heart-fill",
  "rabbit",
  "smiley-wink",
  "balloon",
  "shield-star",
  "crown",
];
let observer: ResizeObserver | null = null;
const itemMap = new Map(
  DIMENSIONS.flatMap((d) => d.items.map((i) => [i.id, i] as const)),
);
/**
 * İfadeler Evet ve Hayır ile yanıtlanır.
 * Motor 0 ile 4 arası puan bekler. Evet 3, Hayır 1 puan sayılır.
 * Böylece karışık yanıtlar "Bağlama göre değişiyor" sınıfına düşmez.
 * İki Evet "Belirgin ilgi", bütün Hayır yanıtları "İlgi düşük" verir.
 */
const YES = 3;
const NO = 1;
const statuses: Record<AxisStatus, string> = {
  high: "Belirgin ilgi",
  low: "İlgi düşük",
  explore: "Keşfe açık",
  varies: "Bağlama göre değişiyor",
  insufficient: "Yeterli veri yok",
  excluded: "Öneri kapalı",
};
function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
function button(
  text: string,
  className: string,
  action: () => void,
): HTMLButtonElement {
  const el = node("button", className, text);
  el.type = "button";
  el.tabIndex = 0;
  el.addEventListener("click", (event) => {
    if (event.detail <= 1) action();
  });
  return el;
}
function focus(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  target.focus({ preventScroll: true });
  const rect = target.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight)
    target.scrollIntoView({ block: "nearest", behavior: "auto" });
}
function apply(event: DiscoveryEvent, target = "question-title"): void {
  try {
    const before = journeyProgress(engine.snapshot());
    const state = engine.dispatch(event);
    const after = journeyProgress(state);
    flash =
      after.stars > before.stars
        ? after.level.n > before.level.n
          ? `Seviye atladınız: ${after.level.name}! Yeni avatar açıldı.`
          : "+1 ★"
        : "";
    if (event.type === "answer") streak += 1;
    if (event.type === "clear_answer" || event.type === "reset") streak = 0;
    if (event.type === "answer") {
      const at = trail.indexOf(event.itemId);
      if (at >= 0) trail.splice(at, 1);
      trail.push(event.itemId);
    }
    if (
      event.type === "reset" ||
      event.type === "eligibility" ||
      event.type === "frame"
    ) {
      trail.length = 0;
      showResults = false;
    }
    editing = null;
    resetPending = false;
    render(state);
    focus(target);
    const live = document.getElementById("announcement");
    if (live)
      live.textContent =
        state.eligible === false
          ? "Form durduruldu. İki bağlamdaki yanıtlar silindi."
          : state.status === "gate"
            ? "Yanıtlar silindi. Yeniden başlamak için giriş sorusunu yanıtlayın."
            : state.status === "frame"
              ? "Giriş yanıtınız alındı. Bağlam seçimini yapabilirsiniz."
              : event.type === "frame"
                ? "Bağlam değişti. Bu bağlamın yanıtları ve sonucu açıldı."
                : event.type === "identity"
                  ? "Seçtiğiniz rol adı güncellendi."
                  : event.type === "motive"
                    ? "Tercihinizin nedenleri güncellendi. Rol sonucu değişmedi."
                    : state.next
                      ? "Yanıtınız alındı. Sorular ve sonuç güncellendi."
                      : "Bu turdaki sorular bitti. Eksik verileri ve sonucu inceleyebilirsiniz.";
  } catch (error: unknown) {
    const alert = document.getElementById("error");
    if (alert)
      alert.textContent =
        error instanceof Error ? error.message : "İşlem tamamlanamadı.";
  }
}
function responseLabel(value: ItemResponse | undefined): string {
  return value === undefined
    ? "Yanıt yok"
    : value === "unsure"
      ? "Emin değilim"
      : value === "skip"
        ? "Yanıtlamak istemiyorum"
        : value >= 3
          ? "Evet"
          : value <= 1
            ? "Hayır"
            : "Kararsızım";
}
function pressed(control: HTMLButtonElement, on: boolean): void {
  control.setAttribute("aria-pressed", String(on));
}
function answerGroup(
  item: DiscoveryItem,
  state: DiscoverySnapshot,
): HTMLElement {
  const group = node("div", "answers rating-answers");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Bu ifade size uyuyor mu?");
  for (const value of [YES, NO] as const) {
    const control = button(
      responseLabel(value),
      value === "unsure" || value === "skip"
        ? "answer answer-unsure"
        : "answer answer-binary",
      () => {
        const returnTo = editing ? `edit-${item.id}` : "question-title";
        apply({ type: "answer", itemId: item.id, value }, returnTo);
      },
    );
    control.dataset.rating = String(value);
    pressed(control, state.answers[item.id] === value);
    group.append(control);
  }
  return group;
}
function frameControls(state: DiscoverySnapshot): HTMLElement {
  const group = node("div", "choice-row");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Yanıt bağlamı");
  for (const [value, text] of [
    ["real", "Gerçekte istediğim"],
    ["fantasy", "Yalnız hayalimde"],
  ] as const) {
    const control = button(text, "answer", () =>
      apply({ type: "frame", value }),
    );
    control.dataset.frame = value;
    pressed(control, state.frame === value);
    group.append(control);
  }
  return group;
}
function question(state: DiscoverySnapshot): HTMLElement {
  const section = node("section", "question");
  section.id = "question";
  section.setAttribute("aria-labelledby", "question-title");
  const title = node("h2", "question-title");
  title.id = "question-title";
  title.tabIndex = -1;
  if (state.status === "gate") {
    title.textContent =
      "18 yaşını doldurdunuz mu? Form yalnız yetişkinler arasındaki gönüllü tercihleriniz için mi?";
    section.append(
      title,
      node(
        "p",
        "question-help",
        "Bu formdaki yanıtınız, gelecekteki bir etkinlik için izin oluşturmaz.",
      ),
    );
    const group = node("div", "answers");
    for (const [value, label] of [
      [true, "Evet, bu koşulları karşılıyorum"],
      [false, "Hayır"],
    ] as const) {
      const control = button(
        label,
        value ? "answer answer-yes" : "answer",
        () => apply({ type: "eligibility", value }),
      );
      control.dataset.eligibility = String(value);
      group.append(control);
    }
    section.append(group);
    if (state.eligible === false)
      section.append(
        node(
          "p",
          "question-help",
          "Form durduruldu. Tercih yanıtları silindi.",
        ),
      );
    return section;
  }
  if (state.status === "frame") {
    title.textContent = "Bu turda hangi isteğinizi inceleyelim?";
    section.append(
      title,
      node(
        "p",
        "question-help",
        "Hayal ile gerçek isteğin yanıtları ayrı tutulur. Sonradan geçiş yapabilirsiniz.",
      ),
      frameControls(state),
    );
    return section;
  }
  const item = editing
    ? itemMap.get(editing)
    : state.next?.kind === "item"
      ? state.next.item
      : undefined;
  if (item) {
    const dimension = DIMENSIONS.find((d) => d.id === item.dimensionId);
    section.dataset.item = item.id;
    section.append(
      node("p", "eyebrow", `${dimension?.label} · ${item.position + 1}. ifade`),
    );
    title.textContent = item.prompt;
    section.append(
      title,
      node("p", "question-help", dimension?.meaning ?? ""),
      answerGroup(item, state),
    );
    if (editing) {
      section.dataset.editing = "true";
      const cancel = button("Düzenlemeyi kapat", "text-button", () => {
        const id = editing;
        editing = null;
        render(engine.snapshot());
        if (id) focus(`edit-${id}`);
      });
      cancel.id = "cancel-edit";
      const actions = node("div", "editor-actions");
      actions.append(cancel);
      if (state.answers[item.id] !== undefined)
        actions.append(
          button("Bu yanıtı temizle", "text-button", () => {
            apply({ type: "clear_answer", itemId: item.id }, `edit-${item.id}`);
          }),
        );
      section.append(actions);
    } else
      section.append(
        button("Bu konuya dayanan önerileri kapat", "text-button", () => {
          apply({
            type: "exclude",
            dimensionId: item.dimensionId,
            value: true,
          });
        }),
      );
    return section;
  }
  if (state.next?.kind === "joint") {
    const next = state.next;
    section.dataset.joint = next.roleId;
    title.textContent = next.prompt;
    section.append(
      node("p", "eyebrow", "Birlikte istenen tercihler"),
      title,
      node(
        "p",
        "question-help",
        "Ayrı ilgilerin aynı bağlamda birleştiğini varsaymıyoruz.",
      ),
    );
    const group = node("div", "answers");
    for (const [value, label] of [
      ["yes", "Evet"],
      ["no", "Hayır"],
    ] as const)
      group.append(
        button(label, "answer", () =>
          apply({ type: "joint", roleId: next.roleId, value }),
        ),
      );
    section.append(group);
    return section;
  }
  if (state.next?.kind === "clarify") {
    const next = state.next;
    section.dataset.clarify = next.dimensionId;
    title.textContent = next.prompt;
    section.append(
      node(
        "p",
        "eyebrow",
        DIMENSIONS.find((d) => d.id === next.dimensionId)?.label,
      ),
      title,
      node(
        "p",
        "question-help",
        "Farklı yanıtlar hata sayılmaz. Açıklamanız önceki puanları değiştirmez.",
      ),
    );
    const group = node("div", "answers");
    for (const [value, label] of [
      ["scenario", "Etkinlik veya koşul değişiyor"],
      ["partner", "Partner veya dönem değişiyor"],
      ["meaning", "İfadeleri farklı anlamlarda okudum"],
      ["unsure", "Henüz bilmiyorum"],
    ] as const)
      group.append(
        button(label, "answer", () =>
          apply({ type: "clarify", dimensionId: next.dimensionId, value }),
        ),
      );
    section.append(group);
    return section;
  }
  title.textContent = "Bu turdaki sorular bitti";
  section.append(
    title,
    node(
      "p",
      "question-help",
      state.axes.some((a) => a.status === "insufficient")
        ? "Bazı konularda veri eksik. İsterseniz yanıtlarınızı değiştirebilirsiniz."
        : "Tercihlerinizi ve önerilen rol adlarını inceleyebilirsiniz.",
    ),
    button("Sonucu inceleyin", "answer answer-yes", () =>
      focus("result-title"),
    ),
  );
  return section;
}
function scrollLabel(text: string, roleId = ""): HTMLElement {
  const scroll = node("div", "primary-scroll");
  const name = node("h3", "role-name", text);
  const mark = roleIcons[roleId];
  if (mark) name.prepend(icon(mark), " ");
  scroll.append(name);
  scroll.addEventListener("keydown", (event) => {
    if (
      event.target !== scroll ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      scroll.scrollWidth <= scroll.clientWidth
    )
      return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scroll.scrollBy({
        left: (event.key === "ArrowRight" ? 1 : -1) * scroll.clientWidth,
        behavior: "auto",
      });
    }
  });
  return scroll;
}
function results(state: DiscoverySnapshot, openKeys: Set<string>): HTMLElement {
  const section = node("aside", "result");
  section.id = "result";
  section.setAttribute("aria-labelledby", "result-title");
  const title = node("h2", "result-title", "Karakter kartınız");
  title.id = "result-title";
  title.tabIndex = -1;
  section.append(
    node(
      "p",
      "eyebrow",
      state.frame === "fantasy"
        ? "YALNIZ HAYAL BAĞLAMI"
        : "GERÇEK İSTEK BAĞLAMI",
    ),
    title,
  );
  if (!state.frame) {
    section.append(
      node(
        "p",
        "result-summary",
        "Yanıt verdikçe desteklenen tercihler burada görünecek.",
      ),
    );
    return section;
  }
  section.append(
    node(
      "p",
      "result-summary",
      `${state.assessedCount} konu değerlendirildi. Toplam ${DIMENSIONS.length} konu var.`,
    ),
    node(
      "p",
      "caption",
      "Öneri, kişisel kimliğiniz değildir. Hangi adı kullanacağınıza siz karar verirsiniz.",
    ),
  );
  const adopted = node("div", "adopted");
  adopted.id = "adopted";
  adopted.append(node("h3", "", "Kendiniz için seçtiğiniz adlar"));
  adopted.append(
    node(
      "p",
      "",
      state.adopted.length
        ? state.adopted
            .map((id) => (id === "Little" ? state.alias : id))
            .join(", ")
        : "Henüz bir rol adı seçmediniz.",
    ),
  );
  section.append(adopted);
  if (!state.supported.length)
    section.append(
      node(
        "p",
        "result-note",
        state.status === "review"
          ? "Bu yanıtlarla güçlü bir rol önerisi oluşmadı. Eksik veya değişen tercihleri aşağıda görebilirsiniz."
          : "Henüz yeterli ortak kanıt yok. Tek bir yanıtla rol önermiyoruz.",
      ),
    );
  for (const id of state.supported) {
    const role = DISCOVERY_ROLES.find((r) => r.id === id);
    if (!role) continue;
    const card = node("article", "role-entry");
    card.dataset.role = id;
    card.append(
      scrollLabel(id === "Little" ? state.alias : role.label, id),
      node("p", "", role.description),
    );
    if (!role.target)
      card.append(node("p", "caption", "İlk 13 rolün dışındaki ek seçenek."));
    const evidence = node(
      "p",
      "caption",
      `Dayanak: ${role.dimensions.map((d) => DIMENSIONS.find((a) => a.id === d)?.label).join(", ")}.`,
    );
    card.append(evidence);
    if (
      role.dimensions.some(
        (d) => state.axes.find((a) => a.id === d)?.nearBoundary,
      )
    )
      card.append(
        node(
          "p",
          "caption",
          "Sonuç eşik sınırına yakın. Bir basamaklık yanıt değişimi sonucu etkileyebilir.",
        ),
      );
    const choices = node("div", "identity-choices");
    choices.setAttribute("role", "group");
    choices.setAttribute(
      "aria-label",
      `${role.label} adı hakkındaki seçiminiz`,
    );
    const entries: [IdentityResponse, string][] = [
      ["adopt", "Bu adı seçiyorum"],
      ["description", "Tarif uyuyor, adı kullanmıyorum"],
      ["reject", "Bu ad bana uymuyor"],
      ["undecided", "Henüz karar vermedim"],
    ];
    for (const [value, label] of entries) {
      const control = button(label, "answer", () =>
        apply({ type: "identity", roleId: id, value }, "result-title"),
      );
      control.dataset.identity = value;
      control.setAttribute("aria-label", `${role.label}: ${label}`);
      pressed(control, state.identity[id] === value);
      choices.append(control);
    }
    card.append(choices);
    if (id === "Little" && state.identity.Little === "adopt") {
      const aliases = node("div", "choice-row");
      for (const value of ["Little", "little girl"] as const) {
        const control = button(value, "answer", () =>
          apply({ type: "alias", value }, "result-title"),
        );
        pressed(control, state.alias === value);
        aliases.append(control);
      }
      card.append(
        node(
          "p",
          "caption",
          "İsterseniz kullandığınız adı seçin. Cinsiyet çıkarımı yapılmaz.",
        ),
        aliases,
      );
    }
    const motives = node("details", "explanation");
    const key = `motives-${DISCOVERY_ROLES.indexOf(role)}`;
    motives.dataset.key = key;
    motives.open = openKeys.has(key);
    motives.dataset.motives = id;
    motives.append(
      node("summary", "", "Bu tercih neden çekici geliyor?"),
      node(
        "p",
        "caption",
        "Bu bölüm isteğe bağlıdır. Birden fazla neden seçebilirsiniz.",
      ),
      node(
        "p",
        "caption",
        "Liste bütün nedenleri kapsamaz. Seçimleriniz rol sonucunu değiştirmez.",
      ),
    );
    const motiveChoices = node("div", "identity-choices");
    motiveChoices.setAttribute("role", "group");
    motiveChoices.setAttribute(
      "aria-label",
      `${role.label} tercihinin nedenleri`,
    );
    for (const motive of MOTIVES) {
      const controlId = `${key}-${motive.id}`;
      const selected = state.motives[id]?.includes(motive.id) ?? false;
      const control = button(motive.label, "answer", () =>
        apply(
          {
            type: "motive",
            roleId: id,
            motiveId: motive.id,
            selected: !selected,
          },
          controlId,
        ),
      );
      control.id = controlId;
      control.dataset.motive = motive.id;
      pressed(control, selected);
      motiveChoices.append(control);
    }
    motives.append(motiveChoices);
    card.append(motives);
    section.append(card);
  }
  const pending = state.roles.filter((r) => r.status === "needs_confirmation");
  if (pending.length)
    section.append(
      node(
        "p",
        "result-note",
        `Birleşim onayı bekleniyor: ${pending.map((r) => r.id).join(", ")}.`,
      ),
    );
  if (state.roles.some((r) => r.status === "context"))
    section.append(
      node(
        "p",
        "result-note",
        "Bazı yanıtlar bağlama göre değişiyor. Sistem bu farkları ortalamayla gizlemiyor.",
      ),
    );
  section.append(
    node(
      "p",
      "result-note caption",
      "Bu adlardan hiçbirini seçmek zorunda değilsiniz. Tercihiniz listede bulunmayabilir.",
    ),
  );
  return section;
}
function topicDetails(
  state: DiscoverySnapshot,
  openKeys: Set<string>,
): HTMLElement {
  const section = node("section", "history");
  section.id = "history";
  section.append(
    node("h2", "", "Bütün konular ve yanıtlarınız"),
    node(
      "p",
      "secondary",
      "Bir konuya dokunun. Yanıtlarınızı görür ve değiştirebilirsiniz.",
    ),
  );
  const grid = node("div", "topic-grid");
  section.append(grid);
  for (const dimension of DIMENSIONS) {
    const axis = state.axes.find((a) => a.id === dimension.id);
    if (!axis) continue;
    const details = node("details", "topic");
    details.dataset.topic = dimension.id;
    details.dataset.key = dimension.id;
    details.open = openKeys.has(dimension.id);
    const summary = node("summary", "topic-summary");
    const status = node("span", "topic-status", statuses[axis.status]);
    status.dataset.status = axis.status;
    const count = node("span", "topic-count", `${axis.numericCount}/3`);
    count.setAttribute("aria-label", `${axis.numericCount} yanıt, 3 yanıt içinden`);
    const meta = node("span", "topic-meta");
    meta.append(status, count);
    summary.append(node("span", "topic-name", dimension.label), meta);
    details.append(summary, node("p", "caption", dimension.meaning));
    if (axis.status === "insufficient" && axis.numericCount > 0)
      details.append(
        node(
          "p",
          "caption",
          "Eksik yanıtlar sonucu değiştirebilir. Bu konu henüz kesinleşmedi.",
        ),
      );
    if (axis.status === "varies") {
      details.append(
        node(
          "p",
          "caption",
          "Yanıtlar arasında en az 3 basamak fark var. Bu farkı açıklamak isteyebilirsiniz.",
        ),
      );
      const clarification = node("div", "answers");
      clarification.setAttribute("role", "group");
      clarification.setAttribute("aria-label", "Yanıt farkının nedeni");
      for (const [value, label] of [
        ["scenario", "Etkinlik veya koşul değişiyor"],
        ["partner", "Partner veya dönem değişiyor"],
        ["meaning", "İfadeleri farklı anlamlarda okudum"],
        ["unsure", "Henüz bilmiyorum"],
      ] as const) {
        const control = button(label, "answer", () =>
          apply(
            { type: "clarify", dimensionId: dimension.id, value },
            `clarify-${dimension.id}-${value}`,
          ),
        );
        control.id = `clarify-${dimension.id}-${value}`;
        pressed(control, state.clarification[dimension.id] === value);
        clarification.append(control);
      }
      details.append(
        clarification,
        node("p", "caption", "Bu açıklama yanıt puanlarını değiştirmez."),
      );
    }
    const list = node("ol", "item-list");
    for (const item of dimension.items) {
      const li = node("li", "history-entry");
      li.append(
        node("p", "history-prompt", item.prompt),
        node(
          "p",
          "history-answer",
          state.omitted.includes(item.id)
            ? "Sonucu değiştirmediği için sorulmadı."
            : responseLabel(state.answers[item.id]),
        ),
      );
      const edit = button(
        state.answers[item.id] === undefined ? "Yanıtla" : "Değiştir",
        "text-button",
        () => {
          editing = item.id;
          render(engine.snapshot());
          focus("question-title");
        },
      );
      edit.dataset.edit = item.id;
      edit.id = `edit-${item.id}`;
      edit.setAttribute(
        "aria-label",
        `${edit.textContent}: ${dimension.label}, ${item.position + 1}. yanıt`,
      );
      edit.disabled = axis.status === "excluded";
      li.append(edit);
      list.append(li);
    }
    details.append(list);
    const exclude = button(
      axis.status === "excluded"
        ? "Bu konunun önerilerini aç"
        : "Bu konunun önerilerini kapat",
      "text-button",
      () => {
        apply(
          {
            type: "exclude",
            dimensionId: dimension.id,
            value: axis.status !== "excluded",
          },
          `topic-control-${dimension.id}`,
        );
      },
    );
    exclude.id = `topic-control-${dimension.id}`;
    details.append(exclude);
    const extra = node("details", "optional");
    extra.dataset.key = `extra-${dimension.id}`;
    extra.open = openKeys.has(`extra-${dimension.id}`);
    extra.append(
      node("summary", "", "İsterseniz deneyim bilgisi ekleyin"),
      node("p", "caption", "Denememiş olmak ilgi puanınızı düşürmez."),
    );
    const choices = node("div", "answers");
    for (const [value, label] of [
      ["not_tried", "Daha önce denemedim"],
      ["tried", "Daha önce denedim"],
      ["prefer_not", "Belirtmek istemiyorum"],
    ] as const) {
      const control = button(label, "answer", () =>
        apply(
          { type: "experience", dimensionId: dimension.id, value },
          `experience-${dimension.id}-${value}`,
        ),
      );
      control.id = `experience-${dimension.id}-${value}`;
      pressed(control, state.experience[dimension.id] === value);
      choices.append(control);
    }
    extra.append(choices);
    details.append(extra);
    grid.append(details);
  }
  const combined = node("details", "topic");
  combined.dataset.key = "combined";
  combined.open = openKeys.has("combined");
  combined.append(node("summary", "", "Birleşim yanıtlarını inceleyin"));
  for (const role of DISCOVERY_ROLES.filter((r) => r.joint)) {
    const canAnswer = role.dimensions.every(
      (d) => state.axes.find((a) => a.id === d)?.status === "high",
    );
    combined.append(node("p", "", role.joint));
    const choices = node("div", "answers");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", `${role.label} birleşim onayı`);
    for (const [value, label] of [
      ["yes", "Evet"],
      ["no", "Hayır"],
    ] as const) {
      const control = button(label, "answer", () =>
        apply({ type: "joint", roleId: role.id, value }, "result-title"),
      );
      control.disabled = !canAnswer;
      pressed(control, state.joint[role.id] === value);
      choices.append(control);
    }
    combined.append(choices);
    if (!canAnswer)
      combined.append(
        node(
          "p",
          "caption",
          "Bu birleşimin tüm konularında belirgin ilgi henüz desteklenmedi.",
        ),
      );
  }
  section.append(combined);
  return section;
}
function fill0(percent: number): HTMLElement {
  const fill = node("span", "journey-fill");
  fill.style.setProperty("--journey-progress", `${percent}%`);
  return fill;
}
/**
 * Kartı sağa sürüklemek “Evet”, sola sürüklemek “Hayır” demektir.
 * Sağ ve sol ok tuşları da aynı işi yapar. Düğmeler her zaman çalışır.
 */
function makeSwipeCard(
  card: HTMLElement,
  yes: HTMLButtonElement,
  no: HTMLButtonElement,
): void {
  card.classList.add("game-card");
  const stampYes = node("span", "stamp stamp-yes", "EVET");
  const stampNo = node("span", "stamp stamp-no", "HAYIR");
  for (const s of [stampYes, stampNo]) s.setAttribute("aria-hidden", "true");
  card.append(stampYes, stampNo);
  let startX = 0;
  let dx = 0;
  let dragging = false;
  const move = (x: number) => {
    dx = x;
    card.style.setProperty("--dx", `${dx}px`);
    card.style.setProperty("--lean", String(Math.max(-1, Math.min(1, dx / 120))));
  };
  const fly = (answer: HTMLButtonElement, direction: 1 | -1) => {
    card.dataset.fly = direction > 0 ? "yes" : "no";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => answer.click(), reduce ? 0 : 220);
  };
  card.addEventListener("pointerdown", (event) => {
    if ((event.target as HTMLElement).closest("button, a, summary")) return;
    dragging = true;
    startX = event.clientX;
    card.setPointerCapture(event.pointerId);
    card.dataset.dragging = "true";
  });
  card.addEventListener("pointermove", (event) => {
    if (dragging) move(event.clientX - startX);
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    delete card.dataset.dragging;
    if (dx > 110) fly(yes, 1);
    else if (dx < -110) fly(no, -1);
    else move(0);
  };
  card.addEventListener("pointerup", end);
  card.addEventListener("pointercancel", end);
  swipeKeys = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || card.dataset.fly)
      return;
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [role='radiogroup']")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(140);
      fly(yes, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-140);
      fly(no, -1);
    }
  };
}
let swipeKeys: ((event: KeyboardEvent) => void) | null = null;
document.addEventListener("keydown", (event) => swipeKeys?.(event));
/** Kişinin yolculukta nerede olduğunu gösteren adım çizgisi. */
function stepper(state: DiscoverySnapshot): HTMLElement {
  const steps = ["Giriş", "Dünya", "Görevler", "Karakter"];
  const current =
    state.status === "gate"
      ? 0
      : state.status === "frame"
        ? 1
        : state.status === "review"
          ? 3
          : 2;
  const list = node("ol", "stepper");
  list.setAttribute("aria-label", "Formdaki adımlar");
  for (const [index, label] of steps.entries()) {
    const item = node("li", "step");
    item.dataset.state =
      index < current ? "done" : index === current ? "current" : "next";
    if (index === current) item.setAttribute("aria-current", "step");
    const dot = node("span", "step-dot", index < current ? "" : String(index + 1));
    dot.setAttribute("aria-hidden", "true");
    if (index < current) dot.append(icon("seal-check"));
    item.append(dot, node("span", "step-label", label));
    list.append(item);
  }
  return list;
}
function journey(
  state: DiscoverySnapshot,
  openKeys: Set<string>,
  compact = false,
): HTMLElement {
  const progress = journeyProgress(state);
  const section = node("section", "journey");
  section.id = "journey";
  section.setAttribute("aria-labelledby", "journey-title");
  const heading = node("div", "journey-heading");
  const title = node("h2", "", compact ? "Oyuncu" : "Oyuncu paneli");
  title.id = "journey-title";
  heading.append(
    title,
    node("p", "journey-count", `Görev ${progress.handled} / ${progress.total}`),
  );
  const stars = node("p", "journey-stars");
  stars.setAttribute("aria-hidden", "true");
  const filled = progress.stars % 10 || (progress.stars ? 10 : 0);
  for (let i = 0; i < 10; i++)
    stars.append(
      icon(
        i < filled ? "star-fill" : "star",
        i < filled ? "icon" : "icon journey-star-empty",
      ),
    );
  const level = node(
    "p",
    "journey-level",
    `Seviye ${progress.level.n}: ${progress.level.name}. ${progress.stars} yıldızınız var.`,
  );
  level.id = "journey-level";
  const next = node(
    "p",
    "caption",
    progress.next
      ? `“${progress.next.label}” rozetine ${progress.next.remaining} adım kaldı.`
      : "Bütün rozetleri kazandınız.",
  );
  next.id = "journey-next";
  const meter = node("div", "journey-track");
  if (compact) section.classList.add("journey-compact");
  meter.id = "journey-meter";
  meter.setAttribute("role", "progressbar");
  meter.setAttribute("aria-label", "Ele alınan ifadeler");
  meter.setAttribute("aria-valuemin", "0");
  meter.setAttribute("aria-valuemax", String(progress.total));
  meter.setAttribute("aria-valuenow", String(progress.handled));
  meter.setAttribute(
    "aria-valuetext",
    `${progress.total} ifadenin ${progress.handled} tanesi ele alındı. Bu, rol doğruluğu değildir.`,
  );
  const fill = node("span", "journey-fill");
  fill.style.setProperty("--journey-progress", `${progress.percent}%`);
  meter.append(fill);
  if (compact) {
    meter.append(fill0(progress.percent));
    const avatar = node("span", "hud-avatar");
    avatar.setAttribute("aria-hidden", "true");
    avatar.append(icon(AVATARS[progress.level.n - 1] ?? "heart-fill"));
    heading.prepend(avatar);
    if (streak >= 3)
      heading.append(node("p", "hud-streak", `Seri ×${streak}`));
    const current =
      state.next?.kind === "item" ? state.next.item.id.split(".")[0] : "";
    const map = node("ol", "world-map");
    map.setAttribute("aria-hidden", "true");
    for (const d of DIMENSIONS) {
      const stop = node("li", "world-stop");
      const done =
        state.excluded[d.id] ||
        d.items.every(
          (i) =>
            state.answers[i.id] !== undefined || state.omitted.includes(i.id),
        );
      stop.dataset.state =
        d.id === current ? "here" : done ? "done" : "ahead";
      map.append(stop);
    }
    section.append(heading, map, stars, level, meter);
    if (flash) {
      const pop = node("p", "hud-flash", flash);
      pop.setAttribute("aria-hidden", "true");
      section.append(pop);
    }
    return section;
  }
  const note = node(
    "p",
    "journey-note",
    progress.complete
      ? "Yanıt turunuz tamamlandı. Sonucu ve eksik bilgileri inceleyebilirsiniz."
      : progress.pending === "joint"
        ? "İfade turu bitti. Birlikte istediğiniz tercihleri netleştirebilirsiniz."
        : progress.pending === "clarify"
          ? "İfade turu bitti. Değişen yanıtlarınız için bir açıklama seçebilirsiniz."
          : "Acele etmeniz gerekmiyor. Her yanıt keşfin bir parçası.",
  );
  note.id = "journey-note";
  const details = node("div", "journey-milestones");
  details.append(
    node(
      "h3",
      "journey-milestones-title",
      `Başarımlar: ${progress.milestones.filter((m) => m.earned).length} / 4`,
    ),
    node(
      "p",
      "caption",
      "Yanıtladığınız, atlanan ve kapattığınız ifadeler sayılır. Belirsiz yanıtlar da eşit yer tutar.",
    ),
    node(
      "p",
      "caption",
      "Rozetler bu bağlamdaki ilerlemeyi gösterir. Rolünüzü veya değerinizi ölçmez.",
    ),
  );
  const list = node("ol", "journey-badges");
  for (const [index, milestone] of progress.milestones.entries()) {
    const item = node("li", "journey-badge");
    item.dataset.milestone = milestone.id;
    item.dataset.earned = String(milestone.earned);
    const seal = node("span", "journey-seal");
    seal.setAttribute("aria-hidden", "true");
    seal.dataset.index = String(index + 1);
    seal.append(icon(milestone.icon));
    const copy = node("div", "");
    copy.append(
      node("h3", "", milestone.label),
      node("p", "caption", milestone.detail),
      node("p", "journey-state", milestone.earned ? "Tamamlandı" : "Sırada"),
    );
    item.append(seal, copy);
    list.append(item);
  }
  details.append(list);
  section.append(heading, stars, level, next, meter, note, details);
  return section;
}
function render(state: DiscoverySnapshot): void {
  const openKeys = new Set(
    [
      ...app.querySelectorAll<HTMLDetailsElement>("details[open][data-key]"),
    ].map((d) => d.dataset.key ?? ""),
  );
  const header = node("header", "masthead");
  header.append(
    (() => {
      const brand = node("p", "brand", " CDXDLG");
      brand.prepend(icon("heart-fill"));
      return brand;
    })(),
    node("p", "privacy", "Yanıtlar yalnız bu sayfada tutulur."),
  );
  if (offlineReady) header.append(offlineChip());
  const body = node("main");
  swipeKeys = null;
  body.append(stepper(state));
  // Slayt görünümü: her ekranda tek soru. Sonuç ayrı bir ekrandır.
  const resultView =
    state.status === "review" || (showResults && state.frame !== null);
  if (!resultView) {
    if (state.frame) body.append(journey(state, openKeys, true));
    const slide = question(state);
    slide.classList.add("slide");
    if (state.frame && state.next) {
      const quest = node(
        "p",
        "quest-chip",
        ` Görev ${state.answeredCount + 1}`,
      );
      quest.prepend(icon("sparkle"));
      slide.prepend(quest);
    }
    slide.dataset.slide =
      state.next && "itemId" in state.next
        ? String(state.next.itemId)
        : state.status;
    // Soru metni sabit yükseklikte bir kutuya girer.
    // Böylece düğmeler her slaytta aynı yerde durur ve fare yerinden oynamaz.
    const group = slide.querySelector(":scope > .answers, :scope > .choice-row");
    if (group) {
      const text = node("div", "slide-text");
      while (slide.firstChild && slide.firstChild !== group)
        text.append(slide.firstChild);
      slide.prepend(text);
    }
    const yes = slide.querySelector<HTMLButtonElement>('[data-rating="3"]');
    const no = slide.querySelector<HTMLButtonElement>('[data-rating="1"]');
    if (yes && no) makeSwipeCard(slide, yes, no);
    const nav = node("div", "slide-nav");
    if (trail.length) {
      const back = button(" Geri", "slide-back", () => {
        const last = trail.pop();
        if (last) apply({ type: "clear_answer", itemId: last });
      });
      back.id = "slide-back";
      nav.append(back);
    }
    if (state.frame && state.answeredCount > 0) {
      const peek = button("Ara sonucu gör", "text-button", () => {
        showResults = true;
        render(engine.snapshot());
        focus("result-title");
      });
      peek.id = "slide-result";
      nav.append(peek);
    }
    slide.append(nav);
    const deck = node("div", "deck");
    deck.append(slide);
    body.append(deck);
  }
  if (resultView) {
    const toolbar = node("div", "toolbar");
    toolbar.append(frameControls(state));
    body.append(toolbar, journey(state, openKeys));
    if (state.status !== "review") {
      const resume = button("Sorulara dön", "answer answer-yes", () => {
        showResults = false;
        render(engine.snapshot());
        focus("question-title");
      });
      resume.id = "slide-resume";
      body.append(resume);
    }
    body.append(results(state, openKeys));
  }
  if (resultView) {
    const method = node("details", "method");
    method.dataset.key = "method";
    method.open = openKeys.has("method");
    method.append(
      node("summary", "", "Sorular neden azalıyor?"),
      node(
        "p",
        "",
        "Motor, yalnız sonucu değiştiremeyecek soruları atlar. Emin olmadığınız yanıtları düşük puan saymaz.",
      ),
      node(
        "p",
        "caption",
        `Bu bağlamda ${state.omitted.length} ifade bu kuralla atlandı.`,
      ),
    );
    const toggle = button(
      state.mode === "adaptive"
        ? `${state.totalItems} ifadenin tamamını göster`
        : "Yalnız gerekli soruları göster",
      "text-button",
      () => {
        apply({
          type: "mode",
          value: state.mode === "adaptive" ? "full" : "adaptive",
        });
      },
    );
    toggle.id = "question-mode";
    method.append(toggle);
    body.append(method, topicDetails(state, openKeys));
  }
  const footer = node("footer", "footer");
  footer.append(
    node(
      "p",
      "caption",
      "Sayfayı yenilerseniz veya kapatırsanız yanıtlar silinir.",
    ),
    node("p", "caption", "Arayüz sürümü 0.4"),
  );
  footer.dataset.version = DISCOVERY_VERSION;
  if (state.eligible !== null) {
    const reset = button(
      resetPending ? "Vazgeç" : "Yeniden başla",
      "text-button danger",
      () => {
        resetPending = !resetPending;
        render(engine.snapshot());
        focus(resetPending ? "confirm-reset" : "reset");
      },
    );
    reset.id = "reset";
    footer.append(reset);
    if (resetPending) {
      const confirm = button(
        "İki bağlamdaki yanıtları sil ve başla",
        "answer",
        () => apply({ type: "reset" }),
      );
      confirm.id = "confirm-reset";
      footer.append(confirm);
    }
    const withdraw = button(
      "Onayı kaldır ve yanıtları sil",
      "text-button",
      () => apply({ type: "eligibility", value: false }),
    );
    withdraw.id = "withdraw";
    footer.append(withdraw);
  }
  app.replaceChildren(header, body, footer);
  observer?.disconnect();
  observer = new ResizeObserver((entries) => {
    for (const entry of entries) updateScroll(entry.target as HTMLElement);
  });
  for (const scroll of app.querySelectorAll<HTMLElement>(".primary-scroll")) {
    observer.observe(scroll);
    updateScroll(scroll);
    void document.fonts.ready.then(() => {
      if (scroll.isConnected) updateScroll(scroll);
    });
  }
}
function updateScroll(el: HTMLElement): void {
  const overflow = el.scrollWidth > el.clientWidth;
  el.tabIndex = overflow ? 0 : -1;
  if (overflow) {
    el.setAttribute("role", "region");
    el.setAttribute(
      "aria-label",
      "Rol adı. Sağ ve sol okla kaydırabilirsiniz.",
    );
  } else {
    el.removeAttribute("role");
    el.removeAttribute("aria-label");
  }
}
document.documentElement.dataset.keyboard = "false";
document.addEventListener("keydown", (event) => {
  if (event.key === "Tab") document.documentElement.dataset.keyboard = "true";
  if (event.key === "Escape" && editing) {
    const id = editing;
    editing = null;
    render(engine.snapshot());
    focus(`edit-${id}`);
  }
});
for (const event of ["pointerdown", "touchstart"])
  document.addEventListener(
    event,
    () => {
      document.documentElement.dataset.keyboard = "false";
    },
    { passive: true },
  );
render(engine.snapshot());
// Hizmet işçisi yalnız sayfa dosyasını cihaza kaydeder. Yanıtları kaydetmez.
// Bilgi yazısı ekranı yeniden çizmeden eklenir. Böylece odak yerinde kalır.
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  void navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offlineReady = true;
      const header = app.querySelector(".masthead");
      if (header && !header.querySelector("#offline-ready"))
        header.append(offlineChip());
    })
    .catch(() => undefined);
