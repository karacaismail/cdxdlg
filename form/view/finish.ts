import type { DiscoverySnapshot } from "../../dedect.ts";
import { journeyProgress } from "../journey.ts";
import { attrs, button, el, icon } from "../ui/dom.ts";
import type { FormViewModel } from "../view-model.ts";

/** Sayı kutusu. Efekt dosyası sayıyı sıfırdan sayarak gösterir. */
const tile = (value: number, label: string, suffix = "") =>
  el(
    "li",
    "finish-tile",
    "",
    attrs(el("span", "finish-value", `${value}${suffix}`), {
      "data-count": String(value),
      "data-suffix": suffix,
    }),
    el("span", "finish-label", label),
  );

/** Bitiş ekranı. İfade turu bitince bir kez görünür. */
export function finish(vm: FormViewModel, s: DiscoverySnapshot): HTMLElement {
  const p = journeyProgress(s);
  const earned = p.milestones.filter((m) => m.earned);
  return attrs(
    el(
      "section",
      "finish",
      "",
      attrs(el("span", "finish-trophy", "", icon("crown")), {
        "aria-hidden": "true",
      }),
      attrs(el("h2", "finish-title", "Görevler bitti!"), {
        id: "finish-title",
        tabindex: "-1",
      }),
      el("p", "finish-level", `Seviye ${p.level.n}: ${p.level.name}`),
      el(
        "ul",
        "finish-stats",
        "",
        tile(p.handled, "görev"),
        tile(p.stars, "yıldız"),
        tile(earned.length, "rozet", " / 4"),
      ),
      el(
        "ul",
        "finish-badges",
        "",
        ...earned.map((m) =>
          el("li", "finish-badge", "", icon(m.icon), ` ${m.label}`),
        ),
      ),
      el("p", "caption", "Tur bitti. Bu sonuç kesin bir rol anlamına gelmez."),
      button(
        "Karakter kartını aç",
        "answer answer-yes finish-go",
        () => vm.update((m) => (m.finishSeen = true), "result-title"),
        { id: "finish-go" },
      ),
    ),
    { id: "finish", "aria-labelledby": "finish-title" },
  );
}
