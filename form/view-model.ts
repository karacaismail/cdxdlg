import type { DiscoveryEvent, DiscoverySnapshot } from "../dedect.ts";
import { DiscoveryEngine } from "../dedect.ts";
import { DIMENSIONS } from "../role-model.ts";
import { journeyProgress } from "./journey.ts";

/** Görünümün ViewModel'e verdiği üç kanal. */
export interface ViewPort {
  render(focusId?: string): void;
  say(text: string): void;
  fail(text: string): void;
  /** Oyun efekti. Efekt dosyası yüklenmediyse hiçbir şey olmaz. */
  fx(event: FxEvent): void;
}

/** Efekt dosyasına giden olay. Yalnız ilerleme sayısını taşır, yanıtı taşımaz. */
export interface FxEvent {
  kind: "star" | "level" | "world" | "stage" | "finish" | "back" | "quiet";
  text: string;
  streak: number;
  /** Dünya geçişinde dünyanın sırası. */
  world?: number;
}

const STAGE: Partial<Record<DiscoverySnapshot["status"], string>> = {
  frame: "Kapı açıldı",
  asking: "Dünyaya girdiniz",
};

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
  /** Kişi bitiş ekranını geçtiyse true olur. */
  finishSeen = false;
  /** Yanıtlanan ifadelerin sırası. “Geri” düğmesi bu sırayı kullanır. */
  private readonly trail: string[] = [];

  constructor(private readonly view: ViewPort) {}

  get state(): DiscoverySnapshot {
    return this.engine.snapshot();
  }

  /**
   * Bir yanıttan sonra gelecek ekranı önceden hesaplar.
   * Motorun kopyası ekrandaki bilgilerle kurulur. Gerçek motor değişmez.
   * Arka kart bu sonucu bulanık gösterir.
   */
  preview(
    s: DiscoverySnapshot,
    itemId: string,
    value: number,
  ): DiscoverySnapshot | null {
    if (!s.frame) return null;
    const copy = new DiscoveryEngine();
    const send = (e: DiscoveryEvent) => {
      try {
        copy.dispatch(e);
      } catch {
        // Uymayan bilgi atlanır. Önizleme yalnız süs içindir.
      }
    };
    send({ type: "eligibility", value: true });
    send({ type: "frame", value: s.frame });
    send({ type: "mode", value: s.mode });
    for (const [id, v] of Object.entries(s.answers))
      if (v !== undefined) send({ type: "answer", itemId: id, value: v });
    for (const [id, on] of Object.entries(s.excluded))
      if (on)
        send({
          type: "exclude",
          dimensionId: id,
          value: true,
        } as DiscoveryEvent);
    for (const [id, v] of Object.entries(s.clarification))
      send({ type: "clarify", dimensionId: id, value: v } as DiscoveryEvent);
    for (const [id, v] of Object.entries(s.joint))
      send({ type: "joint", roleId: id, value: v } as DiscoveryEvent);
    send({ type: "answer", itemId, value } as DiscoveryEvent);
    return copy.snapshot();
  }

  /** Bitiş ekranı mı? */
  finishView(s: DiscoverySnapshot): boolean {
    return s.status === "review" && !this.finishSeen && !this.editing;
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
      const was = this.state.status;
      const from = this.world(this.state);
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
      this.view.fx(this.effect(was, from, s, after, event));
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

  /** Hangi oyun efektinin oynayacağını seçer. */
  private effect(
    was: DiscoverySnapshot["status"],
    from: string,
    s: DiscoverySnapshot,
    p: ReturnType<typeof journeyProgress>,
    e: DiscoveryEvent,
  ): FxEvent {
    const fx = (kind: FxEvent["kind"], text = "") => ({
      kind,
      text,
      streak: this.streak,
    });
    if (s.status === "review" && was !== "review")
      return fx("finish", "Görevler bitti");
    if (s.status !== was && STAGE[s.status])
      return fx("stage", STAGE[s.status]);
    if (e.type === "clear_answer") return fx("back");
    if (this.flash.startsWith("Seviye")) return fx("level", p.level.name);
    const to = this.world(s);
    const at = DIMENSIONS.findIndex((d) => d.id === to);
    if (from && to && to !== from && e.type === "answer")
      return { ...fx("world", DIMENSIONS[at].label), world: at + 1 };
    return fx(this.flash ? "star" : "quiet");
  }

  /** Sıradaki ifadenin konusu. Oyunda her konu bir dünyadır. */
  private world(s: DiscoverySnapshot): string {
    return s.next?.kind === "item" ? s.next.item.dimensionId : "";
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
      this.finishSeen = false;
    }
  }
}
