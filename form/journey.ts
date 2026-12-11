import type { DiscoverySnapshot } from "../discovery-engine.ts";
import { DIMENSIONS } from "../role-model.ts";
import type { IconName } from "./icons.ts";

/** Seviye adları. Kişi her 10 ifadede bir seviye atlar. */
const LEVELS = [
  "Minik adım",
  "Uslu",
  "Meraklı",
  "Sabırlı",
  "Parlayan",
  "Yıldız",
];

/** Read-only presentation data. Never fed back into the role engine. */
export function journeyProgress(state: DiscoverySnapshot) {
  const omitted = new Set(state.omitted);
  const total = DIMENSIONS.reduce((sum, d) => sum + d.items.length, 0);
  const handled = DIMENSIONS.reduce(
    (sum, d) =>
      sum +
      d.items.filter(
        (item) =>
          state.excluded[d.id] ||
          state.answers[item.id] !== undefined ||
          omitted.has(item.id),
      ).length,
    0,
  );
  const coveredTopics = DIMENSIONS.filter(
    (d) =>
      state.excluded[d.id] ||
      d.items.some((item) => state.answers[item.id] !== undefined),
  ).length;
  const complete = state.status === "review";
  const levelIndex = Math.min(Math.floor(handled / 10), LEVELS.length - 1);
  const milestones: {
    id: string;
    label: string;
    detail: string;
    icon: IconName;
    earned: boolean;
    remaining: number;
  }[] = [
    {
      id: "first",
      label: "İlk adım",
      detail: "Bir yanıta veya sınır seçimine yer açma.",
      icon: "footprints",
      earned: handled > 0,
      remaining: handled > 0 ? 0 : 1,
    },
    {
      id: "breadth",
      label: "Keşif çemberi",
      detail: "Her konuya en az bir kez bakma.",
      icon: "compass",
      earned: coveredTopics === DIMENSIONS.length,
      remaining: DIMENSIONS.length - coveredTopics,
    },
    {
      id: "round",
      label: "İfade turu",
      detail: "Gerekli ifadeleri ele alma.",
      icon: "sparkle",
      earned: handled === total,
      remaining: total - handled,
    },
    {
      id: "review",
      label: "Durup bakma",
      detail: "Sonucu ve eksik bilgileri incelemeye hazır olma.",
      icon: "certificate",
      earned: complete,
      remaining: complete ? 0 : 1,
    },
  ];
  const next = milestones.find((m) => !m.earned);
  return {
    handled,
    total,
    coveredTopics,
    percent: Math.floor((handled / total) * 100),
    complete,
    pending: state.next?.kind ?? null,
    /** Bir ifade bir yıldızdır. Yanıtın değeri yıldızı değiştirmez. */
    stars: handled,
    level: { n: levelIndex + 1, name: LEVELS[levelIndex] ?? "" },
    next: next ? { label: next.label, remaining: next.remaining } : null,
    milestones,
  };
}
