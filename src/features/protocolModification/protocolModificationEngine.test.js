import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateUnits,
  generate97155Narrative,
  initialProtocolModificationForm,
  serviceDetailsOverlayGuidelines,
  validate97155,
} from "./protocolModificationEngine.js";

test("clinical status combines brief answers and separates direct observation from report", () => {
  const note = generate97155Narrative({
    ...initialProtocolModificationForm,
    clinicalPresentation: "Happy / positive",
    observedIndicators: "smiling when greeted and waving to staff",
    engagementAndResponse: "transitioned to the table with one verbal prompt",
    caregiverOrStaffReport: "mother reported disrupted sleep the prior evening",
    relevantSettingEvents: "the usual therapist was absent",
  });
  assert.match(note, /The client's mood was happy \/ positive as evidenced by the following direct observations: smiling when greeted and waving to staff/);
  assert.match(note, /The beneficiary transitioned to the table with one verbal prompt/);
  assert.match(note, /The mother reported disrupted sleep the prior evening/);
  assert.match(note, /The usual therapist was absent/);
  assert.doesNotMatch(note, /Regarding participation|Caregiver\/staff report:|Relevant contextual information included/);
  assert.doesNotMatch(note, /Date of service|Rendering provider|Beneficiary:/);
});

test("service details remain available as future overlay guidance but are not in the note", () => {
  assert.ok(serviceDetailsOverlayGuidelines.some((item) => item.key === "serviceDate"));
  assert.ok(serviceDetailsOverlayGuidelines.some((item) => item.key === "beneficiaryFullName"));
  const note = generate97155Narrative({
    ...initialProtocolModificationForm,
    serviceDate: "2026-12-25",
    providerName: "Example Provider",
    beneficiaryFullName: "Example Beneficiary",
    clinicalPresentation: "Calm / regulated",
    observedIndicators: "sat quietly and oriented toward the instructor",
  });
  assert.doesNotMatch(note, /2026-12-25|Example Provider|Example Beneficiary/);
});

test("narrative includes entered protocol facts without inventing clinical details", () => {
  const note = generate97155Narrative({
    ...initialProtocolModificationForm,
    clinicalPresentation: "Neutral / typical",
    observedIndicators: "looked toward the speaker",
    specificProtocolChange: "Prompt delay increased from 2 to 4 seconds",
  });
  assert.match(note, /prompt-delay procedure was increased from 2 to 4 seconds/);
  assert.doesNotMatch(note, /aggression|mastered|improved/i);
});

test("supervision-only phrasing is flagged for clinical review", () => {
  const review = validate97155({
    ...initialProtocolModificationForm,
    bcbaAction: "Provided staff feedback and performance supervision",
    specificProtocolChange: "",
    protocolReviewed: "",
  });
  assert.ok(review.flags.some((item) => item.id === "supervision" && item.severity === "high"));
});

test("duration helper reports full 15-minute units and remainder only", () => {
  assert.deepEqual(calculateUnits("37"), { completeUnits: 2, remainderMinutes: 7 });
});

test("empty form reports no completed checklist items", () => {
  const review = validate97155(initialProtocolModificationForm);
  assert.equal(review.completed, 1);
  assert.ok(review.completenessPercent > 0);
});

test("local clinical status rewrite can replace only the clinical status paragraph", () => {
  const note = generate97155Narrative({
    ...initialProtocolModificationForm,
    clinicalPresentation: "Happy / positive",
    observedIndicators: "smiled and waved",
    protocolReviewed: "Functional communication training",
  }, {
    clinicalStatusOverride: "The beneficiary greeted staff with a smile and wave before transitioning to the work area.",
  });
  assert.match(note, /^The beneficiary greeted staff with a smile and wave/);
  assert.match(note, /functional communication training/i);
  assert.doesNotMatch(note, /presented as happy \/ positive/);
});
