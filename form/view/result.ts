import type { DiscoverySnapshot } from "../../dedect.ts";
import { DIMENSIONS, DISCOVERY_ROLES, MOTIVES } from "../../role-model.ts";
import { add, attrs, choices, details, el, icon } from "../ui/dom.ts";
import type { FormViewModel } from "../view-model.ts";
import { dimension, IDENTITY, ROLE_ICON } from "./labels.ts";

type Role = (typeof DISCOVERY_ROLES)[number];

/** Uzun rol adı kendi içinde yatay kayar. Ok tuşları bir ekran kaydırır. */
function roleName(text: string, roleId: string): HTMLElement {
  const name = el("h3", "role-name", text);
  const mark = ROLE_ICON[roleId];
  if (mark) name.prepend(icon(mark), " ");
  const scroll = el("div", "primary-scroll", "", name);
  scroll.addEventListener("keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (
      !dir ||
      e.target !== scroll ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey
    )
      return;
    if (scroll.scrollWidth <= scroll.clientWidth) return;
    e.preventDefault();
    scroll.scrollBy({ left: dir * scroll.clientWidth, behavior: "auto" });
  });
  return scroll;
}

/** Taşan rol adını klavyeyle kaydırılabilir bölge yapar. */
export function updateScroll(e: HTMLElement): void {
  const overflow = e.scrollWidth > e.clientWidth;
  e.tabIndex = overflow ? 0 : -1;
  if (overflow)
    attrs(e, {
      role: "region",
      "aria-label": "Rol adı. Sağ ve sol okla kaydırabilirsiniz.",
    });
  else for (const a of ["role", "aria-label"]) e.removeAttribute(a);
}

/** Tek rol kartı: ad, tarif, dayanak, ad seçimi ve isteğe bağlı nedenler. */
function roleCard(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  role: Role,
  open: ReadonlySet<string>,
): HTMLElement {
  const id = role.id;
  const key = `motives-${DISCOVERY_ROLES.indexOf(role)}`;
  const near = role.dimensions.some(
    (d) => s.axes.find((a) => a.id === d)?.nearBoundary,
  );
  const littleAlias = id === "Little" &&
    s.identity.Little === "adopt" && [
      el(
        "p",
        "caption",
        "İsterseniz kullandığınız adı seçin. Cinsiyet çıkarımı yapılmaz.",
      ),
      choices(
        [
          ["Little", "Little"],
          ["little girl", "little girl"],
        ] as const,
        (value) => vm.dispatch({ type: "alias", value }, "result-title"),
        { cls: "choice-row", selected: (v) => s.alias === v },
      ),
    ];
  const motives = details(
    "explanation",
    key,
    open,
    "Bu tercih neden çekici geliyor?",
    el(
      "p",
      "caption",
      "Bu bölüm isteğe bağlıdır. Birden fazla neden seçebilirsiniz.",
    ),
    el(
      "p",
      "caption",
      "Liste bütün nedenleri kapsamaz. Seçimleriniz rol sonucunu değiştirmez.",
    ),
    choices(
      MOTIVES.map((m) => [m.id, m.label] as const),
      (motiveId) => {
        const selected = !s.motives[id]?.includes(motiveId);
        vm.dispatch(
          { type: "motive", roleId: id, motiveId, selected },
          `${key}-${motiveId}`,
        );
      },
      {
        cls: "identity-choices",
        label: `${role.label} tercihinin nedenleri`,
        data: "motive",
        id: (v) => `${key}-${v}`,
        selected: (v) => s.motives[id]?.includes(v) ?? false,
      },
    ),
  );
  motives.dataset.motives = id;
  return attrs(
    el(
      "article",
      "role-entry",
      "",
      roleName(id === "Little" ? s.alias : role.label, id),
      el("p", "", role.description),
      !role.target && el("p", "caption", "İlk 13 rolün dışındaki ek seçenek."),
      el(
        "p",
        "caption",
        `Dayanak: ${role.dimensions.map((d) => dimension(d)?.label).join(", ")}.`,
      ),
      near &&
        el(
          "p",
          "caption",
          "Sonuç eşik sınırına yakın. Bir basamaklık yanıt değişimi sonucu etkileyebilir.",
        ),
      choices(
        IDENTITY,
        (value) =>
          vm.dispatch({ type: "identity", roleId: id, value }, "result-title"),
        {
          cls: "identity-choices",
          label: `${role.label} adı hakkındaki seçiminiz`,
          data: "identity",
          aria: (text) => `${role.label}: ${text}`,
          selected: (v) => s.identity[id] === v,
        },
      ),
      ...(littleAlias || []),
      motives,
    ),
    { "data-role": id },
  );
}

/** Karakter kartı: desteklenen roller ve kişinin seçtiği adlar. */
export function result(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  open: ReadonlySet<string>,
): HTMLElement {
  const title = attrs(el("h2", "result-title", "Karakter kartınız"), {
    id: "result-title",
    tabindex: "-1",
  });
  const eyebrow = el(
    "p",
    "eyebrow",
    s.frame === "fantasy" ? "YALNIZ HAYAL BAĞLAMI" : "GERÇEK İSTEK BAĞLAMI",
  );
  const section = attrs(el("aside", "result", "", eyebrow, title), {
    id: "result",
    "aria-labelledby": "result-title",
  });
  if (!s.frame) {
    section.append(
      el(
        "p",
        "result-summary",
        "Yanıt verdikçe desteklenen tercihler burada görünecek.",
      ),
    );
    return section;
  }
  const adopted = s.adopted
    .map((id) => (id === "Little" ? s.alias : id))
    .join(", ");
  const pending = s.roles.filter((r) => r.status === "needs_confirmation");
  return add(
    section,
    el(
      "p",
      "result-summary",
      `${s.assessedCount} konu değerlendirildi. Toplam ${DIMENSIONS.length} konu var.`,
    ),
    el(
      "p",
      "caption",
      "Öneri, kişisel kimliğiniz değildir. Hangi adı kullanacağınıza siz karar verirsiniz.",
    ),
    attrs(
      el(
        "div",
        "adopted",
        "",
        el("h3", "", "Kendiniz için seçtiğiniz adlar"),
        el("p", "", adopted || "Henüz bir rol adı seçmediniz."),
      ),
      { id: "adopted" },
    ),
    !s.supported.length &&
      el(
        "p",
        "result-note",
        s.status === "review"
          ? "Bu yanıtlarla güçlü bir rol önerisi oluşmadı. Eksik veya değişen tercihleri aşağıda görebilirsiniz."
          : "Henüz yeterli ortak kanıt yok. Tek bir yanıtla rol önermiyoruz.",
      ),
    ...s.supported.flatMap((id) => {
      const role = DISCOVERY_ROLES.find((r) => r.id === id);
      return role ? [roleCard(vm, s, role, open)] : [];
    }),
    pending.length > 0 &&
      el(
        "p",
        "result-note",
        `Birleşim onayı bekleniyor: ${pending.map((r) => r.id).join(", ")}.`,
      ),
    s.roles.some((r) => r.status === "context") &&
      el(
        "p",
        "result-note",
        "Bazı yanıtlar bağlama göre değişiyor. Sistem bu farkları ortalamayla gizlemiyor.",
      ),
    el(
      "p",
      "result-note caption",
      "Bu adlardan hiçbirini seçmek zorunda değilsiniz. Tercihiniz listede bulunmayabilir.",
    ),
  );
}
