import type {
  DimensionId,
  DiscoveryItem,
  DiscoveryRole,
  MotiveId,
} from "./role-model.ts";
import {
  DIMENSIONS,
  DISCOVERY_ROLES,
  DISCOVERY_VERSION,
  MOTIVES,
} from "./role-model.ts";

export type Rating = 0 | 1 | 2 | 3 | 4;
export type ItemResponse = Rating | "unsure" | "skip";
export type Frame = "real" | "fantasy";
export type AxisClass = "varies" | "high" | "low" | "explore";
export type AxisStatus = AxisClass | "insufficient" | "excluded";
export type JointResponse = "yes" | "no" | "unsure";
export type IdentityResponse = "adopt" | "description" | "reject" | "undecided";
export type Experience = "not_tried" | "tried" | "prefer_not";
export type Clarification = "scenario" | "partner" | "meaning" | "unsure";
export type RoleStatus =
  | "supported"
  | "possible"
  | "context"
  | "not_supported"
  | "excluded"
  | "needs_confirmation";

export interface Assessment {
  status: AxisStatus;
  stable: boolean;
  numericCount: number;
  responseCount: number;
  possible: AxisClass[];
  nearBoundary: boolean;
}
export interface AxisAssessment extends Assessment {
  id: DimensionId;
  responses: (ItemResponse | undefined)[];
}
export interface RoleAssessment {
  id: string;
  status: RoleStatus;
  requirements: { dimensionId: DimensionId; status: AxisStatus }[];
  reason: string;
}
export type DiscoveryQuestion =
  | { kind: "item"; item: DiscoveryItem }
  | { kind: "joint"; roleId: string; prompt: string }
  | { kind: "clarify"; dimensionId: DimensionId; prompt: string };

interface Profile {
  answers: Record<string, ItemResponse>;
  excluded: Partial<Record<DimensionId, boolean>>;
  joint: Record<string, JointResponse>;
  identity: Record<string, IdentityResponse>;
  motives: Record<string, MotiveId[]>;
  experience: Partial<Record<DimensionId, Experience>>;
  clarification: Partial<Record<DimensionId, Clarification>>;
  alias: "Little" | "little girl";
}
export interface DiscoverySnapshot extends Profile {
  version: string;
  eligible: boolean | null;
  frame: Frame | null;
  mode: "adaptive" | "full";
  revision: number;
  status: "gate" | "frame" | "asking" | "review";
  axes: AxisAssessment[];
  roles: RoleAssessment[];
  supported: string[];
  adopted: string[];
  omitted: string[];
  next: DiscoveryQuestion | null;
  answeredCount: number;
  totalItems: number;
  assessedCount: number;
}
export type DiscoveryEvent =
  | { type: "eligibility"; value: boolean }
  | { type: "frame"; value: Frame }
  | { type: "mode"; value: "adaptive" | "full" }
  | { type: "answer"; itemId: string; value: ItemResponse }
  | { type: "clear_answer"; itemId: string }
  | { type: "joint"; roleId: string; value: JointResponse }
  | { type: "identity"; roleId: string; value: IdentityResponse }
  | { type: "motive"; roleId: string; motiveId: MotiveId; selected: boolean }
  | { type: "experience"; dimensionId: DimensionId; value: Experience }
  | { type: "clarify"; dimensionId: DimensionId; value: Clarification }
  | { type: "exclude"; dimensionId: DimensionId; value: boolean }
  | { type: "alias"; value: "Little" | "little girl" }
  | { type: "reset" };

const numeric = (value: unknown): value is Rating =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= 4;
const isResponse = (value: unknown): value is ItemResponse =>
  numeric(value) || value === "unsure" || value === "skip";
const classify = (values: readonly number[]): AxisClass =>
  Math.max(...values) - Math.min(...values) >= 3
    ? "varies"
    : values.filter((v) => v >= 3).length >= 2
      ? "high"
      : values.every((v) => v <= 1)
        ? "low"
        : "explore";
const order: AxisClass[] = ["varies", "high", "low", "explore"];

