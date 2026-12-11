import type { DiscoveryEvent, DiscoverySnapshot } from "../dedect.ts";
import { DiscoveryEngine } from "../dedect.ts";
import { journeyProgress } from "./journey.ts";

/** Görünümün ViewModel'e verdiği üç kanal. */
export interface ViewPort {
  render(focusId?: string): void;
  say(text: string): void;
  fail(text: string): void;
}

const EVENT_NOTE: Partial<Record<DiscoveryEvent["type"], string>> = {
  frame: "Bağlam değişti. Bu bağlamın yanıtları ve sonucu açıldı.",
  identity: "Seçtiğiniz rol adı güncellendi.",
  motive: "Tercihinizin nedenleri güncellendi. Rol sonucu değişmedi.",
};

/** Ekran okuyucuya söylenecek cümle. */
function announce(s: DiscoverySnapshot, e: DiscoveryEvent): string {
  if (s.eligible === false)
    return "Form durduruldu. İki bağlamdaki yanıtlar silindi.";
  if (s.status === "gate")
    return "Yanıtlar silindi. Yeniden başlamak için giriş sorusunu yanıtlayın.";
  if (s.status === "frame")
    return "Giriş yanıtınız alındı. Bağlam seçimini yapabilirsiniz.";
  return (
    EVENT_NOTE[e.type] ??
    (s.next
      ? "Yanıtınız alındı. Sorular ve sonuç güncellendi."
      : "Bu turdaki sorular bitti. Eksik verileri ve sonucu inceleyebilirsiniz.")
  );
}

/**
 * ViewModel: motor ile ekran arasındaki tek kapı.
 * Motor kuralları dedect.ts dosyasındadır. Burada yalnız ekran durumu tutulur.
 * Ekran durumu yanıt saklamaz. Yanıtların tek kaynağı motordur.
 */
export class FormViewModel {
  readonly engine = new DiscoveryEngine();
  /** Düzenlenen ifade. */
  editing: string | null = null;
  resetPending = false;
  /** Kişi sonucu sorular bitmeden açtıysa true olur. */
  showResults = false;
  offlineReady = false;
  /** Son cevaptan sonra oyuncu panelinde görünen ödül yazısı. */
  flash = "";
  /** Art arda verilen cevap sayısı. “Geri” düğmesi seriyi sıfırlar. */
  streak = 0;
  /** Yanıtlanan ifadelerin sırası. “Geri” düğmesi bu sırayı kullanır. */
  private readonly trail: string[] = [];

  constructor(private readonly view: ViewPort) {}

  get state(): DiscoverySnapshot {
    return this.engine.snapshot();
  }

  get canGoBack(): boolean {
    return this.trail.length > 0;
  }

  /** Sonuç ekranı mı, soru slaytı mı? */
  resultView(s: DiscoverySnapshot): boolean {
    return (
      !this.editing &&
      (s.status === "review" || (this.showResults && s.frame !== null))
    );
  }

  /** Motora olay gönderir, ekranı yeniler ve odağı taşır. */
  dispatch(event: DiscoveryEvent, focusId = "question-title"): void {
    try {
      const before = journeyProgress(this.state);
      const s = this.engine.dispatch(event);
      const after = journeyProgress(s);
      this.flash =
        after.stars <= before.stars
          ? ""
          : after.level.n > before.level.n
            ? `Seviye atladınız: ${after.level.name}! Yeni avatar açıldı.`
            : "+1 ★";
      this.track(event);
      this.editing = null;
      this.resetPending = false;
      this.view.render(focusId);
      this.view.say(announce(s, event));
    } catch (error: unknown) {
      this.view.fail(
        error instanceof Error ? error.message : "İşlem tamamlanamadı.",
      );
    }
  }

  /** Yalnız ekran durumunu değiştirir. Motora olay gitmez. */
  update(change: (vm: this) => void, focusId?: string): void {
    change(this);
    this.view.render(focusId);
  }

  /** Son cevabı siler. Kişi o soruya döner. */
  back(): void {
    const last = this.trail.pop();
    if (last) this.dispatch({ type: "clear_answer", itemId: last });
  }

  private track(e: DiscoveryEvent): void {
    if (e.type === "answer") {
      this.streak += 1;
      const at = this.trail.indexOf(e.itemId);
      if (at >= 0) this.trail.splice(at, 1);
      this.trail.push(e.itemId);
    }
    if (e.type === "clear_answer" || e.type === "reset") this.streak = 0;
    if (e.type === "reset" || e.type === "eligibility" || e.type === "frame") {
      this.trail.length = 0;
      this.showResults = false;
    }
  }
}
