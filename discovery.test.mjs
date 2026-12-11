import assert from "node:assert/strict";
import { test } from "node:test";
import { assessDimension, DiscoveryEngine } from "./dedect.ts";
import { DIMENSIONS, DISCOVERY_ROLES } from "./role-model.ts";

const start = () => {
  const e = new DiscoveryEngine();
  e.dispatch({ type: "eligibility", value: true });
  e.dispatch({ type: "frame", value: "real" });
  return e;
};
const fill = (e, id, values = [4, 4, 4]) =>
  values.forEach((value, i) => {
    e.dispatch({ type: "answer", itemId: `${id}.${i + 1}`, value });
  });
const role = (e, id) => e.snapshot().roles.find((r) => r.id === id);

test("57 distinct items cover 19 dimensions and all 13 target roles", () => {
  assert.equal(DIMENSIONS.length, 19);
  assert.equal(
    new Set(DIMENSIONS.flatMap((d) => d.items.map((i) => i.id))).size,
    57,
  );
  assert.equal(DISCOVERY_ROLES.filter((r) => r.target).length, 13);
});
test("missing, unknown and declined answers are not zero or evidence", () => {
  for (const values of [
    [],
    ["unsure", "unsure", "unsure"],
    ["skip", "skip", "skip"],
    [4, "unsure", undefined],
  ]) {
    const a = assessDimension(values);
    assert.equal(a.status, "insufficient");
    assert.equal(a.stable, false);
  }
  assert.equal(assessDimension([0, 0, 0]).status, "low");
});
test("two high answers cannot hide a possible conflicting third answer", () => {
  assert.equal(assessDimension([4, 3]).status, "insufficient");
  assert.deepEqual(assessDimension([4, 3]).possible, ["varies", "high"]);
  assert.equal(assessDimension([4, 4, 0]).status, "varies");
  assert.equal(assessDimension([3, 3, 2]).status, "high");
  assert.equal(assessDimension([3, 2, 2]).status, "explore");
});
test("every early stop preserves the outcome under all 125 numeric completions", () => {
  const classify = (a) =>
    Math.max(...a) - Math.min(...a) >= 3
      ? "varies"
      : a.filter((x) => x >= 3).length >= 2
        ? "high"
        : a.every((x) => x <= 1)
          ? "low"
          : "explore";
  for (let a = 0; a <= 4; a++)
    for (let b = 0; b <= 4; b++)
      for (let c = 0; c <= 4; c++) {
        const actual = assessDimension([a, b, c]);
        assert.equal(actual.status, classify([a, b, c]));
        for (const partial of [
          [a, b],
          [a, undefined, c],
          [undefined, b, c],
        ]) {
          const r = assessDimension(partial);
          if (r.stable) assert.equal(r.status, actual.status);
        }
      }
  assert.equal(assessDimension([2, 2]).stable, true);
  assert.equal(assessDimension([0, 4]).stable, true);
});
test("authority and action are independent and neither direction cancels another", () => {
  const e = start();
  fill(e, "receiveAuthority");
  fill(e, "giveAction");
  assert.equal(role(e, "Submissive").status, "supported");
  assert.equal(role(e, "Top").status, "supported");
  assert.notEqual(role(e, "Dominant").status, "supported");
  fill(e, "giveAuthority");
  assert.equal(role(e, "Switch").status, "needs_confirmation");
  e.dispatch({ type: "joint", roleId: "Switch", value: "yes" });
  assert.equal(role(e, "Switch").status, "supported");
});
test("care alone does not imply Daddy Dom or Little; age role is direct", () => {
  const e = start();
  fill(e, "giveCare");
  fill(e, "receiveCare");
  assert.notEqual(role(e, "Daddy Dom").status, "supported");
  assert.notEqual(role(e, "Little").status, "supported");
  fill(e, "ageRole");
  assert.equal(role(e, "Little").status, "supported");
});
test("Daddy Dom needs authority, care, paternal role and same-context confirmation", () => {
  const e = start();
  for (const id of ["giveAuthority", "giveCare", "paternal"]) fill(e, id);
  assert.equal(role(e, "Daddy Dom").status, "needs_confirmation");
  e.dispatch({ type: "joint", roleId: "Daddy Dom", value: "yes" });
  assert.equal(role(e, "Daddy Dom").status, "supported");
  fill(e, "receiveDegradation");
  assert.equal(role(e, "Degradee").status, "supported");
  assert.equal(role(e, "Daddy Dom").status, "supported");
});
test("opposite activity directions cannot impersonate a target role", () => {
  const e = start();
  fill(e, "giveRope");
  fill(e, "receivePain");
  fill(e, "giveDegradation");
  for (const r of ["Rope Bunny", "Sadist", "Degradee"])
    assert.notEqual(role(e, r).status, "supported");
  for (const r of ["Rigger", "Masochist", "Degrader"])
    assert.equal(role(e, r).status, "supported");
});
test("obedience and playful challenge can coexist", () => {
  const e = start();
  fill(e, "obedience");
  fill(e, "challenge");
  assert.equal(role(e, "Obedient").status, "supported");
  assert.equal(role(e, "Brat").status, "supported");
});
test("fantasy, real desire and experience stay separate", () => {
  const e = start();
  fill(e, "receiveRope");
  e.dispatch({
    type: "experience",
    dimensionId: "receiveRope",
    value: "not_tried",
  });
  assert.equal(role(e, "Rope Bunny").status, "supported");
  e.dispatch({ type: "frame", value: "fantasy" });
  assert.equal(Object.keys(e.snapshot().answers).length, 0);
  assert.notEqual(role(e, "Rope Bunny").status, "supported");
  fill(e, "giveRope");
  e.dispatch({ type: "frame", value: "real" });
  assert.equal(role(e, "Rope Bunny").status, "supported");
  assert.notEqual(role(e, "Rigger").status, "supported");
});
test("changed evidence removes stale identity and composite confirmation", () => {
  const e = start();
  fill(e, "receiveAuthority");
  fill(e, "belonging");
  e.dispatch({ type: "joint", roleId: "Slave", value: "yes" });
  e.dispatch({ type: "identity", roleId: "Slave", value: "adopt" });
  assert.deepEqual(e.snapshot().adopted, ["Slave"]);
  e.dispatch({ type: "answer", itemId: "belonging.1", value: 0 });
  assert.deepEqual(e.snapshot().adopted, []);
  assert.equal(e.snapshot().joint.Slave, undefined);
  assert.equal(e.snapshot().identity.Slave, undefined);
  assert.equal(role(e, "Slave").status, "context");
});
test("exclusion never means low interest and removes dependent role proposals", () => {
  const e = start();
  fill(e, "receiveAuthority");
  e.dispatch({ type: "exclude", dimensionId: "receiveAuthority", value: true });
  assert.equal(role(e, "Submissive").status, "excluded");
  assert.equal(
    e.snapshot().axes.find((a) => a.id === "receiveAuthority").status,
    "excluded",
  );
});
test("same answers yield same outcome in reverse order, no last-writer scoring", () => {
  const a = start(),
    b = start();
  const items = DIMENSIONS.flatMap((d) =>
    d.items.map((i, n) => [i.id, n === 0 ? 3 : 4]),
  );
  for (const [itemId, value] of items)
    a.dispatch({ type: "answer", itemId, value });
  for (const [itemId, value] of [...items].reverse())
    b.dispatch({ type: "answer", itemId, value });
  assert.deepEqual(a.snapshot().roles, b.snapshot().roles);
});
test("all unknown completes without guessing, and full mode reopens invariant omissions", () => {
  const e = start();
  let count = 0;
  while (e.snapshot().next) {
    const next = e.snapshot().next;
    assert.equal(next.kind, "item");
    e.dispatch({ type: "answer", itemId: next.item.id, value: "unsure" });
    count++;
    assert.ok(count <= 57);
  }
  assert.equal(count, 57);
  assert.equal(e.snapshot().supported.length, 0);
  const f = start();
  while (f.snapshot().next) {
    const next = f.snapshot().next;
    assert.equal(next.kind, "item");
    f.dispatch({ type: "answer", itemId: next.item.id, value: 2 });
  }
  assert.equal(Object.keys(f.snapshot().answers).length, 38);
  assert.equal(f.snapshot().omitted.length, 19);
  f.dispatch({ type: "mode", value: "full" });
  assert.equal(f.snapshot().next.kind, "item");
});
test("invalid events are rejected atomically and consent withdrawal clears both frames", () => {
  const e = start();
  fill(e, "giveAuthority");
  const before = e.snapshot();
  for (const event of [
    { type: "answer", itemId: "not-an-item", value: 4 },
    { type: "answer", itemId: "giveAuthority.1", value: NaN },
    { type: "answer", itemId: "giveAuthority.1", value: 5 },
    { type: "frame", value: "other" },
    { type: "identity", roleId: "Little", value: "adopt" },
    { type: "joint", roleId: "Slave", value: "yes" },
  ]) {
    assert.throws(() => e.dispatch(event));
    assert.deepEqual(e.snapshot(), before);
  }
  e.dispatch({ type: "eligibility", value: false });
  assert.equal(Object.keys(e.snapshot().answers).length, 0);
  assert.throws(() =>
    e.dispatch({ type: "answer", itemId: "giveAuthority.1", value: 4 }),
  );
});
test("snapshots cannot mutate engine state", () => {
  const e = start();
  fill(e, "giveAuthority");
  const s = e.snapshot();
  s.answers["giveAuthority.1"] = 0;
  s.axes[0].possible.length = 0;
  assert.equal(e.snapshot().answers["giveAuthority.1"], 4);
  assert.notEqual(e.snapshot().axes[0].possible.length, 0);
});

