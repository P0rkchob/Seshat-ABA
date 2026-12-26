export const initialProtocolModificationForm = {
  // Retained for a future optional service-details overlay. These fields are not
  // requested or included in the current 97155 workspace/narrative.
  serviceDate: "", startTime: "", endTime: "", durationMinutes: "", setting: "",
  deliveryMode: "", providerName: "", providerCredential: "", beneficiaryFullName: "",
  beneficiaryPresent: "", serviceFormat: "", participants: "", authorizedSupervisorName: "",
  signatureStatus: "Pending", dateSigned: "",
  // Current quick-answer clinical status inputs.
  clinicalPresentation: "", observedIndicators: "", engagementAndResponse: "",
  caregiverOrStaffReport: "", relevantSettingEvents: "", changeFromTypical: "",
  protocolReviewed: "", problemEvaluated: "", evidenceReviewed: "", baselineOrRecentData: "",
  bcbaAction: "", specificProtocolChange: "", clinicalRationale: "",
  implementationOrDemonstration: "", techniquesAttempted: "", beneficiaryResponse: "",
  treatmentOutcome: "", responseToSignificantOthers: "", progressTowardGoals: "",
  individualizedNoteConfirmed: "", nextSteps: "", additionalNotes: "",
};

// Background guidance retained for a future expandable service-details overlay.
export const serviceDetailsOverlayGuidelines = [
  { key: "serviceDate", label: "Date of service", guidance: "Record the actual date of service." },
  { key: "providerName", label: "Rendering provider", guidance: "Identify the rendering provider and credential." },
  { key: "beneficiaryFullName", label: "Beneficiary", guidance: "Identify the beneficiary in the approved clinical record." },
  { key: "beneficiaryPresent", label: "Beneficiary presence", guidance: "Confirm presence and ensure the documented service matches the applicable service definition." },
  { key: "serviceFormat", label: "Service format", guidance: "Distinguish direct one-to-one service from group or other activity." },
  { key: "setting", label: "Service location", guidance: "Record the actual service location." },
  { key: "deliveryMode", label: "Delivery mode", guidance: "Record in-person or telehealth delivery and verify applicable payer rules." },
  { key: "startTime", label: "Start time", guidance: "Record actual service start time." },
  { key: "endTime", label: "End time", guidance: "Record actual service end time." },
  { key: "durationMinutes", label: "Direct service duration", guidance: "Record actual direct service minutes; do not infer billing units." },
  { key: "participants", label: "Participants", guidance: "Identify participants and roles when required." },
  { key: "authorizedSupervisorName", label: "Authorized supervisor", guidance: "Identify the authorized supervisor when applicable." },
  { key: "signatureStatus", label: "Signature", guidance: "Complete provider signature and date in the approved record system." },
];

const clean = (value) => String(value ?? "").trim();
const has = (form, key) => clean(form[key]).length > 0;
const sentence = (value) => {
  const text = clean(value);
  return text ? (/[.!?]$/.test(text) ? text : text + ".") : "";
};

export function calculateUnits(value) {
  const minutes = Number(value);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  return { completeUnits: Math.floor(minutes / 15), remainderMinutes: minutes % 15 };
}

export function clinicalStatusNarrative(f) {
  const parts = [];
  const presentation = clean(f.clinicalPresentation);
  const observed = clean(f.observedIndicators);
  const engagement = clean(f.engagementAndResponse);
  const report = clean(f.caregiverOrStaffReport);
  const settingEvents = clean(f.relevantSettingEvents);
  const change = clean(f.changeFromTypical);

  if (presentation && observed) {
    parts.push(`During the session, the beneficiary presented as ${presentation.toLowerCase()}, as evidenced by ${observed}.`);
  } else if (presentation) {
    parts.push(`The beneficiary's overall presentation was described as ${presentation.toLowerCase()}.`);
  } else if (observed) {
    parts.push(`Direct observation included ${sentence(observed)}`);
  }
  if (engagement) parts.push(`Regarding participation, ${sentence(engagement)}`);
  if (report) parts.push(`Caregiver/staff report: ${sentence(report)}`);
  if (settingEvents) parts.push(`Relevant contextual information included ${sentence(settingEvents)}`);
  if (change) {
    const changePhrases = {
      "No notable change": "No notable change from the beneficiary's typical presentation was reported or observed.",
      "Improved": "The session information indicated an improvement relative to the beneficiary's typical presentation.",
      "Increased concerns": "The session information indicated increased concerns relative to the beneficiary's typical presentation.",
      "Variable": "The beneficiary's presentation varied during the session.",
      "Unable to determine": "A comparison with the beneficiary's typical presentation could not be determined from the information available.",
    };
    parts.push(changePhrases[change] || `Change from typical presentation: ${sentence(change)}`);
  }
  return parts.join(" ");
}

