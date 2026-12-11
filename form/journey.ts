import type { DiscoverySnapshot } from "../discovery-engine.ts";
import { DIMENSIONS } from "../role-model.ts";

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
  return {
    handled,
    total,
    coveredTopics,
    percent: Math.floor((handled / total) * 100),
    complete,
    pending: state.next?.kind ?? null,
    milestones: [
      {
        id: "first",
        label: "İlk adım",
        detail: "Bir yanıta veya sınır seçimine yer açma.",
        earned: handled > 0,
      },
      {
        id: "breadth",
        label: "Keşif çemberi",
        detail: "Her konuya en az bir kez bakma.",
        earned: coveredTopics === DIMENSIONS.length,
      },
      {
        id: "round",
        label: "İfade turu",
        detail: "Gerekli ifadeleri ele alma.",
        earned: handled === total,
      },
      {
        id: "review",
        label: "Durup bakma",
        detail: "Sonucu ve eksik bilgileri incelemeye hazır olma.",
        earned: complete,
      },
    ],
  };
}
