import assert from "node:assert/strict";
import test from "node:test";
import { DedectEngine, FEATURES, ROLE_RULES } from "./dedect.ts";
import * as example from "./example.ts";
import { scoreEcrR, scoreNfcs15 } from "./psychometrics.ts";

test("Form adapters keep separate people and form instances isolated", () => {
  assert.equal(typeof example.createForm, "function");
  const first = example.createForm("first-context");
  const second = example.createForm("second-context");
  first.handleFormEvent({
    type: "answer",
    questionId: "eligibility",
    value: "yes",
  });
  assert.equal(first.getForm().answeredCount, 1);
  assert.equal(second.getForm().answeredCount, 0);
  assert.equal(second.getForm().nextQuestion.id, "eligibility");
  assert.equal(second.getForm().context, "second-context");
});

function answer(engine, value) {
  const q = engine.snapshot().nextQuestion;
  assert.ok(q, "A question must be available");
  return engine.dispatch({ type: "answer", questionId: q.id, value });
}

test("Answer history is a detached copy and follows revisions and consent withdrawal", () => {
  const engine = new DedectEngine("history-test");
  answer(engine, "yes");
  let state = engine.snapshot();
  assert.deepEqual(state.answers, { eligibility: "yes" });
  state.answers.eligibility = "no";
  assert.equal(engine.snapshot().answers.eligibility, "yes");
  const id = engine.snapshot().nextQuestion.id;
  answer(engine, "unsure");
  answer(engine, "yes");
  state = engine.dispatch({ type: "revise", questionId: id, value: "no" });
  assert.equal(state.answers[`${id}.clarify`], undefined);
  state = engine.dispatch({
    type: "revise",
    questionId: "eligibility",
    value: "no",
  });
  assert.deepEqual(state.answers, { eligibility: "no" });
});
function run(values = {}, uncertain = false) {
  const engine = new DedectEngine("current-relationship");
  answer(engine, "yes");
  let n = 0;
  while (engine.snapshot().nextQuestion) {
    assert.ok(n++ < 27, "Form must terminate");
    const q = engine.snapshot().nextQuestion;
    answer(engine, values[q.feature] ?? (uncertain ? "unsure" : "no"));
  }
  return engine;
}

test("Eligibility comes first and refusal discloses no roles", () => {
  const e = new DedectEngine("current");
  assert.equal(e.snapshot().nextQuestion.id, "eligibility");
  const s = answer(e, "no");
  assert.equal(s.status, "ineligible");
  assert.equal(s.roles.length, 0);
  assert.equal(s.nextQuestion, null);
});

test("No interests cannot become Dominant by a fallback or zero tie", () => {
  const s = run().snapshot();
  assert.equal(s.status, "complete");
  assert.equal(s.outcome, "outside_catalog");
  assert.equal(s.primary, null);
  assert.equal(s.answeredCount, 6);
  assert.equal(s.roles.length, 0);
});

test("Both authority directions survive without cancellation", () => {
  const s = run({ giveAuthority: "yes", receiveAuthority: "yes" }).snapshot();
  assert.ok(s.roles.includes("Dominant"));
  assert.ok(s.roles.includes("Submissive"));
  assert.equal(s.primary, null);
  assert.equal(s.outcome, "multiple");
});

test("Specific identities refine bases without removing their evidence", () => {
  const s = run({ giveAuthority: "yes", careGive: "yes" }).snapshot();
  assert.deepEqual(s.roles, ["Dominant", "Daddy Dom"]);
  assert.deepEqual(s.displayCandidates, ["Daddy Dom"]);
  assert.equal(s.primary, "Daddy Dom");
  assert.equal(s.primaryBasis, "single_rule_candidate");
});

test("Pain interest does not require authority; care does not exclude it", () => {
  const s = run({ giveAction: "yes", painGive: "yes" }).snapshot();
  assert.deepEqual(s.roles, ["Top", "Sadist"]);
  const mixed = run({
    giveAuthority: "yes",
    careGive: "yes",
    giveAction: "yes",
    painGive: "yes",
  }).snapshot();
  assert.ok(mixed.roles.includes("Daddy Dom"));
  assert.ok(mixed.roles.includes("Sadist"));
});

test("Degradee does not require low care or authority", () => {
  const s = run({ degradationReceive: "yes" }).snapshot();
  assert.deepEqual(s.roles, ["Degradee"]);
  assert.equal(s.primary, "Degradee");
});

test("Unknown answers never become no and terminate with ambiguity", () => {
  const s = run({}, true).snapshot();
  assert.equal(s.status, "needs_clarification");
  assert.equal(s.primary, null);
  assert.equal(s.unresolvedRoles.length, 13);
  assert.equal(s.answeredCount, 27);
});

test("Only the active question accepts a fresh answer", () => {
  const e = new DedectEngine("current");
  assert.throws(() =>
    e.dispatch({ type: "answer", questionId: "painGive", value: "yes" }),
  );
  assert.throws(() =>
    e.dispatch({ type: "answer", questionId: "eligibility", value: 1 }),
  );
  assert.throws(() => e.dispatch(null));
  assert.throws(() =>
    e.dispatch({ type: "answer", questionId: "__proto__", value: "yes" }),
  );
});

