import type { ItemResponse } from "../../dedect.ts";
import type { AxisStatus } from "../../discovery-engine.ts";
import { DIMENSIONS } from "../../role-model.ts";
import type { IconName } from "../icons.ts";

/**
 * İfadeler Evet ve Hayır ile yanıtlanır.
 * Motor 0 ile 4 arası puan bekler. Evet 3, Hayır 1 puan sayılır.
 * Böylece karışık yanıtlar "Bağlama göre değişiyor" sınıfına düşmez.
 */
export const YES = 3;
export const NO = 1;
export const YES_NO = [
  [YES, "Evet"],
  [NO, "Hayır"],
] as const;
export const JOINT = [
  ["yes", "Evet"],
  ["no", "Hayır"],
] as const;
export const FRAMES = [
  ["real", "Gerçekte istediğim"],
  ["fantasy", "Yalnız hayalimde"],
] as const;
export const CLARIFY = [
  ["scenario", "Etkinlik veya koşul değişiyor"],
  ["partner", "Partner veya dönem değişiyor"],
  ["meaning", "İfadeleri farklı anlamlarda okudum"],
  ["unsure", "Henüz bilmiyorum"],
] as const;
export const EXPERIENCE = [
  ["not_tried", "Daha önce denemedim"],
  ["tried", "Daha önce denedim"],
  ["prefer_not", "Belirtmek istemiyorum"],
] as const;
export const IDENTITY = [
  ["adopt", "Bu adı seçiyorum"],
  ["description", "Tarif uyuyor, adı kullanmıyorum"],
  ["reject", "Bu ad bana uymuyor"],
  ["undecided", "Henüz karar vermedim"],
] as const;

export const STATUS: Record<AxisStatus, string> = {
  high: "Belirgin ilgi",
  low: "İlgi düşük",
  explore: "Keşfe açık",
  varies: "Bağlama göre değişiyor",
  insufficient: "Yeterli veri yok",
  excluded: "Öneri kapalı",
};

export const ROLE_ICON: Record<string, IconName> = {
  Dominant: "crown",
  Submissive: "hands-praying",
  Top: "hand-pointing",
  Bottom: "hand-palm",
  Slave: "lock-key",
  Obedient: "seal-check",
  Sadist: "lightning",
  "Rope Bunny": "rabbit",
  Degradee: "megaphone",
  Brat: "smiley-wink",
  "Brat Tamer": "lasso",
  "Daddy Dom": "shield-star",
  Little: "balloon",
  Switch: "arrows-left-right",
  Masochist: "fire",
  Rigger: "link",
  Degrader: "megaphone",
  "Master / Owner": "key",
  Caregiver: "hand-heart",
};

/** Seviyeyle açılan avatarlar. Avatar yalnız cevap sayısına bağlıdır. */
export const AVATARS: IconName[] = [
  "heart-fill",
  "rabbit",
  "smiley-wink",
  "balloon",
  "shield-star",
  "crown",
];

export const ITEMS = new Map(
  DIMENSIONS.flatMap((d) => d.items.map((i) => [i.id, i] as const)),
);
export const dimension = (id: string) => DIMENSIONS.find((d) => d.id === id);

export function responseLabel(v: ItemResponse | undefined): string {
  if (v === undefined) return "Yanıt yok";
  if (v === "unsure") return "Emin değilim";
  if (v === "skip") return "Yanıtlamak istemiyorum";
  return v >= YES ? "Evet" : v <= NO ? "Hayır" : "Kararsızım";
}
