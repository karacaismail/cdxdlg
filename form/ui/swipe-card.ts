import { attrs, el } from "./dom.ts";

/**
 * Sürüklenen kart. Sağa bırakmak “Evet”, sola bırakmak “Hayır” demektir.
 * Sağ ve sol ok tuşları da aynı işi yapar. Düğmeler her zaman çalışır.
 */
export class SwipeCard {
  /** Ekrandaki tek etkin kart. Ok tuşları bu karta gider. */
  static active: SwipeCard | null = null;
  private static readonly LIMIT = 110;
  private startX = 0;
  private dx = 0;
  private dragging = false;

  constructor(
    private readonly card: HTMLElement,
    private readonly yes: HTMLButtonElement,
    private readonly no: HTMLButtonElement,
  ) {
    card.classList.add("game-card");
    card.append(
      ...[
        ["stamp stamp-yes", "EVET"],
        ["stamp stamp-no", "HAYIR"],
      ].map(([cls, text]) =>
        attrs(el("span", cls, text), { "aria-hidden": "true" }),
      ),
    );
    card.addEventListener("pointerdown", (e) => this.down(e));
    card.addEventListener(
      "pointermove",
      (e) => this.dragging && this.move(e.clientX - this.startX),
    );
    card.addEventListener("pointerup", () => this.up());
    card.addEventListener("pointercancel", () => this.up());
    SwipeCard.active = this;
  }

  /** Ok tuşuyla cevap verir. */
  key(e: KeyboardEvent): void {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!dir || e.altKey || e.ctrlKey || e.metaKey || this.card.dataset.fly)
      return;
    if ((e.target as HTMLElement).closest("input, textarea, select")) return;
    e.preventDefault();
    this.move(dir * 140);
    this.fly(dir);
  }

  private down(e: PointerEvent): void {
    if ((e.target as HTMLElement).closest("button, a, summary")) return;
    this.dragging = true;
    this.startX = e.clientX;
    this.card.setPointerCapture(e.pointerId);
    this.card.dataset.dragging = "true";
  }

  private up(): void {
    if (!this.dragging) return;
    this.dragging = false;
    delete this.card.dataset.dragging;
    if (Math.abs(this.dx) > SwipeCard.LIMIT) this.fly(Math.sign(this.dx));
    else this.move(0);
  }

  private move(x: number): void {
    this.dx = x;
    this.card.style.setProperty("--dx", `${x}px`);
    const lean = String(Math.max(-1, Math.min(1, x / 120)));
    // Deste de eğimi bilir. Arka kart eğime göre netleşir.
    for (const e of [this.card, this.card.parentElement])
      e?.style.setProperty("--lean", lean);
  }

  private fly(dir: number): void {
    this.card.dataset.fly = dir > 0 ? "yes" : "no";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => (dir > 0 ? this.yes : this.no).click(), reduce ? 0 : 220);
  }
}
