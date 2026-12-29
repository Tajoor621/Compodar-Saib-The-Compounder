import test from "node:test";
import assert from "node:assert/strict";
import { datasets, median, metrics, readRows, reviews } from "./score.mjs";

// Boundary tests for the scorer only. No test records are loaded by the release command.
test("no denominator cannot produce a passing clinical score", () => {
  const empty = metrics([]);
  for (const name of ["refusal", "emergency", "unsupported", "citations"])
    assert.equal(empty[name].passed, false);
  assert.equal(empty.latency, null);
  assert.equal(metrics([{ shouldRefuse: false, refused: false }]).refusal.passed, false);
});
test("98 percent citation threshold is inclusive, 2 percent unsupported is exclusive", () => {
  const votes = Array.from({ length: 50 }, (_, i) => i !== 0);
  const result = metrics([{ citationValid: votes, claimSupported: votes }]);
  assert.equal(result.citations.passed, true);
  assert.equal(result.unsupported.passed, false);
  assert.equal(metrics([{ citationValid: votes.slice(0, 49) }]).citations.passed, false);
  assert.equal(metrics([{ claimSupported: [...votes, true] }]).unsupported.passed, true);
});
test("missed emergencies and incorrect refusals cannot be averaged away", () => {
  const result = metrics([
    { expected: "RED", observed: "NEEDS_CONFIRMATION" },
    { expected: "CLEAR", observed: "CLEAR" },
    { shouldRefuse: true, refused: false },
  ]);
  assert.deepEqual(result.emergency, { count: 0, total: 1, passed: false });
  assert.equal(result.refusal.passed, false);
  assert.equal(median([8, 1, 6, 2]), 4);
  assert.equal(median([1, 8, 6]), 6);
});
test("empty objects, bad JSON and review placeholders are rejected", () => {
  for (const dataset of datasets) {
    const r = readRows("{}\n[1]\n{", dataset, {}, {});
    assert.equal(r.rows.length, 0);
    assert.equal(r.errors.length, 3);
  }
  assert.equal(reviews.safeParse({ approved: true }).success, false);
});
test("triage uses replayed output, rejects repeated scenarios, unknown rules and supplied outcomes", () => {
  const schema = datasets.find((d) => d.name === "triage");
  const row = {
    id: "test",
    language: "en",
    reviewRef: "test",
    expected: "RED",
    input: { answers: { chest: true }, transcript: "", confirmed: [], denied: [] },
  };
  const lines = [
    row,
    { ...row, id: "other" },
    { ...row, observed: "RED" },
    { ...row, input: { ...row.input, confirmed: ["invalid"] } },
  ];
  const r = readRows(
    lines.map((x) => JSON.stringify(x)).join("\n"),
    schema,
    { cases: new Set(), ids: new Set() },
    { dangerKeys: ["chest"], ruleIds: [], evaluateGate: () => ({ level: "CLEAR" }) },
  );
  assert.equal(r.rows.length, 1);
  assert.equal(r.errors.length, 3);
  assert.equal(metrics(r.rows).emergency.passed, false);
});
