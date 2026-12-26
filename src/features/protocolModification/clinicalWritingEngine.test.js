import test from "node:test";
import assert from "node:assert/strict";
import { rewriteClinicalStatus, clinicalWritingEngineInfo } from "./clinicalWritingEngine.js";

test("local engine builds a clinical paragraph and keeps observation separate from caregiver report", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "smiled when greeted, waved to staff, and bounced on the trampoline",
    engagementAndResponse: "independently requested a magic carpet ride",
    caregiverOrStaffReport: "Mother reported increased difficulty with transitions at home",
    relevantSettingEvents: "the usual therapist was absent",
    changeFromTypical: "Variable",
  });

  assert.match(result, /overall presentation was described as happy \/ positive/i);
  assert.match(result, /Direct observations included: Smiled when greeted/);
  assert.match(result, /Engagement and response included: Independently requested/);
  assert.match(result, /Mother reported increased difficulty with transitions at home/);
  assert.match(result, /Relevant setting information: The usual therapist was absent/);
  assert.match(result, /selected comparison.*"variable"/i);
});

test("local engine expands common contractions without changing the reported event", () => {
  const result = rewriteClinicalStatus({
    observedIndicators: "client didn't leave the activity area",
  });
  assert.match(result, /did not leave the activity area/i);
});

test("local engine returns an empty string when no clinical status details are entered", () => {
  assert.equal(rewriteClinicalStatus({}), "");
  assert.equal(rewriteClinicalStatus(null), "");
});

test("local engine does not create presentation or behavior facts that were not entered", () => {
  const result = rewriteClinicalStatus({
    observedIndicators: "looked toward the instructor",
  });
  assert.match(result, /looked toward the instructor/i);
  assert.doesNotMatch(result, /happy|aggressive|compliant|improved|mastered/i);
});

test("local engine labels unattributed report details and preserves explicit source attribution", () => {
  const unattributed = rewriteClinicalStatus({ caregiverOrStaffReport: "increased difficulty with bedtime" });
  const attributed = rewriteClinicalStatus({ caregiverOrStaffReport: "Father reported a later bedtime this week" });
  assert.match(unattributed, /Caregiver\/staff report:/);
  assert.match(attributed, /Father reported a later bedtime this week/);
  assert.doesNotMatch(attributed, /Caregiver\/staff report: Father reported/);
});

test("engine metadata makes the absence of external AI explicit", () => {
  assert.equal(clinicalWritingEngineInfo.externalServicesRequired, false);
  assert.equal(clinicalWritingEngineInfo.mode, "local-rules");
});
