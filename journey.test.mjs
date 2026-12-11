import assert from "node:assert/strict";
import test from "node:test";
import { DiscoveryEngine } from "./discovery-engine.ts";
import { journeyProgress } from "./form/journey.ts";
import { DIMENSIONS } from "./role-model.ts";

const start = () => {
  const e = new DiscoveryEngine();
  e.dispatch({ type: "eligibility", value: true });
  e.dispatch({ type: "frame", value: "real" });
  return e;
};
test("journey rewards participation equally for every answer including unknown and skip", () => {
  const outcomes = [0, 1, 2, 3, 4, "unsure", "skip"].map((value) => {
    const e = start();
    e.dispatch({ type: "answer", itemId: "giveAuthority.1", value });
    return journeyProgress(e.snapshot());
  });
  for (const result of outcomes) assert.deepEqual(result, outcomes[0]);
  assert.equal(outcomes[0].handled, 1);
  assert.equal(outcomes[0].coveredTopics, 1);
  assert.equal(outcomes[0].milestones[0].earned, true);
});
test("journey counts adaptive omissions and excluded topics once without changing evidence", () => {
  const e = start();
  for (const d of DIMENSIONS)
    for (const n of [1, 2])
      e.dispatch({ type: "answer", itemId: `${d.id}.${n}`, value: 2 });
  const before = e.snapshot();
  const progress = journeyProgress(before);
  assert.equal(progress.handled, 57);
  assert.equal(progress.percent, 100);
  assert.equal(progress.complete, true);
  assert.deepEqual(e.snapshot(), before);
  e.dispatch({ type: "exclude", dimensionId: "giveAuthority", value: true });
  assert.equal(journeyProgress(e.snapshot()).handled, 57);
  e.dispatch({ type: "mode", value: "full" });
  assert.equal(journeyProgress(e.snapshot()).handled, 39);
});
test("100 percent of expressions does not claim completion while a combination is pending", () => {
  const e = start();
  for (const d of DIMENSIONS)
    for (const n of [1, 2, 3]) {
      e.dispatch({
        type: "answer",
        itemId: `${d.id}.${n}`,
        value: ["giveAuthority", "receiveAuthority"].includes(d.id) ? 4 : 0,
      });
    }
  const progress = journeyProgress(e.snapshot());
  assert.equal(progress.percent, 100);
  assert.equal(progress.complete, false);
  assert.equal(progress.pending, "joint");
  assert.equal(progress.milestones[3].earned, false);
});
test("journey does not award a role or keep progress across profiles and reset", () => {
  const e = start();
  for (const n of [1, 2, 3])
    e.dispatch({ type: "answer", itemId: `giveAuthority.${n}`, value: 4 });
  const before = journeyProgress(e.snapshot());
  e.dispatch({ type: "identity", roleId: "Dominant", value: "adopt" });
  assert.deepEqual(journeyProgress(e.snapshot()), before);
  e.dispatch({
    type: "motive",
    roleId: "Dominant",
    motiveId: "relief",
    selected: true,
  });
  assert.deepEqual(journeyProgress(e.snapshot()), before);
  e.dispatch({ type: "frame", value: "fantasy" });
  assert.equal(journeyProgress(e.snapshot()).handled, 0);
  e.dispatch({ type: "frame", value: "real" });
  assert.deepEqual(journeyProgress(e.snapshot()), before);
  e.dispatch({ type: "reset" });
  assert.equal(journeyProgress(e.snapshot()).handled, 0);
});
test("clearing answers recomputes milestones without accumulated or duplicate rewards", () => {
  const e = start();
  e.dispatch({ type: "answer", itemId: "giveAuthority.1", value: 4 });
  e.dispatch({ type: "answer", itemId: "giveAuthority.1", value: 4 });
  assert.equal(journeyProgress(e.snapshot()).handled, 1);
  e.dispatch({ type: "clear_answer", itemId: "giveAuthority.1" });
  assert.equal(journeyProgress(e.snapshot()).handled, 0);
  assert.equal(journeyProgress(e.snapshot()).milestones[0].earned, false);
});
test("stars, level and next badge come only from the handled count", () => {
  const e = start();
  const empty = journeyProgress(e.snapshot());
  assert.equal(empty.stars, 0);
  assert.deepEqual(empty.level, { n: 1, name: "Minik adım" });
  assert.deepEqual(empty.next, { label: "İlk adım", remaining: 1 });
  for (const n of [1, 2, 3])
    e.dispatch({
      type: "answer",
      itemId: `giveAuthority.${n}`,
      value: "unsure",
    });
  for (const d of DIMENSIONS.slice(1, 8))
    e.dispatch({ type: "answer", itemId: `${d.id}.1`, value: 0 });
  const ten = journeyProgress(e.snapshot());
  assert.equal(ten.stars, 10);
  assert.deepEqual(ten.level, { n: 2, name: "Uslu" });
  assert.equal(ten.next.label, "Keşif çemberi");
  assert.equal(ten.next.remaining, DIMENSIONS.length - 8);
  for (const m of ten.milestones) assert.equal(typeof m.icon, "string");
});
