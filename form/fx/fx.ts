/**
 * Oyun efektleri. Bu dosya ayrı iner ve yalnız hareket isteyen cihazda yüklenir.
 * Efektler süstür. Ekran okuyucu efektleri duymaz. Form efektsiz de aynı çalışır.
 * Efektler yanıt değerini bilmez. Yalnız ilerleme olayını alır.
 */
import type { FxEvent } from "../view-model.ts";

const CSS = `
.fx-layer{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}
.fx-bit{position:absolute;left:0;top:0;width:.75rem;height:.75rem;border-radius:2px;background:var(--fx-c);
 animation:fx-fly var(--fx-t) var(--motion-easing) forwards}
.fx-bit[data-shape="star"]{clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.fx-bit[data-shape="heart"]{clip-path:path("M6 11 1 6a3 3 0 0 1 5-4 3 3 0 0 1 5 4z")}
@keyframes fx-fly{from{transform:translate(var(--x0),var(--y0)) rotate(0) scale(1)}
 to{transform:translate(var(--x1),var(--y1)) rotate(var(--r)) scale(.4);opacity:0}}
.fx-banner{position:absolute;left:50%;top:38%;padding:.75rem 1.5rem;border-radius:999px;background:var(--accent);
 color:var(--on-accent);font-size:var(--text-section);font-weight:var(--weight-strong);white-space:nowrap;
 box-shadow:var(--shadow-glow);animation:fx-banner 1.4s var(--motion-easing) forwards}
@keyframes fx-banner{0%{transform:translate(-150vw,-50%) skewX(-12deg)}25%,70%{transform:translate(-50%,-50%) skewX(0)}
 100%{transform:translate(150vw,-50%) skewX(12deg)}}
.fx-level{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:.5rem;
 background:radial-gradient(circle,color-mix(in srgb,var(--accent) 45%,transparent),transparent 70%);
 animation:fx-level 1.8s var(--motion-easing) forwards}
.fx-level b{font-size:var(--text-title);line-height:1;color:var(--ink);text-shadow:var(--shadow-glow)}
.fx-level span{font-size:var(--text-section);color:var(--accent);font-weight:var(--weight-strong)}
@keyframes fx-level{0%{opacity:0;transform:scale(.6)}20%,75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.15)}}
.fx-combo{position:absolute;right:1rem;top:5rem;padding:.25rem .75rem;border-radius:999px;background:var(--ink);
 color:var(--page);font-weight:var(--weight-strong);animation:fx-combo 1.2s var(--motion-easing) forwards}
@keyframes fx-combo{0%{opacity:0;transform:scale(.4) rotate(-12deg)}25%{opacity:1;transform:scale(1.2) rotate(6deg)}
 40%,80%{transform:scale(1) rotate(0)}100%{opacity:0;transform:translateY(-1rem)}}
.deck>.slide{animation:fx-deal calc(var(--motion-duration)*2.4) var(--motion-easing) backwards}
.deck[data-fx="back"]>.slide{animation-name:fx-rewind}
@keyframes fx-deal{from{opacity:0;transform:translateY(1.5rem) scale(.9) rotate(-3deg)}}
@keyframes fx-rewind{from{opacity:0;transform:translateX(-60%) rotate(-10deg)}}
.fx-pop{animation:fx-pop calc(var(--motion-duration)*3) var(--motion-easing)}
@keyframes fx-pop{40%{transform:scale(1.25)}}
.finish-trophy{animation:fx-trophy 1.2s var(--motion-easing) backwards}
@keyframes fx-trophy{0%{opacity:0;transform:translateY(-3rem) scale(.3) rotate(-30deg)}60%{transform:scale(1.2) rotate(8deg)}}
.finish-tile,.finish-badge{animation:fx-rise calc(var(--motion-duration)*3) var(--motion-easing) backwards}
.finish-tile:nth-child(2),.finish-badge:nth-child(2){animation-delay:.12s}
.finish-tile:nth-child(3),.finish-badge:nth-child(3){animation-delay:.24s}
.finish-badge:nth-child(4){animation-delay:.36s}
@keyframes fx-rise{from{opacity:0;transform:translateY(1rem) scale(.8)}}
`;

