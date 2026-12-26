const REPORTING_VERBS = /\b(reported|reports|stated|states|shared|shares|indicated|indicates|noted|notes|according to|per mother|per father|per caregiver|per staff)\b/i;

const ABA_CONCEPTS = [
  { category: "Antecedent / context", patterns: [/\bantecedent(?:s)?\b/i, /\bsetting event(?:s)?\b/i, /\bpreceding event(?:s)?\b/i, /\bbefore the behavior\b/i] },
  { category: "Behavior / response", patterns: [/\bbehavior(?:s)?\b/i, /\btopograph(?:y|ies)\b/i, /\baggression\b/i, /\belopement\b/i, /\bself[- ]?injur(?:y|ious)\b/i, /\bvocal stereotypy\b/i, /\bmouthing\b/i, /\bproperty destruction\b/i, /\bhitt?ing\b/i, /\bkicking\b/i, /\bbiting\b/i, /\bscreaming\b/i, /\bthrowing\b/i, /\bgrabbing\b/i, /\bspitting\b/i, /\bcrying\b/i] },
  { category: "Consequence / staff response", patterns: [/\bconsequence(?:s)\b/i, /\bredirection\b/i, /\bresponse cost\b/i, /\bblocking\b/i, /\bplanned ignoring\b/i, /\bextinction\b/i, /\bfollow[- ]through\b/i] },
  { category: "Prompting", patterns: [/\bprompt(?:s|ed|ing)?\b/i, /\bgestural prompt\b/i, /\bverbal prompt\b/i, /\bmodel prompt\b/i, /\bphysical prompt\b/i, /\bleast[- ]to[- ]most\b/i, /\bmost[- ]to[- ]least\b/i, /\bprompt fading\b/i] },
  { category: "Reinforcement", patterns: [/\breinforc(?:e|er|ement|ing)\b/i, /\btoken economy\b/i, /\bdifferential reinforcement\b/i, /\bDRA\b/i, /\bDRI\b/i, /\bDRO\b/i, /\bFR[1-9]\b/i, /\bVR[1-9]\b/i, /\bpraise\b/i] },
  { category: "Communication / learning", patterns: [/\bmand(?:s|ing)?\b/i, /\btact(?:s|ing)?\b/i, /\bechoic(?:s)?\b/i, /\bintraverbal(?:s)?\b/i, /\bFCT\b/i, /\bPECS\b/i, /\bAAC\b/i, /\bDTT\b/i, /\bNET\b/i, /\btask analysis\b/i] },
  { category: "Measurement / data", patterns: [/\bfrequency\b/i, /\brate\b/i, /\bduration\b/i, /\blatency\b/i, /\binterval recording\b/i, /\bpercentage of opportunities\b/i, /\btrial(?:s)?\b/i, /\bbaseline\b/i, /\bdata(?:set| points)?\b/i] },
  { category: "Protocol / treatment", patterns: [/\bprotocol\b/i, /\bmodif(?:y|ied|ication|ications)\b/i, /\btreatment plan\b/i, /\bmastery criteri(?:on|a)\b/i, /\bgeneralization\b/i, /\bmaintenance\b/i] },
  { category: "Function language", patterns: [/\battention[- ]maintained\b/i, /\bescape[- ]maintained\b/i, /\btangible[- ]maintained\b/i, /\bautomatically maintained\b/i, /\bbehavioral function\b/i, /\bfunctional analysis\b/i] },
];

const SUBJECTIVE_LABELS = [
  { term: "noncompliant", pattern: /\bnon[- ]?compliant\b/i },
  { term: "manipulative", pattern: /\bmanipulative\b/i },
  { term: "attention-seeking", pattern: /\battention[- ]seeking\b/i },
  { term: "defiant", pattern: /\bdefiant\b/i },
  { term: "lazy", pattern: /\blazy\b/i },
  { term: "aggressive", pattern: /\baggressive\b/i },
  { term: "tantrum", pattern: /\btantrum(?:s)?\b/i },
];

function cleanText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/\bcan\x27t\b/gi, "cannot")
    .replace(/\bwon\x27t\b/gi, "will not")
    .replace(/\bdidn\x27t\b/gi, "did not")
    .replace(/\bdoesn\x27t\b/gi, "does not")
    .replace(/\bdon\x27t\b/gi, "do not")
    .replace(/\bisn\x27t\b/gi, "is not")
    .replace(/\bwasn\x27t\b/gi, "was not")
    .replace(/\bweren\x27t\b/gi, "were not")
    .replace(/\bcouldn\x27t\b/gi, "could not")
    .replace(/\bwouldn\x27t\b/gi, "would not")
    .trim();
}

function normalizeFragment(value) {
  const text = cleanText(value);
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : text + ".";
}

function removeFinalPunctuation(value) {
  return cleanText(value).replace(/[.!?]+$/, "").trim();
}

