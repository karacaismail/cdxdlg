import type { DiscoverySnapshot } from "../../dedect.ts";
import { attrs, button, choices, el, icon } from "../ui/dom.ts";
import { SwipeCard } from "../ui/swipe-card.ts";
import type { FormViewModel } from "../view-model.ts";
import {
  CLARIFY,
  dimension,
  FRAMES,
  ITEMS,
  JOINT,
  NO,
  YES,
  YES_NO,
} from "./labels.ts";

/** Bir slaytın içeriği. Slayt kabuğu her soru türünde aynıdır. */
interface Prompt {
  eyebrow?: string;
  title: string;
  help?: string;
  answers: HTMLElement;
  after?: (Node | false)[];
  data?: Record<string, string>;
}

/** Bağlam seçimi. Soru slaytında ve sonuç ekranında kullanılır. */
export const frameChoices = (vm: FormViewModel, s: DiscoverySnapshot) =>
  choices(FRAMES, (value) => vm.dispatch({ type: "frame", value }), {
    cls: "choice-row",
    label: "Yanıt bağlamı",
    data: "frame",
    selected: (v) => s.frame === v,
  });

/** Ekrandaki soru. Sıra: giriş, bağlam, ifade, birleşim, açıklama, bitiş. */
function prompt(vm: FormViewModel, s: DiscoverySnapshot): Prompt {
  if (s.status === "gate")
    return {
      title:
        "18 yaşını doldurdunuz mu? Form yalnız yetişkinler arasındaki gönüllü tercihleriniz için mi?",
      help: "Bu formdaki yanıtınız, gelecekteki bir etkinlik için izin oluşturmaz.",
      answers: choices(
        [
          [true, "Evet, bu koşulları karşılıyorum"],
          [false, "Hayır"],
        ] as const,
        (value) => vm.dispatch({ type: "eligibility", value }),
        {
          btn: (v) => (v ? "answer answer-yes" : "answer"),
          data: "eligibility",
        },
      ),
      after: [
        s.eligible === false &&
          el(
            "p",
            "question-help",
            "Form durduruldu. Tercih yanıtları silindi.",
          ),
      ],
    };
  if (s.status === "frame")
    return {
      title: "Bu turda hangi isteğinizi inceleyelim?",
      help: "Hayal ile gerçek isteğin yanıtları ayrı tutulur. Sonradan geçiş yapabilirsiniz.",
      answers: frameChoices(vm, s),
    };
  const item = vm.editing
    ? ITEMS.get(vm.editing)
    : s.next?.kind === "item"
      ? s.next.item
      : undefined;
  if (item) {
    const d = dimension(item.dimensionId);
    const back = vm.editing ? `edit-${item.id}` : "question-title";
    const actions = vm.editing
      ? el(
          "div",
          "editor-actions",
          "",
          button(
            "Düzenlemeyi kapat",
            "text-button",
            () => vm.update((m) => (m.editing = null), back),
            { id: "cancel-edit" },
          ),
          s.answers[item.id] !== undefined &&
            button("Bu yanıtı temizle", "text-button", () =>
              vm.dispatch({ type: "clear_answer", itemId: item.id }, back),
            ),
        )
      : button("Bu konuya dayanan önerileri kapat", "text-button", () =>
          vm.dispatch({
            type: "exclude",
            dimensionId: item.dimensionId,
            value: true,
          }),
        );
    return {
      eyebrow: `${d?.label} · ${item.position + 1}. ifade`,
      title: item.prompt,
      help: d?.meaning,
      answers: choices(
        YES_NO,
        (value) =>
          vm.dispatch({ type: "answer", itemId: item.id, value }, back),
        {
          cls: "answers rating-answers",
          btn: "answer answer-binary",
          label: "Bu ifade size uyuyor mu?",
          data: "rating",
          selected: (v) => s.answers[item.id] === v,
        },
      ),
      after: [actions],
      data: { item: item.id, ...(vm.editing ? { editing: "true" } : {}) },
    };
  }
  const next = s.next;
  if (next?.kind === "joint")
    return {
      eyebrow: "Birlikte istenen tercihler",
      title: next.prompt,
      help: "Ayrı ilgilerin aynı bağlamda birleştiğini varsaymıyoruz.",
      answers: choices(JOINT, (value) =>
        vm.dispatch({ type: "joint", roleId: next.roleId, value }),
      ),
      data: { joint: next.roleId },
    };
  if (next?.kind === "clarify")
    return {
      eyebrow: dimension(next.dimensionId)?.label,
      title: next.prompt,
      help: "Farklı yanıtlar hata sayılmaz. Açıklamanız önceki puanları değiştirmez.",
      answers: choices(CLARIFY, (value) =>
        vm.dispatch({ type: "clarify", dimensionId: next.dimensionId, value }),
      ),
      data: { clarify: next.dimensionId },
    };
  return {
    title: "Bu turdaki sorular bitti",
    help: s.axes.some((a) => a.status === "insufficient")
      ? "Bazı konularda veri eksik. İsterseniz yanıtlarınızı değiştirebilirsiniz."
      : "Tercihlerinizi ve önerilen rol adlarını inceleyebilirsiniz.",
    answers: el(
      "div",
      "answers",
      "",
      button("Sonucu inceleyin", "answer answer-yes", () =>
        vm.update((m) => (m.showResults = true), "result-title"),
      ),
    ),
  };
}