const COLORS = [
  "var(--accent)",
  "var(--ink)",
  "var(--accent-hover)",
  "var(--muted)",
];
const SHAPES = ["star", "heart", "square"];
const style = document.createElement("style");
style.textContent = CSS;
document.head.append(style);
const layer = Object.assign(document.createElement("div"), {
  className: "fx-layer",
});
layer.setAttribute("aria-hidden", "true");
document.body.append(layer);

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const center = (sel: string) => {
  const r = document.querySelector(sel)?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
};

/** Geçici öğe ekler. Animasyon bitince öğe silinir. */
function spawn(e: HTMLElement): void {
  e.addEventListener("animationend", () => e.remove(), { once: true });
  layer.append(e);
}

/** Parçacık atar. `to` verilirse parçalar o noktaya uçar. */
function burst(
  from: { x: number; y: number },
  n: number,
  to?: { x: number; y: number },
  spread = 160,
  time: [number, number] = [500, 900],
): void {
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i");
    b.className = "fx-bit";
    b.dataset.shape = SHAPES[i % SHAPES.length];
    const end = to ?? {
      x: from.x + rand(-spread, spread),
      y: from.y + rand(-spread, spread * 0.6),
    };
    const vars: Record<string, string> = {
      "--fx-c": COLORS[i % COLORS.length],
      "--fx-t": `${Math.round(rand(...time))}ms`,
      "--x0": `${from.x + rand(-12, 12)}px`,
      "--y0": `${from.y + rand(-12, 12)}px`,
      "--x1": `${end.x + rand(-10, 10)}px`,
      "--y1": `${end.y + rand(-10, 10)}px`,
      "--r": `${Math.round(rand(-360, 360))}deg`,
    };
    for (const [k, v] of Object.entries(vars)) b.style.setProperty(k, v);
    spawn(b);
  }
}

/** Yukarıdan yağan konfeti. */
function rain(n: number): void {
  for (let i = 0; i < n; i++)
    burst(
      { x: rand(0, innerWidth), y: -20 },
      1,
      { x: rand(0, innerWidth), y: innerHeight + 20 },
      0,
      [1400, 2600],
    );
}

function text(cls: string, ...parts: string[]): void {
  const e = document.createElement("div");
  e.className = cls;
  for (const [i, t] of parts.entries())
    e.append(
      Object.assign(document.createElement(i ? "span" : "b"), {
        textContent: t,
      }),
    );
  spawn(e);
}

function pop(sel: string): void {
  const e = document.querySelector(sel);
  if (!e) return;
  e.classList.remove("fx-pop");
  void (e as HTMLElement).offsetWidth;
  e.classList.add("fx-pop");
}

/** Bitiş ekranındaki sayıları sıfırdan sayar. */
function countUp(): void {
  for (const e of document.querySelectorAll<HTMLElement>("[data-count]")) {
    const goal = Number(e.dataset.count);
    const suffix = e.dataset.suffix ?? "";
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      e.textContent = `${Math.round(goal * t)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

const STREAKS = new Set([3, 5, 10, 15, 20, 30, 40, 50]);

document.addEventListener("cdx:fx", (event) => {
  const e = (event as CustomEvent<FxEvent>).detail;
  const deck = document.querySelector<HTMLElement>(".deck");
  if (deck) deck.dataset.fx = e.kind;
  const answers = center(".deck .answers, .deck .choice-row") ?? {
    x: innerWidth / 2,
    y: innerHeight / 2,
  };
  switch (e.kind) {
    case "star":
      burst(answers, 8, center(".journey-stars") ?? undefined);
      setTimeout(() => pop(".journey-stars"), 600);
      break;
    case "level":
      burst(answers, 10, center(".hud-avatar") ?? undefined);
      text("fx-level", "Seviye atladınız!", e.text);
      burst(
        { x: innerWidth / 2, y: innerHeight / 2 },
        40,
        undefined,
        Math.min(innerWidth, 420) / 2,
      );
      setTimeout(() => pop(".hud-avatar"), 700);
      break;
    case "stage":
      text("fx-banner", e.text);
      break;
    case "finish":
      rain(70);
      countUp();
      break;
  }
  if ((e.kind === "star" || e.kind === "level") && STREAKS.has(e.streak))
    text("fx-combo", `Seri ×${e.streak}!`);
});
