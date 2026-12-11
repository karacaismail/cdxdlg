import type { DiscoverySnapshot } from "../../dedect.ts";
import { DIMENSIONS } from "../../role-model.ts";
import { journeyProgress } from "../journey.ts";
import { attrs, el, icon } from "../ui/dom.ts";
import type { FormViewModel } from "../view-model.ts";
import { AVATARS } from "./labels.ts";

type Progress = ReturnType<typeof journeyProgress>;
const STEPS = ["Giriş", "Dünya", "Görevler", "Karakter"];
const STEP_OF: Partial<Record<DiscoverySnapshot["status"], number>> = {
  gate: 0,
  frame: 1,
  review: 3,
};

/** Adım çizgisi. Kişi formun neresinde olduğunu görür. */
export function stepper(s: DiscoverySnapshot): HTMLElement {
  const current = STEP_OF[s.status] ?? 2;
  return attrs(
    el(
      "ol",
      "stepper",
      "",
      ...STEPS.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "next";
        const dot = attrs(
          el("span", "step-dot", i < current ? "" : String(i + 1)),
          { "aria-hidden": "true" },
        );
        if (i < current) dot.append(icon("seal-check"));
        return attrs(
          el("li", "step", "", dot, el("span", "step-label", label)),
          {
            "data-state": state,
            "aria-current": i === current ? "step" : undefined,
          },
        );
      }),
    ),
    { "aria-label": "Formdaki adımlar" },
  );
}

const stars = (p: Progress) => {
  const filled = p.stars % 10 || (p.stars ? 10 : 0);
  return attrs(
    el(
      "p",
      "journey-stars",
      "",
      ...Array.from({ length: 10 }, (_, i) =>
        icon(
          i < filled ? "star-fill" : "star",
          i < filled ? "icon" : "icon journey-star-empty",
        ),
      ),
    ),
    { "aria-hidden": "true" },
  );
};

const meter = (p: Progress) => {
  const fill = el("span", "journey-fill");
  fill.style.setProperty("--journey-progress", `${p.percent}%`);
  return attrs(el("div", "journey-track", "", fill), {
    id: "journey-meter",
    role: "progressbar",
    "aria-label": "Ele alınan ifadeler",
    "aria-valuemin": "0",
    "aria-valuemax": String(p.total),
    "aria-valuenow": String(p.handled),
    "aria-valuetext": `${p.total} ifadenin ${p.handled} tanesi ele alındı. Bu, rol doğruluğu değildir.`,
  });
};

const level = (p: Progress) =>
  attrs(
    el(
      "p",
      "journey-level",
      `Seviye ${p.level.n}: ${p.level.name}. ${p.stars} yıldızınız var.`,
    ),
    {
      id: "journey-level",
    },
  );

function panel(cls: string, ...kids: (Node | false)[]): HTMLElement {
  return attrs(el("section", cls, "", ...kids), {
    id: "journey",
    "aria-labelledby": "journey-title",
  });
}

/** Soru ekranındaki küçük oyuncu paneli: avatar, seri, harita, yıldız ve seviye. */
export function hud(vm: FormViewModel, s: DiscoverySnapshot): HTMLElement {
  const p = journeyProgress(s);
  const here = s.next?.kind === "item" ? s.next.item.dimensionId : "";
  const map = attrs(
    el(
      "ol",
      "world-map",
      "",
      ...DIMENSIONS.map((d) => {
        const done =
          s.excluded[d.id] ||
          d.items.every(
            (i) => s.answers[i.id] !== undefined || s.omitted.includes(i.id),
          );
        return attrs(el("li", "world-stop"), {
          "data-state": d.id === here ? "here" : done ? "done" : "ahead",
        });
      }),
    ),
    { "aria-hidden": "true" },
  );
  const avatar = attrs(
    el("span", "hud-avatar", "", icon(AVATARS[p.level.n - 1] ?? "heart-fill")),
    { "aria-hidden": "true" },
  );
  const heading = el(
    "div",
    "journey-heading",
    "",
    avatar,
    attrs(el("h2", "", "Oyuncu"), { id: "journey-title" }),
    el("p", "journey-count", `Görev ${p.handled} / ${p.total}`),
    vm.streak >= 3 && el("p", "hud-streak", `Seri ×${vm.streak}`),
  );
  return panel(
    "journey journey-compact",
    heading,
    map,
    stars(p),
    level(p),
    meter(p),
    !!vm.flash &&
      attrs(el("p", "hud-flash", vm.flash), { "aria-hidden": "true" }),
  );
}

/** Sonuç ekranındaki tam oyuncu paneli ve başarımlar. */
export function journeyPanel(s: DiscoverySnapshot): HTMLElement {
  const p = journeyProgress(s);
  const note = p.complete
    ? "Yanıt turunuz tamamlandı. Sonucu ve eksik bilgileri inceleyebilirsiniz."
    : p.pending === "joint"
      ? "İfade turu bitti. Birlikte istediğiniz tercihleri netleştirebilirsiniz."
      : p.pending === "clarify"
        ? "İfade turu bitti. Değişen yanıtlarınız için bir açıklama seçebilirsiniz."
        : "Acele etmeniz gerekmiyor. Her yanıt keşfin bir parçası.";
  const badges = el(
    "ol",
    "journey-badges",
    "",
    ...p.milestones.map((m, i) =>
      attrs(
        el(
          "li",
          "journey-badge",
          "",
          attrs(el("span", "journey-seal", "", icon(m.icon)), {
            "aria-hidden": "true",
            "data-index": String(i + 1),
          }),
          el(
            "div",
            "",
            "",
            el("h3", "", m.label),
            el("p", "caption", m.detail),
            el("p", "journey-state", m.earned ? "Tamamlandı" : "Sırada"),
          ),
        ),
        { "data-milestone": m.id, "data-earned": String(m.earned) },
      ),
    ),
  );
  return panel(
    "journey",
    el(
      "div",
      "journey-heading",
      "",
      attrs(el("h2", "", "Oyuncu paneli"), { id: "journey-title" }),
      el("p", "journey-count", `Görev ${p.handled} / ${p.total}`),
    ),
    stars(p),
    level(p),
    attrs(
      el(
        "p",
        "caption",
        p.next
          ? `“${p.next.label}” rozetine ${p.next.remaining} adım kaldı.`
          : "Bütün rozetleri kazandınız.",
      ),
      { id: "journey-next" },
    ),
    meter(p),
    attrs(el("p", "journey-note", note), { id: "journey-note" }),
    el(
      "div",
      "journey-milestones",
      "",
      el(
        "h3",
        "journey-milestones-title",
        `Başarımlar: ${p.milestones.filter((m) => m.earned).length} / 4`,
      ),
      el(
        "p",
        "caption",
        "Yanıtladığınız, atlanan ve kapattığınız ifadeler sayılır. Belirsiz yanıtlar da eşit yer tutar.",
      ),
      el(
        "p",
        "caption",
        "Rozetler bu bağlamdaki ilerlemeyi gösterir. Rolünüzü veya değerinizi ölçmez.",
      ),
      badges,
    ),
  );
}
