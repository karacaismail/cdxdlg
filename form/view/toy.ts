import { attrs, el, icon } from "../ui/dom.ts";
import type { IconName } from "../icons.ts";

const STICKERS: IconName[] = ["balloon", "rabbit", "star-fill", "heart-fill"];

/**
 * Küçük Uzay oyun konsolu. Oyun ekranı bu oyuncağın içinde durur.
 * Işık, ızgara ve çıkartmalar süstür. Bunlar düğme değildir.
 */
export function toy(...screen: (Node | false)[]): HTMLElement {
  const deco = (e: Element) => attrs(e, { "aria-hidden": "true" });
  return el(
    "div",
    "toy",
    "",
    el(
      "div",
      "toy-top",
      "",
      deco(el("span", "toy-led")),
      el("p", "toy-name", "Küçük Uzay"),
      deco(
        el(
          "span",
          "toy-grill",
          "",
          ...Array.from({ length: 4 }, () => icon("heart-fill")),
        ),
      ),
    ),
    el("div", "toy-screen", "", ...screen),
    ...STICKERS.map((name) => deco(el("span", "toy-sticker", "", icon(name)))),
  );
}
