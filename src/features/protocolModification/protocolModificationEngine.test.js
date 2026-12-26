import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateUnits,
  generate97155Narrative,
  initialProtocolModificationForm,
  validate97155,
} from "./protocolModificationEngine.js";

test("narrative includes entered facts without inventing clinical details", () => {
  const note = generate97155Narrative({
    ...initialProtocolModificationForm,
    clinicalContext: "Client entered the clinic smiling",
    specificProtocolChange: "Prompt delay increased from 2 to 4 seconds",
  });
  assert.match(note, /entered the clinic smiling/);
  assert.match(note, /Prompt delay increased from 2 to 4 seconds/);
  assert.doesNotMatch(note, /aggression|mastered|improved/i);
});

test("telehealth is flagged for clinical and payer review", () => {
  const review = validate97155({ ...initialProtocolModificationForm, deliveryMode: "Telehealth" });
  assert.ok(review.flags.some((item) => item.id === "telehealth" && item.severity === "high"));
});

test("duration helper reports full 15-minute units and remainder only", () => {
  assert.deepEqual(calculateUnits("37"), { completeUnits: 2, remainderMinutes: 7 });
});

test("empty form reports no completed checklist items", () => {
  const review = validate97155(initialProtocolModificationForm);
  assert.equal(review.completed, 0);
  assert.equal(review.completenessPercent, 0);
});
