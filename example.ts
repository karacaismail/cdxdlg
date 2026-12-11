import type { Answer, DiscoveryEvent, Event, FeatureId } from "./dedect.ts";
import { DedectEngine, DiscoveryEngine } from "./dedect.ts";

// v2 entry point. Each rendered form owns its own engine.
export function createDiscoveryForm() {
  const form = new DiscoveryEngine();
  return {
    getForm: () => form.snapshot(),
    handleFormEvent: (event: DiscoveryEvent) => form.dispatch(event),
  };
}

// Render answer buttons activated by click, Enter or Space to commit and advance.
// If using radios, arrow navigation must not commit or remove the group.
// Preserve Back/Edit, visible keyboard focus, and a live announcement when the field changes.
/** @deprecated v1 compatibility. New integrations use createDiscoveryForm. */
export function createForm(context: string) {
  const form = new DedectEngine(context);
  return {
    getForm: () => form.snapshot(),
    handleFormEvent: (event: Event) => form.dispatch(event),
  };
}

// Synthetic fixture only. Never prefill a real person's preferences.
export function syntheticExample() {
  const engine = new DedectEngine("synthetic-example");
  engine.dispatch({ type: "answer", questionId: "eligibility", value: "yes" });
  const preferences: Partial<Record<FeatureId, Answer>> = {
    giveAuthority: "yes",
    careGive: "yes",
  };
  for (;;) {
    const q = engine.snapshot().nextQuestion;
    if (q === null) return engine.snapshot();
    if (q.feature === null) throw new Error("Unexpected eligibility question");
    engine.dispatch({
      type: "answer",
      questionId: q.id,
      value: preferences[q.feature] ?? "no",
    });
  }
}