/** Kartın yüzü. Ön kart ve arka kart aynı yüzü kullanır. */
function face(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  live: boolean,
): { card: HTMLElement; p: Prompt } {
  const p = prompt(vm, s);
  const title = attrs(el("h2", "question-title", p.title), {
    id: "question-title",
    tabindex: "-1",
  });
  const nav = el(
    "div",
    "slide-nav",
    "",
    (vm.canGoBack || !live) &&
      !vm.editing &&
      button(" Geri", "slide-back", () => vm.back(), { id: "slide-back" }),
    !!s.frame &&
      s.answeredCount > 0 &&
      !vm.editing &&
      button(
        "Ara sonucu gör",
        "text-button",
        () => vm.update((m) => (m.showResults = true), "result-title"),
        {
          id: "slide-result",
        },
      ),
  );
  const quest =
    !!s.frame &&
    !!s.next &&
    !vm.editing &&
    el("p", "quest-chip", "", icon("sparkle"), ` Görev ${s.answeredCount + 1}`);
  const card = el(
    "section",
    "question slide",
    "",
    quest,
    el(
      "div",
      "slide-text",
      "",
      p.eyebrow && el("p", "eyebrow", p.eyebrow),
      title,
      p.help && el("p", "question-help", p.help),
    ),
    p.answers,
    ...(p.after ?? []),
    nav,
  );
  if (live) {
    attrs(card, { id: "question", "aria-labelledby": "question-title" });
    Object.assign(card.dataset, p.data);
  } else {
    // Arka kart yalnız görüntüdür. Ekran okuyucu ve klavye ona ulaşmaz.
    for (const e of card.querySelectorAll("[id]")) e.removeAttribute("id");
    card.classList.add("next-card");
    attrs(card, { "aria-hidden": "true", inert: "" });
  }
  return { card, p };
}

/**
 * Soru slaytı. Metin alanının alt sınırı vardır, düğmeler her kartta aynı yerde durur.
 * Arkada sıradaki kart hazır bekler. Kart bulanıktır.
 * Ön kart sürüklendikçe arka kartın bulanıklığı azalır. Sağda "Evet", solda "Hayır" sonrası görünür.
 */
export function slide(vm: FormViewModel, s: DiscoverySnapshot): HTMLElement {
  const { card, p } = face(vm, s, true);
  const deck = el("div", "deck", "");
  const yes = p.answers.querySelector<HTMLButtonElement>('[data-rating="3"]');
  const no = p.answers.querySelector<HTMLButtonElement>('[data-rating="1"]');
  const itemId = card.dataset.item;
  if (yes && no && itemId && !vm.editing) {
    const after = [YES, NO].map((v) => vm.preview(s, itemId, v));
    const [y, n] = after.map((ps) => (ps ? face(vm, ps, false).card : null));
    const same = y && n && y.textContent === n.textContent;
    if (y) deck.append(same ? y : attrs(y, { "data-side": "yes" }));
    if (n && !same) deck.append(attrs(n, { "data-side": "no" }));
  }
  deck.append(card);
  if (yes && no) new SwipeCard(card, yes, no);
  return deck;
}

/** Sonuç ekranından sorulara dönüş düğmesi. */
export const resume = (vm: FormViewModel) =>
  button(
    "Sorulara dön",
    "answer answer-yes",
    () => vm.update((m) => (m.showResults = false), "question-title"),
    {
      id: "slide-resume",
    },
  );