export function validate97155(form) {
  const required = [
    ["clinicalPresentation", "Overall presentation", "Select the beneficiary's general presentation or demeanor."],
    ["observedIndicators", "Observable indicators", "Describe what was directly seen or heard to support the presentation."],
    ["protocolReviewed", "Protocol evaluated", "Name the specific protocol or treatment component evaluated."],
    ["problemEvaluated", "Clinical question", "Describe the barrier or clinical question evaluated."],
    ["bcbaAction", "BCBA clinical action", "Describe the clinician's protocol-focused action."],
    ["specificProtocolChange", "Protocol addition or change", "Describe the exact protocol change, or clarify what was evaluated if no change was made."],
    ["clinicalRationale", "Clinical rationale", "Connect the action to the clinical evidence and treatment need."],
    ["techniquesAttempted", "Techniques attempted", "Describe techniques attempted during the service."],
    ["beneficiaryResponse", "Beneficiary response", "Describe the beneficiary's observable response."],
    ["treatmentOutcome", "Treatment outcome", "Describe the outcome without overstating conclusions."],
    ["responseToSignificantOthers", "Response to significant others", "Describe the response to significant others when applicable."],
    ["progressTowardGoals", "Progress toward goals", "Describe progress toward treatment goals."],
    ["nextSteps", "Follow-up plan", "Describe monitoring and follow-up."],
  ];
  const checks = required.map(([id, label, detail]) => ({ id, label, detail, passed: has(form, id) }));
  checks.push(
    { id: "clinical-evidence", label: "Clinical status supported by observations", detail: "Add observable signs or examples to support the selected presentation.", passed: has(form, "observedIndicators") },
    { id: "clinical-source", label: "Reported information distinguished", detail: "When caregiver/staff information is relevant, identify it as a report rather than direct observation.", passed: true },
    { id: "individualized", label: "Individualized note confirmed", detail: "Confirm the note reflects this beneficiary and this service date.", passed: form.individualizedNoteConfirmed === "Yes" },
  );

  const flags = [];
  const flag = (id, severity, message) => flags.push({ id, severity, message });
  const activity = [form.bcbaAction, form.specificProtocolChange, form.protocolReviewed].join(" ");
  if (/supervision|staff feedback|team meeting|performance feedback/i.test(activity) &&
      !/modif|adjust|revis|develop|probe|evaluat|test|assess|demonstrat|change|add/i.test(activity)) {
    flag("supervision", "high", "The narrative may describe staff supervision or a team meeting rather than protocol-focused 97155 activity.");
  }
  if (!has(form, "bcbaAction") && !has(form, "specificProtocolChange")) {
    flag("service-focus", "high", "No protocol-focused clinical action has been described.");
  }
  const completed = checks.filter((item) => item.passed).length;
  return {
    checks, flags, completed, total: checks.length,
    completenessPercent: Math.round((completed / checks.length) * 100),
    status: flags.some((item) => item.severity === "high") ? "Needs clinical review" :
      completed === checks.length ? "All checklist items addressed" : "Documentation items missing",
  };
}

export function generate97155Narrative(f, options = {}) {
  const paragraphs = [];
  const clinicalStatus = clean(options.clinicalStatusOverride) || clinicalStatusNarrative(f);
  if (clinicalStatus) paragraphs.push(clinicalStatus);
  if (has(f, "protocolReviewed")) paragraphs.push("The protocol component evaluated was " + sentence(f.protocolReviewed));
  if (has(f, "problemEvaluated")) paragraphs.push("The clinical question or barrier addressed was " + sentence(f.problemEvaluated));
  const evidence = [f.evidenceReviewed, f.baselineOrRecentData].filter((value) => clean(value));
  if (evidence.length) paragraphs.push("Clinical evidence reviewed: " + evidence.map(sentence).join(" "));
  if (has(f, "bcbaAction")) paragraphs.push("Clinical activity: " + sentence(f.bcbaAction));
  if (has(f, "specificProtocolChange")) paragraphs.push("Protocol addition or change: " + sentence(f.specificProtocolChange));
  if (has(f, "clinicalRationale")) paragraphs.push("Clinical rationale: " + sentence(f.clinicalRationale));
  if (has(f, "implementationOrDemonstration")) paragraphs.push("Implementation or demonstration: " + sentence(f.implementationOrDemonstration));
  if (has(f, "techniquesAttempted")) paragraphs.push("Techniques attempted: " + sentence(f.techniquesAttempted));
  if (has(f, "beneficiaryResponse")) paragraphs.push("Beneficiary response: " + sentence(f.beneficiaryResponse));
  if (has(f, "treatmentOutcome")) paragraphs.push("Treatment outcome: " + sentence(f.treatmentOutcome));
  if (has(f, "responseToSignificantOthers")) paragraphs.push("Response to significant others: " + sentence(f.responseToSignificantOthers));
  if (has(f, "progressTowardGoals")) paragraphs.push("Progress toward treatment goals: " + sentence(f.progressTowardGoals));
  if (has(f, "individualizedNoteConfirmed")) paragraphs.push("Individualized note confirmation: " + clean(f.individualizedNoteConfirmed) + ".");
  if (has(f, "nextSteps")) paragraphs.push("Plan: " + sentence(f.nextSteps));
  if (has(f, "additionalNotes")) paragraphs.push("Additional clinical information: " + sentence(f.additionalNotes));
  return paragraphs.join("\n\n");
}
