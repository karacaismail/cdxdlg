import type { DiscoverySnapshot } from "../../dedect.ts";
import { DISCOVERY_VERSION } from "../../role-model.ts";
import { attrs, button, details, el, icon } from "../ui/dom.ts";
import type { FormViewModel } from "../view-model.ts";

/** Form bu cihaza kaydedilince çıkan bilgi yazısı. */
export const offlineChip = () =>
  attrs(
    el(
      "p",
      "offline-chip",
      "",
      icon("cloud-check"),
      " Form bu cihaza kaydedildi. Form internet olmadan da açılır.",
    ),
    {
      id: "offline-ready",
    },
  );

/** Üst bilgi: marka, gizlilik notu ve çevrimdışı bilgisi. */
export function header(vm: FormViewModel): HTMLElement {
  const brand = el("p", "brand", " CDXDLG");
  brand.prepend(icon("heart-fill"));
  return el(
    "header",
    "masthead",
    "",
    brand,
    el("p", "privacy", "Yanıtlar yalnız bu sayfada tutulur."),
    vm.offlineReady && offlineChip(),
  );
}

/** “Sorular neden azalıyor?” bölümü. */
export function method(
  vm: FormViewModel,
  s: DiscoverySnapshot,
  open: ReadonlySet<string>,
): HTMLElement {
  const full = s.mode === "adaptive";
  return details(
    "method",
    "method",
    open,
    "Sorular neden azalıyor?",
    el(
      "p",
      "",
      "Motor, yalnız sonucu değiştiremeyecek soruları atlar. Emin olmadığınız yanıtları düşük puan saymaz.",
    ),
    el(
      "p",
      "caption",
      `Bu bağlamda ${s.omitted.length} ifade bu kuralla atlandı.`,
    ),
    button(
      full
        ? `${s.totalItems} ifadenin tamamını göster`
        : "Yalnız gerekli soruları göster",
      "text-button",
      () => vm.dispatch({ type: "mode", value: full ? "full" : "adaptive" }),
      { id: "question-mode" },
    ),
  );
}

/** Alt bilgi: yeniden başlama ve onayı kaldırma. */
export function footer(vm: FormViewModel, s: DiscoverySnapshot): HTMLElement {
  const started = s.eligible !== null;
  return attrs(
    el(
      "footer",
      "footer",
      "",
      el(
        "p",
        "caption",
        "Sayfayı yenilerseniz veya kapatırsanız yanıtlar silinir.",
      ),
      el("p", "caption", "Arayüz sürümü 0.5"),
      started &&
        button(
          vm.resetPending ? "Vazgeç" : "Yeniden başla",
          "text-button danger",
          () =>
            vm.update(
              (m) => (m.resetPending = !m.resetPending),
              vm.resetPending ? "reset" : "confirm-reset",
            ),
          { id: "reset" },
        ),
      started &&
        vm.resetPending &&
        button(
          "İki bağlamdaki yanıtları sil ve başla",
          "answer",
          () => vm.dispatch({ type: "reset" }),
          { id: "confirm-reset" },
        ),
      started &&
        button(
          "Onayı kaldır ve yanıtları sil",
          "text-button",
          () => vm.dispatch({ type: "eligibility", value: false }),
          {
            id: "withdraw",
          },
        ),
    ),
    { "data-version": DISCOVERY_VERSION },
  );
}
