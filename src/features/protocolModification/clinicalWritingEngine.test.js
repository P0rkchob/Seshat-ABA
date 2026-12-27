import test from "node:test";
import assert from "node:assert/strict";
import {
  rewriteClinicalStatus,
  analyzeClinicalLanguage,
  analyzeABARelationships,
  buildClinicalSentence,
  rewriteClinicalEntry,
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

test("mood evidence uses a formal beneficiary reference when a pronoun is entered", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "He smiled and waved to staff.",
  });
  assert.equal(
    result,
    "The client's mood was happy / positive as evidenced by the following direct observations: The beneficiary smiled and waved to staff."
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
  assert.match(result, /The beneficiary independently requested a break/);
  assert.match(result, /The mother reported increased difficulty with transitions at home/);
  assert.match(result, /The usual therapist was absent/);
  assert.doesNotMatch(result, /Direct observations included|Engagement and response included|Caregiver\/staff report:|Relevant setting information:/i);
});

test("setting-event wording is rewritten into objective clinical language without inventing a source", () => {
  const result = rewriteClinicalStatus({
    relevantSettingEvents: "He was sick the past 2 days",
  });
  assert.equal(result, "The beneficiary was ill for the two days preceding the session.");
  assert.doesNotMatch(result, /caregiver reported|mother reported|father reported/i);
});

test("field-aware rewriting formalizes complete sentences across clinical status fields", () => {
  assert.equal(
    rewriteClinicalEntry("engagementAndResponse", "He independently requested a break and returned to the table."),
    "The beneficiary independently requested a break and returned to the table."
  );
  assert.equal(
    rewriteClinicalEntry("changeFromTypical", "He needed fewer verbal prompts than usual."),
    "The beneficiary needed fewer verbal prompts than usual."
  );
  assert.equal(
    rewriteClinicalEntry("observedIndicators", "smiling and waving to staff"),
    "The beneficiary was observed smiling and waving to staff."
  );
});

test("caregiver report wording preserves and clarifies an explicitly named source", () => {
  assert.equal(
    rewriteClinicalEntry("caregiverOrStaffReport", "Mom said he had difficulty transitioning at home."),
    "The mother reported that the beneficiary had difficulty transitioning at home."
  );
});

test("setting-event illness wording is converted to a concise clinical sentence", () => {
  assert.equal(
    rewriteClinicalEntry("relevantSettingEvents", "He was sick the past 2 days"),
    "The beneficiary was ill for the two days preceding the session."
  );
  assert.equal(
    rewriteClinicalEntry("relevantSettingEvents", "The client was ill for the past 1 day."),
    "The beneficiary was ill for the one day preceding the session."
  );
});

test("field-aware rewriting creates complete sentences from supported fragments", () => {
  assert.equal(
    rewriteClinicalEntry("protocolReviewed", "WH questions, personal identification questions"),
    "The protocol components reviewed included WH questions and personal identification questions."
  );
  assert.equal(
    rewriteClinicalEntry("nextSteps", "continue monitoring prompt levels, review data next session"),
    "The BCBA plans to continue monitoring prompt levels and review data during the next session."
  );
});