function deduplicate(fragments) {
  const seen = new Set();
  return fragments.filter((fragment) => {
    const key = fragment.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function collectFormText(form) {
  return [
    ["observedIndicators", form.observedIndicators],
    ["engagementAndResponse", form.engagementAndResponse],
    ["caregiverOrStaffReport", form.caregiverOrStaffReport],
    ["relevantSettingEvents", form.relevantSettingEvents],
    ["changeFromTypical", form.changeFromTypical],
    ["protocolReviewed", form.protocolReviewed],
    ["problemEvaluated", form.problemEvaluated],
    ["evidenceReviewed", form.evidenceReviewed],
    ["baselineOrRecentData", form.baselineOrRecentData],
    ["bcbaAction", form.bcbaAction],
    ["specificProtocolChange", form.specificProtocolChange],
    ["clinicalRationale", form.clinicalRationale],
    ["implementationOrDemonstration", form.implementationOrDemonstration],
    ["techniquesAttempted", form.techniquesAttempted],
    ["beneficiaryResponse", form.beneficiaryResponse],
    ["treatmentOutcome", form.treatmentOutcome],
    ["responseToSignificantOthers", form.responseToSignificantOthers],
    ["progressTowardGoals", form.progressTowardGoals],
    ["nextSteps", form.nextSteps],
    ["additionalNotes", form.additionalNotes],
  ].filter(([, value]) => cleanText(value));
}

/**
 * Builds the Clinical Status paragraph from clinician-entered facts.
 * Only the opening mood/evidence sentence is templated; remaining text is
 * retained as entered, with whitespace, contractions, and punctuation normalized.
 */
export function rewriteClinicalStatus(form = {}) {
  const source = form && typeof form === "object" ? form : {};
  const fragments = [];
  const presentation = cleanText(source.clinicalPresentation);
  const observations = removeFinalPunctuation(source.observedIndicators);

  if (presentation && observations) {
    fragments.push(`The client's mood was ${presentation.toLowerCase()} as evidenced by the following direct observations: ${observations}.`);
  }

  const observationText = presentation && observations ? "" : source.observedIndicators;
  const remaining = [
    observationText,
    source.engagementAndResponse,
    source.caregiverOrStaffReport,
    source.relevantSettingEvents,
    source.changeFromTypical,
  ].map(normalizeFragment).filter((fragment) => {
    const fragmentText = removeFinalPunctuation(fragment).toLowerCase();
    return !(presentation && observations && fragmentText === observations.toLowerCase());
  });

  fragments.push(...remaining);
  return deduplicate(fragments).join(" ");
}

/**
 * Recognizes explicitly written ABA terms and potential documentation review
 * prompts. This is lexical recognition only; it does not infer function,
 * behavioral relationships, or clinical conclusions.
 */
export function analyzeClinicalLanguage(form = {}) {
  const source = form && typeof form === "object" ? form : {};
  const entries = collectFormText(source);
  const combined = entries.map(([, value]) => cleanText(value)).join(" ");
  const detected = ABA_CONCEPTS.map(({ category, patterns }) => {
    const terms = patterns
      .filter((pattern) => pattern.test(combined))
      .map((pattern) => combined.match(pattern)?.[0])
      .filter(Boolean);
    return { category, terms: [...new Set(terms.map((term) => term.toLowerCase()))] };
  }).filter((item) => item.terms.length);

  const sequencePatterns = [/\bbefore\b/i, /\bafter\b/i, /\bwhen\b/i, /\bfollowing\b/i, /\bin response to\b/i, /\bprior to\b/i, /\bimmediately after\b/i];
  const sequenceMarkers = [...new Set(sequencePatterns.filter((pattern) => pattern.test(combined)).map((pattern) => combined.match(pattern)?.[0].toLowerCase()).filter(Boolean))];

  const reviewPrompts = [];
  if (cleanText(source.clinicalPresentation) && !cleanText(source.observedIndicators)) {
    reviewPrompts.push("Add directly observed examples before using the selected mood in the opening evidence statement.");
  }
  const report = cleanText(source.caregiverOrStaffReport);
  const setting = cleanText(source.relevantSettingEvents);
  if (report && !REPORTING_VERBS.test(report)) {
    reviewPrompts.push("Caregiver/staff information is entered, but the source is not explicit. Identify who provided the report if known.");
  }
  if (setting && !REPORTING_VERBS.test(setting)) {
    reviewPrompts.push("Confirm whether the setting-event information was directly observed or reported by someone else.");
  }

  const subjectiveTerms = SUBJECTIVE_LABELS
    .filter(({ pattern }) => pattern.test(combined))
    .map(({ term }) => term);
  if (subjectiveTerms.length) {
    reviewPrompts.push(`Review these potentially subjective labels and add observable definitions or examples where appropriate: ${subjectiveTerms.join(", ")}.`);
  }

  return { detected, reviewPrompts, sequenceMarkers, hasDetectedTerms: detected.length > 0 };
}

export const clinicalWritingEngineInfo = {
  mode: "local-rules-and-lexical-analysis",
  externalServicesRequired: false,
  description: "Uses structured inputs, minimal text normalization, ABA term recognition, and documentation review prompts. It does not use a machine-learning model or infer clinical relationships.",
};
