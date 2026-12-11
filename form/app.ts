/**
 * Denetleyici. Görünümleri çizer, olayları ViewModel'e iletir.
 * Model: dedect.ts. ViewModel: view-model.ts. Görünümler: view/ klasörü.
 */
import { el, focus } from "./ui/dom.ts";
import { SwipeCard } from "./ui/swipe-card.ts";
import { header, footer, method, offlineChip } from "./view/shell.ts";
import { hud, journeyPanel, stepper } from "./view/hud.ts";
import { result, updateScroll } from "./view/result.ts";
import { frameChoices, resume, slide } from "./view/slide.ts";
import { topics } from "./view/topics.ts";
import { finish } from "./view/finish.ts";
import { toy } from "./view/toy.ts";
import { type FxEvent, FormViewModel } from "./view-model.ts";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("Form kökü bulunamadı.");
const html = document.documentElement;
let observer: ResizeObserver | null = null;

const vm = new FormViewModel({
  render(focusId) {
    render();
    // Hedef ekranda yoksa odak ekranın başlığına gider.
    if (focusId)
      focus(
        document.getElementById(focusId)
          ? focusId
          : (app.querySelector("h2[tabindex]")?.id ?? focusId),
      );
  },
  say(text) {
    const live = document.getElementById("announcement");
    if (live) live.textContent = text;
  },
  fail(text) {
    const alert = document.getElementById("error");
    if (alert) alert.textContent = text;
  },
  fx(event) {
    document.dispatchEvent(
      new CustomEvent<FxEvent>("cdx:fx", { detail: event }),
    );
  },
});

function render(): void {
  const s = vm.state;
  const open = new Set(
    [...app.querySelectorAll<HTMLElement>("details[open][data-key]")].map(
      (d) => d.dataset.key ?? "",
    ),
  );
  SwipeCard.active = null;
  const body = el("main", "", "", stepper(s));
  if (vm.finishView(s)) body.append(toy(finish(vm, s)));
  else if (vm.resultView(s))
    body.append(
      el("div", "toolbar", "", frameChoices(vm, s)),
      journeyPanel(s),
      ...(s.status === "review" ? [] : [resume(vm)]),
      result(vm, s, open),
      method(vm, s, open),
      topics(vm, s, open),
    );
  else body.append(toy(!!s.frame && hud(vm, s), slide(vm, s)));
  app.replaceChildren(header(vm), body, footer(vm, s));
  observer?.disconnect();
  observer = new ResizeObserver((entries) => {
    for (const e of entries) updateScroll(e.target as HTMLElement);
  });
  for (const scroll of app.querySelectorAll<HTMLElement>(".primary-scroll")) {
    observer.observe(scroll);
    updateScroll(scroll);
    void document.fonts.ready.then(
      () => scroll.isConnected && updateScroll(scroll),
    );
  }
}

// Görünür odak yalnız Tab ile açılır. Dokunma ve fare görsel modu kapatır.
html.dataset.keyboard = "false";
document.addEventListener("keydown", (e) => {
  if (e.key === "Tab") html.dataset.keyboard = "true";
  if (e.key === "Escape" && vm.editing) {
    const id = vm.editing;
    vm.update((m) => (m.editing = null), `edit-${id}`);
  }
  SwipeCard.active?.key(e);
});
for (const type of ["pointerdown", "touchstart"])
  document.addEventListener(type, () => (html.dataset.keyboard = "false"), {
    passive: true,
  });

render();

/**
 * Uyarlanan teslim: oyun efektleri ayrı bir dosyadır.
 * Dosya yalnız hareket isteyen ve veri tasarrufu açık olmayan cihazda iner.
 * Dosya inmezse form aynı biçimde çalışır.
 */
const saveData = (navigator as { connection?: { saveData?: boolean } })
  .connection?.saveData;
if (
  location.protocol.startsWith("http") &&
  !saveData &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const fxUrl = new URL("./fx.js", location.href).href;
  void import(fxUrl).catch(() => undefined);
}

// Hizmet işçisi yalnız sayfa dosyasını cihaza kaydeder. Yanıtları kaydetmez.
// Bilgi yazısı ekranı yeniden çizmeden eklenir. Böylece odak yerinde kalır.
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  void navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      vm.offlineReady = true;
      const head = app.querySelector(".masthead");
      if (head && !head.querySelector("#offline-ready"))
        head.append(offlineChip());
    })
    .catch(() => undefined);