test("Revision reopens the necessary branch and invalidates the chosen primary", () => {
  const e = run({
    giveAction: "yes",
    painGive: "yes",
    receiveAuthority: "yes",
  });
  e.dispatch({ type: "choose_primary", role: "Sadist" });
  let s = e.dispatch({ type: "revise", questionId: "giveAction", value: "no" });
  assert.equal(s.primary, "Submissive");
  assert.ok(!s.roles.includes("Sadist"));
  s = e.dispatch({ type: "revise", questionId: "giveAuthority", value: "yes" });
  assert.equal(s.status, "asking");
  assert.equal(s.primary, null);
});

test("Unknown then clarification, revision removes stale clarification", () => {
  const e = new DedectEngine("current");
  answer(e, "yes");
  const id = e.snapshot().nextQuestion.id;
  answer(e, "unsure");
  assert.equal(e.snapshot().nextQuestion.id, `${id}.clarify`);
  answer(e, "yes");
  const s = e.dispatch({ type: "revise", questionId: id, value: "unsure" });
  assert.equal(s.nextQuestion.id, `${id}.clarify`);
});

test("Changing context and refusing eligibility erase prior answers", () => {
  const e = run({ receiveAction: "yes", ropeReceive: "yes" });
  let s = e.dispatch({ type: "set_context", context: "another-context" });
  assert.equal(s.answeredCount, 0);
  assert.equal(s.nextQuestion.id, "eligibility");
  assert.equal(s.context, "another-context");
  answer(e, "yes");
  answer(e, "yes");
  s = e.dispatch({ type: "revise", questionId: "eligibility", value: "no" });
  assert.equal(s.answeredCount, 1);
  assert.equal(s.roles.length, 0);
});

test("Snapshots cannot mutate internal answers or definitions", () => {
  const e = new DedectEngine("current");
  const s = e.snapshot();
  s.nextQuestion.prompt = "tampered";
  s.roles.push("Sadist");
  assert.notEqual(e.snapshot().nextQuestion.prompt, "tampered");
  assert.equal(e.snapshot().roles.length, 0);
  assert.throws(() => {
    ROLE_RULES[0].all.push("painGive");
  });
});

test("A selected display identity never changes the underlying multi-role result", () => {
  const e = run({ giveAuthority: "yes", receiveAuthority: "yes" });
  const s = e.dispatch({ type: "choose_primary", role: "Dominant" });
  assert.equal(s.outcome, "multiple");
  assert.equal(s.primaryBasis, "user_selected");
  assert.equal(s.roles.length, 2);
  assert.throws(() => e.dispatch({ type: "choose_primary", role: "Slave" }));
});

test("ECR-R uses 8-x reversal, complete data and the original 1–7 range", () => {
  const all4 = Array(36).fill(4);
  assert.deepEqual(scoreEcrR(all4), {
    anxiety: 4,
    avoidance: 4,
    itemCount: 36,
    roleInference: false,
  });
  const keyed = Array.from({ length: 36 }, (_, i) =>
    [9, 11, 20, 22, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36].includes(i + 1)
      ? 7
      : 1,
  );
  assert.equal(scoreEcrR(keyed).anxiety, 1);
  assert.equal(scoreEcrR(keyed).avoidance, 1);
  assert.throws(() => scoreEcrR(Array(35).fill(4)));
  assert.throws(() => scoreEcrR(Array(36).fill(NaN)));
  assert.throws(() => scoreEcrR(Array(36).fill("4")));
});

test("NFCS-15 sums 15 complete 1–6 values without role inference", () => {
  assert.equal(scoreNfcs15(Array(15).fill(1)).total, 15);
  assert.equal(scoreNfcs15(Array(15).fill(6)).total, 90);
  assert.throws(() => scoreNfcs15(Array(15).fill(0)));
});

test("All 8192 complete profiles match an independent role oracle and minimal path count", () => {
  const ids = FEATURES.map((f) => f.id);
  assert.equal(ids.length, 13);
  for (let mask = 0; mask < 2 ** ids.length; mask++) {
    const b = Object.fromEntries(
      ids.map((id, i) => [id, Boolean(mask & (1 << i))]),
    );
    const s = run(
      Object.fromEntries(ids.map((id) => [id, b[id] ? "yes" : "no"])),
    ).snapshot();
    const expected = [];
    if (b.giveAuthority) expected.push("Dominant");
    if (b.receiveAuthority) expected.push("Submissive");
    if (b.giveAction) expected.push("Top");
    if (b.receiveAction) expected.push("Bottom");
    if (b.receiveAuthority && b.broadDelegation) expected.push("Slave");
    if (b.receiveAuthority && b.structureReceive) expected.push("Obedient");
    if (b.receiveAuthority && b.challengeReceive) expected.push("Brat");
    if (b.giveAuthority && b.challengeGive) expected.push("Brat Tamer");
    if (b.giveAuthority && b.careGive) expected.push("Daddy Dom");
    if (b.receiveAuthority && b.careReceive) expected.push("little girl");
    if (b.giveAction && b.painGive) expected.push("Sadist");
    if (b.receiveAction && b.ropeReceive) expected.push("Rope Bunny");
    if (b.degradationReceive) expected.push("Degradee");
    assert.deepEqual(s.roles, expected, `profile ${mask}`);
    const minimum =
      6 +
      (b.giveAuthority ? 2 : 0) +
      (b.receiveAuthority ? 4 : 0) +
      (b.giveAction ? 1 : 0) +
      (b.receiveAction ? 1 : 0);
    assert.equal(s.answeredCount, minimum, `minimal path ${mask}`);
    assert.equal(s.status, "complete");
  }
});
