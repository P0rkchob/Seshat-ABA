import test from "node:test";
import assert from "node:assert/strict";
import {
  rewriteClinicalStatus,
  analyzeClinicalLanguage,
  clinicalWritingEngineInfo,
} from "./clinicalWritingEngine.js";

test("opening sentence uses the selected mood and direct observation examples", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "smiling when greeted, laughing during play, and waving to staff.",
  });
  assert.equal(
    result,
    "The client's mood was happy / positive as evidenced by the following direct observations: smiling when greeted, laughing during play, and waving to staff."
  );
});

test("no canned lead-in sentences are added to the remaining clinical status details", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Calm / regulated",
    observedIndicators: "sitting at the table and speaking in a quiet voice",
    engagementAndResponse: "Client independently requested a break and returned to the activity.",
    caregiverOrStaffReport: "Mother reported increased difficulty with transitions at home.",
    relevantSettingEvents: "The usual therapist was absent.",
  });
  assert.match(result, /^The client's mood was calm \/ regulated as evidenced by the following direct observations: sitting at the table/);
  assert.match(result, /Client independently requested a break/);
  assert.match(result, /Mother reported increased difficulty with transitions at home/);
  assert.match(result, /The usual therapist was absent/);
  assert.doesNotMatch(result, /Direct observations included|Engagement and response included|Caregiver\/staff report:|Relevant setting information:/i);
});

test("the mood statement is not generated without direct evidence", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "",
    engagementAndResponse: "Client independently requested a break.",
  });
  assert.equal(result, "Client independently requested a break.");
  const review = analyzeClinicalLanguage({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "",
  });
  assert.match(review.reviewPrompts.join(" "), /Add directly observed examples/);
});

test("the engine preserves clinician wording while normalizing whitespace and common contractions", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Neutral / typical",
    observedIndicators: "looking toward the instructor",
    engagementAndResponse: "Client didn't leave the activity area.",
  });
  assert.match(result, /The client's mood was neutral \/ typical as evidenced by the following direct observations: looking toward the instructor\./);
  assert.match(result, /Client did not leave the activity area\./);
});

test("duplicate fragments are removed without adding clinical details", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Frustrated",
    observedIndicators: "crying and pushing materials away",
    engagementAndResponse: "crying and pushing materials away",
  });
  assert.equal(
    result,
    "The client's mood was frustrated as evidenced by the following direct observations: crying and pushing materials away."
  );
  assert.doesNotMatch(result, /aggression|noncompliance|improved|function/i);
});

test("ABA language scan recognizes explicit antecedent, behavior, consequence, prompt, reinforcement, and data terms", () => {
  const result = analyzeClinicalLanguage({
    bcbaAction: "Reviewed antecedent strategies, redirection, verbal prompting, and DRA.",
    baselineOrRecentData: "Frequency data were reviewed across 10 trials.",
  });
  const categories = result.detected.map((item) => item.category);
  assert.ok(categories.includes("Antecedent / context"));
  assert.ok(categories.includes("Consequence / staff response"));
  assert.ok(categories.includes("Prompting"));
  assert.ok(categories.includes("Reinforcement"));
  assert.ok(categories.includes("Measurement / data"));
});

test("language scan flags subjective labels and unattributed caregiver reports for clinician review", () => {
  const result = analyzeClinicalLanguage({
    caregiverOrStaffReport: "increased difficulty at home",
    bcbaAction: "Client was noncompliant and manipulative.",
  });
  assert.match(result.reviewPrompts.join(" "), /source is not explicit/i);
  assert.match(result.reviewPrompts.join(" "), /noncompliant, manipulative/i);
});

test("language recognition reports only explicitly present concepts and does not infer relationships", () => {
  const result = analyzeClinicalLanguage({
    observedIndicators: "Client hit the table after the instruction.",
  });
  assert.equal(result.detected.some((item) => item.category === "Function language"), false);
  assert.equal(result.detected.some((item) => item.category === "Reinforcement"), false);
});


test("typical-presentation comparison is retained as clinician-authored wording", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "smiling and laughing",
    changeFromTypical: "Client needed fewer verbal prompts than usual to transition.",
  });
  assert.match(result, /Client needed fewer verbal prompts than usual to transition/);
  assert.doesNotMatch(result, /The session information indicated|The beneficiary's presentation varied/);
});

test("language scan identifies observable behavior words and sequence markers without claiming causation", () => {
  const result = analyzeClinicalLanguage({
    observedIndicators: "Client was hitting the table after the instruction.",
  });
  assert.ok(result.detected.some((item) => item.category === "Behavior / response" && item.terms.includes("hitting")));
  assert.ok(result.sequenceMarkers.includes("after"));
  assert.equal(result.detected.some((item) => item.category === "Function language"), false);
});

test("empty input is safe and does not require external AI", () => {
  assert.equal(rewriteClinicalStatus({}), "");
  assert.equal(rewriteClinicalStatus(null), "");
  assert.equal(analyzeClinicalLanguage(null).detected.length, 0);
  assert.equal(clinicalWritingEngineInfo.externalServicesRequired, false);
  assert.equal(clinicalWritingEngineInfo.mode, "local-rules-and-lexical-analysis");
});