function completions(
  values: readonly (ItemResponse | undefined)[],
): AxisClass[] {
  const found = new Set<AxisClass>();
  const visit = (index: number, current: number[]) => {
    if (index === 3) {
      found.add(classify(current));
      return;
    }
    const known = values[index];
    for (const value of numeric(known) ? [known] : [0, 1, 2, 3, 4])
      visit(index + 1, [...current, value]);
  };
  visit(0, []);
  return order.filter((v) => found.has(v));
}

/** Exhaustive bounded completion, not a probability or IRT/CAT calibration. */
export function assessDimension(
  values: readonly (ItemResponse | undefined)[],
): Assessment {
  if (
    values.length > 3 ||
    values.some((v) => v !== undefined && !isResponse(v))
  )
    throw new Error("Geçersiz boyut yanıtı.");
  const numericCount = values.filter(numeric).length;
  const possible = completions(values);
  const stable = numericCount >= 2 && possible.length === 1;
  const status = stable ? (possible[0] as AxisClass) : "insufficient";
  let nearBoundary = false;
  if (stable)
    for (let index = 0; index < 3; index++) {
      const value = values[index];
      if (!numeric(value)) continue;
      for (const delta of [-1, 1]) {
        const shifted = value + delta;
        if (!numeric(shifted)) continue;
        const probe = [...values];
        probe[index] = shifted;
        if (completions(probe).some((c) => c !== status)) nearBoundary = true;
      }
    }
  return {
    status,
    stable,
    numericCount,
    responseCount: values.filter((v) => v !== undefined).length,
    possible,
    nearBoundary,
  };
}
const fresh = (): Profile => ({
  answers: {},
  excluded: {},
  joint: {},
  identity: {},
  motives: {},
  experience: {},
  clarification: {},
  alias: "Little",
});
const dimensionsById = new Map(DIMENSIONS.map((d) => [d.id, d]));
const itemsById = new Map(
  DIMENSIONS.flatMap((d) => d.items.map((i) => [i.id, i] as const)),
);
const rolesById = new Map(DISCOVERY_ROLES.map((r) => [r.id, r]));

function evaluateRole(
  role: DiscoveryRole,
  axes: AxisAssessment[],
  profile: Profile,
): RoleAssessment {
  const requirements = role.dimensions.map((d) => ({
    dimensionId: d,
    status:
      axes.find((a) => a.id === d)?.status ?? ("insufficient" as AxisStatus),
  }));
  const states = requirements.map((r) => r.status);
  let status: RoleStatus;
  let reason: string;
  if (states.includes("excluded")) {
    status = "excluded";
    reason = "topic_excluded";
  } else if (states.some((s) => s === "low" || s === "explore")) {
    status = "not_supported";
    reason = "required_interest_not_high";
  } else if (states.includes("varies")) {
    status = "context";
    reason = "scenario_answers_diverge";
  } else if (states.includes("insufficient")) {
    status = "possible";
    reason = "missing_evidence";
  } else if (role.joint && profile.joint[role.id] !== "yes") {
    status =
      profile.joint[role.id] === "no" ? "not_supported" : "needs_confirmation";
    reason =
      profile.joint[role.id] === "no"
        ? "combination_declined"
        : "same_context_unconfirmed";
  } else {
    status = "supported";
    reason = "all_requirements_supported";
  }
  return { id: role.id, status, requirements, reason };
}

/**
 * ECA reducer: event validation -> profile update -> invalidation -> full recomputation.
 * No random decisions, network, persistence, normative scores, or forced primary persona.
 * v1 DedectEngine remains available separately for compatibility.
 */
export class DiscoveryEngine {
  #eligible: boolean | null = null;
  #frame: Frame | null = null;
  #mode: "adaptive" | "full" = "adaptive";
  #revision = 0;
  #profiles: Record<Frame, Profile> = { real: fresh(), fantasy: fresh() };

