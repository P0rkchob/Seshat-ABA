const REPORTING_VERBS = /\\b(reported|reports|stated|states|shared|shares|indicated|indicates|noted|notes)\\b/i;

function cleanText(value) {
  return String(value ?? "").replace(/\\s+/g, " ").trim();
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

/**
 * A deterministic, local writing helper. It organizes structured clinician
 * inputs and lightly normalizes phrasing; it does not infer clinical meaning.
 */
export function rewriteClinicalStatus(form = {}) {
  const parts = [];
  const presentation = cleanText(form.clinicalPresentation);
  const observations = finishSentence(form.observedIndicators);
  const engagement = finishSentence(form.engagementAndResponse);
  const report = finishSentence(form.caregiverOrStaffReport);
  const settingEvents = finishSentence(form.relevantSettingEvents);
  const comparison = cleanText(form.changeFromTypical);

  if (presentation) {
    parts.push(`The beneficiary's overall presentation was described as ${presentation.toLowerCase()}.`);
  }
  if (observations) {
    parts.push(`Direct observations included ${observations.charAt(0).toLowerCase() + observations.slice(1)}`);
  }
  if (engagement) {
    parts.push(`Regarding engagement and response, ${engagement.charAt(0).toLowerCase() + engagement.slice(1)}`);
  }
  if (report) {
    const reportText = REPORTING_VERBS.test(report)
      ? report
      : `Caregiver/staff reported that ${report.charAt(0).toLowerCase() + report.slice(1)}`;
    parts.push(finishSentence(reportText));
  }
  if (settingEvents) {
    const contextText = /\\b(setting event|schedule change|staffing change|routine change|contextual)\\b/i.test(settingEvents)
      ? settingEvents
      : `Relevant setting information included ${settingEvents.charAt(0).toLowerCase() + settingEvents.slice(1)}`;
    parts.push(finishSentence(contextText));
  }
  if (comparison) {
    parts.push(`The selected comparison with the beneficiary's typical presentation was: ${comparison.toLowerCase()}.`);
  }

  return deduplicate(parts).join(" ");
}

export const clinicalWritingEngineInfo = {
  mode: "local-rules",
  externalServicesRequired: false,
  description: "Uses structured fields, source labels, sentence normalization, and duplicate removal. It does not use a machine-learning model.",
};
