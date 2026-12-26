const REPORTING_VERBS = /\b(reported|reports|stated|states|shared|shares|indicated|indicates|noted|notes)\b/i;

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

function capitalize(value) {
  const text = cleanText(value);
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

function finishSentence(value) {
  const text = capitalize(value);
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : text + ".";
}

function deduplicate(sentences) {
  const seen = new Set();
  return sentences.filter((sentence) => {
    const key = sentence.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Deterministic local helper; it organizes clinician inputs without inferring meaning. */
export function rewriteClinicalStatus(form = {}) {
  const source = form && typeof form === "object" ? form : {};
  const parts = [];
  const presentation = cleanText(source.clinicalPresentation);
  const observations = finishSentence(source.observedIndicators);
  const engagement = finishSentence(source.engagementAndResponse);
  const report = finishSentence(source.caregiverOrStaffReport);
  const settingEvents = finishSentence(source.relevantSettingEvents);
  const comparison = cleanText(source.changeFromTypical);

  if (presentation) parts.push(`The beneficiary\x27s overall presentation was described as ${presentation.toLowerCase()}.`);
  if (observations) parts.push(`Direct observations included: ${observations}`);
  if (engagement) parts.push(`Engagement and response included: ${engagement}`);
  if (report) {
    const reportText = REPORTING_VERBS.test(report) ? report : `Caregiver/staff report: ${report}`;
    parts.push(finishSentence(reportText));
  }
  if (settingEvents) parts.push(finishSentence(`Relevant setting information: ${settingEvents}`));
  if (comparison) parts.push(`The selected comparison with the beneficiary\x27s typical presentation was "${comparison.toLowerCase()}".`);

  return deduplicate(parts).join(" ");
}

export const clinicalWritingEngineInfo = {
  mode: "local-rules",
  externalServicesRequired: false,
  description: "Uses structured fields, source labels, sentence normalization, and duplicate removal. It does not use a machine-learning model.",
}