import type { DiscoverySnapshot } from "../../dedect.ts";
import { DIMENSIONS, DISCOVERY_ROLES } from "../../role-model.ts";
import { attrs, button, choices, details, el } from "../ui/dom.ts";
import type { FormViewModel } from "../view-model.ts";
import { CLARIFY, EXPERIENCE, JOINT, responseLabel, STATUS } from "./labels.ts";

type Dimension = (typeof DIMENSIONS)[number];

/** Tek konu kartı: durum, ifadeler, düzenleme ve isteğe bağlı bilgiler. */
function topic(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  d: Dimension,
  open: ReadonlySet<string>,
): HTMLElement | null {
  const axis = s.axes.find((a) => a.id === d.id);
  if (!axis) return null;
  const off = axis.status === "excluded";
  const summary = el(
    "summary",
    "topic-summary",
    "",
    el("span", "topic-name", d.label),
    el(
      "span",
      "topic-meta",
      "",
      attrs(el("span", "topic-status", STATUS[axis.status]), {
        "data-status": axis.status,
      }),
      attrs(el("span", "topic-count", `${axis.numericCount}/3`), {
        "aria-label": `${axis.numericCount} yanıt, 3 yanıt içinden`,
      }),
    ),
  );
  const items = el(
    "ol",
    "item-list",
    "",
    ...d.items.map((item) => {
      const label = s.answers[item.id] === undefined ? "Yanıtla" : "Değiştir";
      const edit = button(
        label,
        "text-button",
        () => vm.update((m) => (m.editing = item.id), "question-title"),
        {
          id: `edit-${item.id}`,
          "data-edit": item.id,
          "aria-label": `${label}: ${d.label}, ${item.position + 1}. yanıt`,
        },
      );
      edit.disabled = off;
      const answer = s.omitted.includes(item.id)
        ? "Sonucu değiştirmediği için sorulmadı."
        : responseLabel(s.answers[item.id]);
      return el(
        "li",
        "history-entry",
        "",
        el("p", "history-prompt", item.prompt),
        el("p", "history-answer", answer),
        edit,
      );
    }),
  );
  const card = details(
    "topic",
    d.id,
    open,
    "",
    el("p", "caption", d.meaning),
    axis.status === "insufficient" &&
      axis.numericCount > 0 &&
      el(
        "p",
        "caption",
        "Eksik yanıtlar sonucu değiştirebilir. Bu konu henüz kesinleşmedi.",
      ),
    axis.status === "varies" &&
      el(
        "div",
        "",
        "",
        el(
          "p",
          "caption",
          "Yanıtlar arasında fark var. Bu farkı açıklamak isteyebilirsiniz.",
        ),
        choices(
          CLARIFY,
          (value) =>
            vm.dispatch(
              { type: "clarify", dimensionId: d.id, value },
              `clarify-${d.id}-${value}`,
            ),
          {
            label: "Yanıt farkının nedeni",
            id: (v) => `clarify-${d.id}-${v}`,
            selected: (v) => s.clarification[d.id] === v,
          },
        ),
        el("p", "caption", "Bu açıklama yanıt puanlarını değiştirmez."),
      ),
    items,
    button(
      off ? "Bu konunun önerilerini aç" : "Bu konunun önerilerini kapat",
      "text-button",
      () =>
        vm.dispatch(
          { type: "exclude", dimensionId: d.id, value: !off },
          `topic-control-${d.id}`,
        ),
      { id: `topic-control-${d.id}` },
    ),
    details(
      "optional",
      `extra-${d.id}`,
      open,
      "İsterseniz deneyim bilgisi ekleyin",
      el("p", "caption", "Denememiş olmak ilgi puanınızı düşürmez."),
      choices(
        EXPERIENCE,
        (value) =>
          vm.dispatch(
            { type: "experience", dimensionId: d.id, value },
            `experience-${d.id}-${value}`,
          ),
        {
          id: (v) => `experience-${d.id}-${v}`,
          selected: (v) => s.experience[d.id] === v,
        },
      ),
    ),
  );
  card.querySelector("summary")?.replaceWith(summary);
  card.dataset.topic = d.id;
  return card;
}

/** Birleşim onayları. Bütün konular belirginse yanıtlanabilir. */
function combined(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  open: ReadonlySet<string>,
): HTMLElement {
  return details(
    "topic",
    "combined",
    open,
    "Birleşim yanıtlarını inceleyin",
    ...DISCOVERY_ROLES.filter((r) => r.joint).flatMap((role) => {
      const can = role.dimensions.every(
        (d) => s.axes.find((a) => a.id === d)?.status === "high",
      );
      return [
        el("p", "", role.joint),
        choices(
          JOINT,
          (value) =>
            vm.dispatch(
              { type: "joint", roleId: role.id, value },
              "result-title",
            ),
          {
            label: `${role.label} birleşim onayı`,
            selected: (v) => s.joint[role.id] === v,
            disabled: !can,
          },
        ),
        !can &&
          el(
            "p",
            "caption",
            "Bu birleşimin tüm konularında belirgin ilgi henüz desteklenmedi.",
          ),
      ];
    }),
  );
}

/** Bütün konular. Kişi yanıtlarını burada görür ve değiştirir. */
export function topics(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  open: ReadonlySet<string>,
): HTMLElement {
  return attrs(
    el(
      "section",
      "history",
      "",
      el("h2", "", "Bütün konular ve yanıtlarınız"),
      el(
        "p",
        "secondary",
        "Bir konuya dokunun. Yanıtlarınızı görür ve değiştirebilirsiniz.",
      ),
      el(
        "div",
        "topic-grid",
        "",
        ...DIMENSIONS.map((d) => topic(vm, s, d, open)),
      ),
      combined(vm, s, open),
    ),
    { id: "history" },
  );
}
