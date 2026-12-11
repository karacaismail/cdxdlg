import { ICONS, type IconName } from "../icons.ts";

/** Yeniden kullanılabilir DOM yapı taşları. Metinler yalnız textContent ile eklenir. */
type Kid = Node | string | null | undefined | false;
type Attrs = Record<string, string | undefined>;

/** Öğe üretir. `text` metni, `kids` alt öğeleri ekler. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  text = "",
  ...kids: Kid[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return add(e, ...kids);
}

/** Alt öğe ekler. Boş değerler atlanır. */
export function add<T extends Element>(e: T, ...kids: Kid[]): T {
  e.append(...kids.filter((k): k is Node | string => !!k));
  return e;
}

/** Nitelik ekler. `data-` ile başlayan adlar dataset'e gider. */
export function attrs<T extends Element>(e: T, a: Attrs): T {
  for (const [k, v] of Object.entries(a))
    if (v !== undefined) e.setAttribute(k, v);
  return e;
}

/** Süs ikonu. Ekran okuyucu ikonu okumaz. */
export function icon(name: IconName, cls = "icon"): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = attrs(document.createElementNS(ns, "svg"), {
    viewBox: "0 0 256 256",
    fill: "currentColor",
    "aria-hidden": "true",
    focusable: "false",
    class: cls,
  });
  svg.append(attrs(document.createElementNS(ns, "path"), { d: ICONS[name] }));
  return svg;
}

/** Düğme. Çift tıklama ikinci kez gönderim yapmaz. */
export function button(
  text: string,
  cls: string,
  action: () => void,
  a: Attrs = {},
): HTMLButtonElement {
  const b = attrs(el("button", cls, text), { type: "button", ...a });
  b.addEventListener("click", (event) => {
    if (event.detail <= 1) action();
  });
  return b;
}

export interface ChoiceOptions<V> {
  cls?: string;
  btn?: string | ((v: V) => string);
  label?: string;
  /** Verilirse her düğme aria-pressed taşır. */
  selected?: (v: V) => boolean;
  data?: string;
  id?: (v: V) => string;
  aria?: (text: string) => string;
  disabled?: boolean;
}

/** Seçenek grubu. Evet ve Hayır, bağlam, kimlik ve neden seçimleri bunu kullanır. */
export function choices<V extends string | number | boolean>(
  options: readonly (readonly [V, string])[],
  pick: (v: V) => void,
  o: ChoiceOptions<V> = {},
): HTMLDivElement {
  const group = attrs(el("div", o.cls ?? "answers"), {
    role: o.label ? "group" : undefined,
    "aria-label": o.label,
  });
  for (const [v, text] of options) {
    const b = button(
      text,
      typeof o.btn === "function" ? o.btn(v) : (o.btn ?? "answer"),
      () => pick(v),
      {
        id: o.id?.(v),
        "aria-label": o.aria?.(text),
        "aria-pressed": o.selected ? String(o.selected(v)) : undefined,
        [`data-${o.data ?? "value"}`]: String(v),
      },
    );
    b.disabled = !!o.disabled;
    group.append(b);
  }
  return group;
}

/** Açılır bölüm. Açık durumu yeniden çizimde korunur. */
export function details(
  cls: string,
  key: string,
  open: ReadonlySet<string>,
  summary: string,
  ...kids: Kid[]
): HTMLDetailsElement {
  const d = attrs(el("details", cls), { "data-key": key });
  d.open = open.has(key);
  return add(d, el("summary", "", summary), ...kids);
}

/** Odağı taşır. Öğe ekran dışındaysa görünür yapar. */
export function focus(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  target.focus({ preventScroll: true });
  const r = target.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight)
    target.scrollIntoView({ block: "nearest", behavior: "auto" });
}