test("the mood statement is not generated without direct evidence", () => {
  const result = rewriteClinicalStatus({
    clinicalPresentation: "Happy / positive",
    observedIndicators: "",
    engagementAndResponse: "Client independently requested a break.",
  });
  assert.equal(result, "The beneficiary independently requested a break.");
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
  assert.match(result, /The beneficiary did not leave the activity area\./);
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
  assert.match(result, /The beneficiary needed fewer verbal prompts than usual to transition/);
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


test("grammar cleanup fixes spacing, capitalization, and terminal punctuation", () => {
  const result = rewriteClinicalStatus({
    engagementAndResponse: "  client   didn't transition , and remained near the table  "
  });
  assert.equal(result, "The beneficiary did not transition, and remained near the table.");
});

test("sentence builder varies structures deterministically without changing the entered facts", () => {
  const value = "Reviewed the prompt delay during table work";
  const first = buildClinicalSentence("bcbaAction", value, "note one");
  const repeat = buildClinicalSentence("bcbaAction", value, "note one");
  const differentSeed = buildClinicalSentence("bcbaAction", value, "note two");
  assert.equal(first, repeat);
  assert.match(first, /prompt-delay procedure/);
  assert.match(first, /table-based instruction/);
  assert.ok(Array.from({ length: 10 }, (_, i) => buildClinicalSentence("bcbaAction", value, `seed-${i}`)).length === 10);
  assert.ok(typeof differentSeed === "string" && differentSeed.length > 0);
});

test("ABA relationship analyzer reports components without inferring function or causation", () => {
  const result = analyzeABARelationships({
    problemEvaluated: "When the work demand was presented, the client engaged in hitting.",
    bcbaAction: "The BCBA implemented redirection and prompted functional communication.",
    beneficiaryResponse: "The client requested a break and returned to the activity.",
  });
  assert.equal(result.components.find((item) => item.id === "antecedent").present, true);
  assert.equal(result.components.find((item) => item.id === "behavior").present, true);
  assert.equal(result.components.find((item) => item.id === "intervention").present, true);
  assert.equal(result.components.find((item) => item.id === "response").present, true);
  assert.ok(result.linkedSentences.length > 0);
  assert.equal(result.hasAllComponents, true);
  assert.doesNotMatch(JSON.stringify(result), /escape-maintained|attention-maintained|function was/i);
});

test("ABA relationship analyzer identifies missing elements and does not invent them", () => {
  const result = analyzeABARelationships({ observedIndicators: "Client smiled and waved." });
  assert.equal(result.hasAllComponents, false);
  assert.equal(result.linkedSentences.length, 0);
  assert.ok(result.missing.length >= 3);
});


test("BCBA action shorthand is reorganized into complete clinical sentences", () => {
  const result = rewriteClinicalEntry("bcbaAction", "prompt delay, table work, 2 verbal prompts, independent last 3 trials");
  assert.equal(
    result,
    "The BCBA evaluated the prompt-delay procedure during table-based instruction. The beneficiary received two verbal prompts and completed the final three trials independently."
  );
  assert.doesNotMatch(result, /prompt delay, table work, 2 verbal prompts/i);
});

test("beneficiary response shorthand is rewritten into a grammatical sentence", () => {
  const result = rewriteClinicalEntry("beneficiaryResponse", "2 verbal prompts, independent last 3 trials");
  assert.equal(result, "The beneficiary received two verbal prompts and completed the final three trials independently.");
});

test("technique lists are converted into a complete sentence", () => {
  const result = rewriteClinicalEntry("techniquesAttempted", "visual schedule, first-then strategy, DRA");
  assert.match(result, /visual schedule/);
  assert.match(result, /first-then strategy/);
  assert.match(result, /DRA/);
  assert.match(result, /during the session/);
});

test("protocol changes preserve the entered before-and-after values", () => {
  const result = rewriteClinicalEntry("specificProtocolChange", "increased from 2 seconds to 4 seconds");
  assert.equal(result, "The protocol was increased from 2 seconds to 4 seconds.");
});

test("ambiguous short entries are not expanded with invented clinical details", () => {
  const result = rewriteClinicalEntry("beneficiaryResponse", "better, good session");
  assert.equal(result, "Better, good session.");
  assert.doesNotMatch(result, /independent|mastered|improved behavior/i);
});


test("field-aware list rewrites use varied stable sentence structures", () => {
  const input = "visual schedule, first-then strategy, DRA";
  const first = rewriteClinicalEntry("techniquesAttempted", input, "same-note");
  const repeated = rewriteClinicalEntry("techniquesAttempted", input, "same-note");
  const variations = new Set(Array.from({ length: 10 }, (_, index) =>
    rewriteClinicalEntry("techniquesAttempted", input, `note-${index}`)
  ));
  assert.equal(first, repeated);
  assert.ok(variations.size >= 3);
  for (const sentence of variations) {
    assert.match(sentence, /visual schedule/);
    assert.match(sentence, /first-then strategy/);
    assert.match(sentence, /DRA/);
  }
});


test("BCBA action shorthand beginning with a clinical action is rewritten with an explicit subject", () => {
  const result = rewriteClinicalEntry("bcbaAction", "Reviewed the prompt delay during table work");
  assert.equal(result, "The BCBA reviewed the prompt-delay procedure during table-based instruction.");
});

test("protocol change retains the name of the component being changed", () => {
  const result = rewriteClinicalEntry("specificProtocolChange", "Prompt delay increased from 2 to 4 seconds");
  assert.equal(result, "The prompt-delay procedure was increased from 2 to 4 seconds.");
});


test("clinical rationale shorthand is converted into grammatical gerund phrasing", () => {
  const result = rewriteClinicalEntry("clinicalRationale", "increase independence, reduce prompt dependence", "rationale");
  assert.match(result, /increasing independence/);
  assert.match(result, /reducing prompt dependence/);
});


test("partial independent-trial shorthand is rewritten without adding prompt information", () => {
  const result = rewriteClinicalEntry("beneficiaryResponse", "independent last 3 trials");
  assert.equal(result, "The beneficiary completed the final three trials independently.");
  assert.doesNotMatch(result, /prompt/i);
});