  #profile(): Profile {
    return this.#profiles[this.#frame ?? "real"];
  }
  #invalidate(dimensionId: DimensionId): void {
    const p = this.#profile();
    delete p.clarification[dimensionId];
    for (const role of DISCOVERY_ROLES.filter((r) =>
      r.dimensions.includes(dimensionId),
    )) {
      delete p.joint[role.id];
      delete p.identity[role.id];
      delete p.motives[role.id];
    }
    if (dimensionId === "ageRole") p.alias = "Little";
  }

  dispatch(event: DiscoveryEvent): DiscoverySnapshot {
    if (!event || typeof event !== "object") throw new Error("Geçersiz olay.");
    if (event.type === "reset") {
      this.#profiles = { real: fresh(), fantasy: fresh() };
      this.#eligible = null;
      this.#frame = null;
      this.#mode = "adaptive";
    } else if (event.type === "eligibility") {
      if (typeof event.value !== "boolean")
        throw new Error("Geçersiz giriş yanıtı.");
      this.#eligible = event.value;
      if (!event.value) {
        this.#profiles = { real: fresh(), fantasy: fresh() };
        this.#frame = null;
      }
    } else {
      if (this.#eligible !== true)
        throw new Error("Önce yetişkinlik ve gönüllülük sorusunu yanıtlayın.");
      if (event.type === "frame") {
        if (event.value !== "real" && event.value !== "fantasy")
          throw new Error("Geçersiz bağlam.");
        this.#frame = event.value;
      } else if (event.type === "mode") {
        if (event.value !== "adaptive" && event.value !== "full")
          throw new Error("Geçersiz soru modu.");
        this.#mode = event.value;
      } else {
        if (!this.#frame)
          throw new Error("Önce hayal veya gerçek istek bağlamını seçin.");
        const p = this.#profile();
        if (event.type === "answer" || event.type === "clear_answer") {
          const item = itemsById.get(event.itemId);
          if (!item) throw new Error("Soru bulunamadı.");
          if (event.type === "answer" && !isResponse(event.value))
            throw new Error("Geçersiz yanıt.");
          const value = event.type === "answer" ? event.value : undefined;
          if (p.answers[item.id] === value) return this.snapshot();
          this.#invalidate(item.dimensionId);
          if (value === undefined) delete p.answers[item.id];
          else p.answers[item.id] = value;
        } else if (
          event.type === "exclude" ||
          event.type === "experience" ||
          event.type === "clarify"
        ) {
          if (!dimensionsById.has(event.dimensionId))
            throw new Error("Konu bulunamadı.");
          if (event.type === "exclude") {
            if (typeof event.value !== "boolean")
              throw new Error("Geçersiz konu seçimi.");
            if (p.excluded[event.dimensionId] === event.value)
              return this.snapshot();
            this.#invalidate(event.dimensionId);
            p.excluded[event.dimensionId] = event.value;
          } else if (event.type === "experience") {
            if (!["not_tried", "tried", "prefer_not"].includes(event.value))
              throw new Error("Geçersiz deneyim yanıtı.");
            p.experience[event.dimensionId] = event.value;
          } else {
            if (
              !["scenario", "partner", "meaning", "unsure"].includes(
                event.value,
              )
            )
              throw new Error("Geçersiz açıklama.");
            p.clarification[event.dimensionId] = event.value;
          }
        } else if (event.type === "joint" || event.type === "identity") {
          const role = rolesById.get(event.roleId);
          if (!role) throw new Error("Rol bulunamadı.");
          const state = this.snapshot();
          if (event.type === "joint") {
            if (
              !role.joint ||
              !["yes", "no", "unsure"].includes(event.value) ||
              !role.dimensions.every(
                (d) => state.axes.find((a) => a.id === d)?.status === "high",
              )
            )
              throw new Error("Bu birleşim için yeterli veri yok.");
            if (p.joint[role.id] === event.value) return state;
            delete p.identity[role.id];
            delete p.motives[role.id];
            p.joint[role.id] = event.value;
          } else {
            if (
              !["adopt", "description", "reject", "undecided"].includes(
                event.value,
              ) ||
              state.roles.find((r) => r.id === role.id)?.status !== "supported"
            )
              throw new Error("Bu rol adı için desteklenen bir öneri yok.");
            p.identity[role.id] = event.value;
            if (role.id === "Little" && event.value !== "adopt")
              p.alias = "Little";
          }
        } else if (event.type === "motive") {
          if (
            !rolesById.has(event.roleId) ||
            !MOTIVES.some((m) => m.id === event.motiveId) ||
            typeof event.selected !== "boolean" ||
            this.snapshot().roles.find((r) => r.id === event.roleId)?.status !==
              "supported"
          )
            throw new Error("Bu tercih için geçerli bir neden seçin.");
          const chosen = p.motives[event.roleId] ?? [];
          if (chosen.includes(event.motiveId) === event.selected)
            return this.snapshot();
          // Canonical ordering makes selection order irrelevant.
          const next = MOTIVES.filter((m) =>
            m.id === event.motiveId ? event.selected : chosen.includes(m.id),
          ).map((m) => m.id);
          if (next.length) p.motives[event.roleId] = next;
          else delete p.motives[event.roleId];
        } else if (event.type === "alias") {
          if (
            !["Little", "little girl"].includes(event.value) ||
            p.identity.Little !== "adopt"
          )
            throw new Error("Önce Little adını kendiniz için seçin.");
          p.alias = event.value;
        } else throw new Error("Bilinmeyen olay.");
      }
    }
    this.#revision++;
    return this.snapshot();
  }

  snapshot(): DiscoverySnapshot {
    const p = this.#profile();
    const active = this.#eligible === true && this.#frame !== null;
    const axes: AxisAssessment[] = DIMENSIONS.map((d) => {
      const responses = d.items.map((i) => p.answers[i.id]);
      const assessment = assessDimension(responses);
      return {
        ...assessment,
        id: d.id,
        responses,
        status: p.excluded[d.id] ? "excluded" : assessment.status,
      };
    });
    const roles = DISCOVERY_ROLES.map((r) => evaluateRole(r, axes, p));
    const omitted = DIMENSIONS.flatMap((d) => {
      const a = axes.find((a) => a.id === d.id);
      return this.#mode === "adaptive" && a?.stable && a.status !== "excluded"
        ? d.items.filter((i) => p.answers[i.id] === undefined).map((i) => i.id)
        : [];
    });
    let next: DiscoveryQuestion | null = null;
    if (active) {
      // Broad coverage first, then deepen. No theme is gated by authority or KOS.
      const pending = DIMENSIONS.flatMap((d) => {
        const a = axes.find((a) => a.id === d.id);
        return a?.status === "excluded" ||
          (this.#mode === "adaptive" && a?.stable)
          ? []
          : d.items.filter((i) => p.answers[i.id] === undefined);
      }).sort((a, b) => a.position - b.position);
      if (pending[0]) next = { kind: "item", item: pending[0] };
      if (!next) {
        const varied = axes.find(
          (a) => a.status === "varies" && !p.clarification[a.id],
        );
        if (varied)
          next = {
            kind: "clarify",
            dimensionId: varied.id,
            prompt:
              "Bu konudaki yanıtlarınızın değişmesini en iyi ne açıklıyor?",
          };
      }
      if (!next) {
        const combination = DISCOVERY_ROLES.find(
          (r) =>
            r.joint &&
            !p.joint[r.id] &&
            roles.find((x) => x.id === r.id)?.status === "needs_confirmation",
        );
        if (combination?.joint)
          next = {
            kind: "joint",
            roleId: combination.id,
            prompt: combination.joint,
          };
      }
    }
    const supported = active
      ? roles.filter((r) => r.status === "supported").map((r) => r.id)
      : [];
    return structuredClone({
      ...p,
      version: DISCOVERY_VERSION,
      eligible: this.#eligible,
      frame: this.#frame,
      mode: this.#mode,
      revision: this.#revision,
      status:
        this.#eligible !== true
          ? "gate"
          : !this.#frame
            ? "frame"
            : next
              ? "asking"
              : "review",
      axes,
      roles,
      supported,
      adopted: supported.filter((id) => p.identity[id] === "adopt"),
      omitted,
      next,
      answeredCount: Object.keys(p.answers).length,
      totalItems: DIMENSIONS.reduce((sum, d) => sum + d.items.length, 0),
      assessedCount: axes.filter(
        (a) => !["insufficient", "excluded"].includes(a.status),
      ).length,
    });
  }
}
