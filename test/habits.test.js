import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, dayKey, getBestStreak, getStreak, lastDays, parseHabits, toggleDay } from "../src/habits.js";

test("dates cross months, years and leap days", () => {
  assert.equal(dayKey(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(addDays("2025-12-31", 1), "2026-01-01");
  assert.equal(addDays("2028-03-01", -1), "2028-02-29");
  assert.deepEqual(lastDays("2026-03-02", 3), ["2026-02-28", "2026-03-01", "2026-03-02"]);
});

test("current streak survives an unticked today but not a missed day", () => {
  assert.equal(getStreak(["2026-05-01", "2026-05-02"], "2026-05-03"), 2);
  assert.equal(getStreak(["2026-05-01", "2026-05-02"], "2026-05-02"), 2);
  assert.equal(getStreak(["2026-05-01"], "2026-05-03"), 0);
  assert.equal(getStreak([], "2026-05-03"), 0);
});

test("best streak ignores order and duplicates", () => {
  assert.equal(getBestStreak(["2026-01-03", "2026-01-01", "2026-01-02", "2026-01-02", "2026-02-01"]), 3);
  assert.equal(getBestStreak([]), 0);
});

test("toggling a day adds it, then removes it", () => {
  const on = toggleDay({ id: 1, name: "a", done: [] }, "2026-05-01");
  assert.deepEqual(on.done, ["2026-05-01"]);
  assert.deepEqual(toggleDay(on, "2026-05-01").done, []);
});

test("parseHabits keeps existing data and rejects junk", () => {
  const saved = [{ id: 1, name: "a", done: ["2026-05-01"] }];
  assert.deepEqual(parseHabits(JSON.stringify(saved)), saved);
  assert.deepEqual(parseHabits("[]"), []);
  for (const bad of ["nope", "{}", "[null]", '[{"name":"a"}]']) assert.equal(parseHabits(bad), null);
  const ids = parseHabits('[{"id":1,"name":"a","done":[]},{"id":1,"name":"b","done":[]}]').map((h) => h.id);
  assert.equal(new Set(ids).size, 2);
});