test("published model data cannot mutate the behavior of either engine", () => {
  const a = start();
  const b = start();
  const beforeA = a.snapshot();
  const beforeB = b.snapshot();
  assert.throws(() => DIMENSIONS[0].items.pop(), TypeError);
  assert.throws(() => {
    DIMENSIONS[0].items[0].prompt = "changed";
  }, TypeError);
  assert.throws(() => DISCOVERY_ROLES[0].dimensions.push("ageRole"), TypeError);
  assert.deepEqual(a.snapshot(), beforeA);
  assert.deepEqual(b.snapshot(), beforeB);
});

test("ownership is independent, reciprocal and requires a confirmed combination", () => {
  const e = start();
  fill(e, "belonging");
  fill(e, "giveAuthority");
  assert.notEqual(role(e, "Master / Owner").status, "supported");
  fill(e, "ownership");
  assert.equal(role(e, "Master / Owner").status, "needs_confirmation");
  e.dispatch({ type: "joint", roleId: "Master / Owner", value: "yes" });
  assert.equal(role(e, "Master / Owner").status, "supported");
  assert.notEqual(role(e, "Slave").status, "supported");
  e.dispatch({ type: "identity", roleId: "Master / Owner", value: "adopt" });
  e.dispatch({
    type: "motive",
    roleId: "Master / Owner",
    motiveId: "closeness",
    selected: true,
  });
  e.dispatch({ type: "answer", itemId: "ownership.1", value: 0 });
  assert.equal(role(e, "Master / Owner").status, "context");
  assert.equal(e.snapshot().joint["Master / Owner"], undefined);
  assert.equal(e.snapshot().identity["Master / Owner"], undefined);
  assert.equal(e.snapshot().motives["Master / Owner"], undefined);
  const f = start();
  fill(f, "ownership");
  assert.equal(
    f.snapshot().axes.find((a) => a.id === "ownership").status,
    "high",
  );
  assert.notEqual(role(f, "Master / Owner").status, "supported");
});
test("multiple optional motives do not alter scores, routing, identity or other roles", () => {
  const e = start();
  fill(e, "giveAuthority");
  fill(e, "giveCare");
  const before = e.snapshot();
  for (const motiveId of ["relief", "closeness"]) {
    e.dispatch({
      type: "motive",
      roleId: "Dominant",
      motiveId,
      selected: true,
    });
  }
  const s = e.snapshot();
  assert.deepEqual(s.motives.Dominant, ["relief", "closeness"]);
  assert.equal(s.motives.Caregiver, undefined);
  for (const key of [
    "roles",
    "axes",
    "next",
    "supported",
    "adopted",
    "answeredCount",
  ]) {
    assert.deepEqual(s[key], before[key]);
  }
  s.motives.Dominant.push("ownPower");
  assert.equal(e.snapshot().motives.Dominant.length, 2);
  e.dispatch({ type: "identity", roleId: "Dominant", value: "reject" });
  assert.equal(e.snapshot().motives.Dominant.length, 2);
  e.dispatch({
    type: "motive",
    roleId: "Dominant",
    motiveId: "relief",
    selected: false,
  });
  assert.deepEqual(e.snapshot().motives.Dominant, ["closeness"]);
});
test("motives reject invalid input atomically and remain separate across frames", () => {
  const e = start();
  fill(e, "giveAuthority");
  e.dispatch({
    type: "motive",
    roleId: "Dominant",
    motiveId: "ownPower",
    selected: true,
  });
  const before = e.snapshot();
  for (const event of [
    { type: "motive", roleId: "Little", motiveId: "closeness", selected: true },
    {
      type: "motive",
      roleId: "Dominant",
      motiveId: "invented",
      selected: true,
    },
    { type: "motive", roleId: "Dominant", motiveId: "closeness", selected: 1 },
  ]) {
    assert.throws(() => e.dispatch(event));
    assert.deepEqual(e.snapshot(), before);
  }
  assert.deepEqual(
    e.dispatch({
      type: "motive",
      roleId: "Dominant",
      motiveId: "ownPower",
      selected: true,
    }),
    before,
  );
  e.dispatch({ type: "frame", value: "fantasy" });
  assert.deepEqual(e.snapshot().motives, {});
  fill(e, "giveAuthority");
  e.dispatch({
    type: "motive",
    roleId: "Dominant",
    motiveId: "relief",
    selected: true,
  });
  e.dispatch({ type: "frame", value: "real" });
  assert.deepEqual(e.snapshot().motives.Dominant, ["ownPower"]);
  e.dispatch({ type: "eligibility", value: false });
  e.dispatch({ type: "eligibility", value: true });
  for (const value of ["real", "fantasy"]) {
    e.dispatch({ type: "frame", value });
    assert.deepEqual(e.snapshot().motives, {});
  }
});
test("declining a joint confirmation clears its motives without changing other roles", () => {
  const e = start();
  fill(e, "giveAuthority");
  fill(e, "receiveAuthority");
  e.dispatch({ type: "joint", roleId: "Switch", value: "yes" });
  for (const roleId of ["Switch", "Dominant"]) {
    e.dispatch({
      type: "motive",
      roleId,
      motiveId: "closeness",
      selected: true,
    });
  }
  e.dispatch({ type: "joint", roleId: "Switch", value: "no" });
  assert.equal(e.snapshot().motives.Switch, undefined);
  assert.deepEqual(e.snapshot().motives.Dominant, ["closeness"]);
});
