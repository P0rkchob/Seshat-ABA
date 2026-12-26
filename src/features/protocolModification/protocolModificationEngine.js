export const initialProtocolModificationForm = {
  serviceDate: "", startTime: "", endTime: "", durationMinutes: "", setting: "",
  deliveryMode: "", providerName: "", providerCredential: "", beneficiaryFullName: "",
  beneficiaryPresent: "", serviceFormat: "", participants: "", authorizedSupervisorName: "",
  signatureStatus: "Pending", dateSigned: "", clinicalStatus: "", clinicalContext: "",
  protocolReviewed: "", problemEvaluated: "", evidenceReviewed: "", baselineOrRecentData: "",
  bcbaAction: "", specificProtocolChange: "", clinicalRationale: "",
  implementationOrDemonstration: "", techniquesAttempted: "", beneficiaryResponse: "",
  treatmentOutcome: "", responseToSignificantOthers: "", progressTowardGoals: "",
  individualizedNoteConfirmed: "", nextSteps: "", additionalNotes: "",
};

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

export function validate97155(form) {
  const required = [
    ["serviceDate", "Date of service", "Enter the actual date of service."],
    ["startTime", "Start time", "Enter the actual start time."],
    ["endTime", "End time", "Enter the actual end time."],
    ["durationMinutes", "Direct service duration", "Enter the actual direct service duration in minutes."],
    ["setting", "Service location", "Identify where the service occurred."],
    ["deliveryMode", "Delivery mode", "Confirm whether the service was in person."],
    ["providerName", "Rendering provider", "Identify the rendering provider."],
    ["providerCredential", "Provider credential", "Identify the provider credential or role."],
    ["beneficiaryFullName", "Beneficiary full name", "Use the beneficiary's full name in the approved record system."],
    ["participants", "Session participants", "List participants and their roles."],
    ["authorizedSupervisorName", "Authorized ABA supervisor", "Identify the authorized ABA supervisor."],
    ["clinicalStatus", "Current clinical status", "Describe current status using observable signs and symptoms."],
    ["clinicalContext", "Clinical context", "Describe relevant clinical context and setting events."],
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
  const checks = required.map(([id, label, detail]) => ({
    id, label, detail, passed: has(form, id),
  }));
  checks.push({
    id: "beneficiaryPresent", label: "Beneficiary present for service",
    detail: "Confirm beneficiary presence; do not document a beneficiary-absent activity as direct 97155.",
    passed: form.beneficiaryPresent === "Yes",
  }, {
    id: "serviceFormat", label: "Direct one-to-one service",
    detail: "Confirm the service was direct one-to-one with one beneficiary.",
    passed: form.serviceFormat === "Direct one-to-one",
  }, {
    id: "signature", label: "Provider signature and date",
    detail: "Capture the provider's signature and date in the approved record system.",
    passed: form.signatureStatus === "Signed in approved record system" && has(form, "dateSigned"),
  }, {
    id: "individualized", label: "Individualized note confirmed",
    detail: "Confirm the note reflects this beneficiary and this service date.",
    passed: form.individualizedNoteConfirmed === "Yes",
  });

  const flags = [];
  const flag = (id, severity, message) => flags.push({ id, severity, message });
  if (form.beneficiaryPresent === "No") flag("beneficiary-absent", "high", "Beneficiary marked absent. Verify the service definition; 97155 is described as direct one-to-one time with the beneficiary.");
  if (form.serviceFormat === "Group or other") flag("format", "high", "Service format is not direct one-to-one. Verify the applicable code and service definition.");
  if (form.deliveryMode === "Telehealth") flag("telehealth", "high", "Telehealth selected. Verify current TRICARE/ACD restrictions before proceeding.");
  if (Number(form.durationMinutes) > 120) flag("duration", "review", "Duration exceeds 120 minutes. Verify authorization, daily limits, and applicable coding rules.");
  if (Number(form.durationMinutes) > 0 && Number(form.durationMinutes) % 15 !== 0) flag("increment", "review", "Duration is not an exact 15-minute increment. Verify time documentation and coding rules.");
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

export function generate97155Narrative(f) {
  const paragraphs = [];
  const header = [
    has(f, "serviceDate") ? "Date of service: " + clean(f.serviceDate) : "",
    has(f, "startTime") ? "Start: " + clean(f.startTime) : "",
    has(f, "endTime") ? "End: " + clean(f.endTime) : "",
    has(f, "durationMinutes") ? "Duration: " + clean(f.durationMinutes) + " minutes" : "",
    has(f, "setting") ? "Location: " + clean(f.setting) : "",
    has(f, "deliveryMode") ? "Delivery: " + clean(f.deliveryMode) : "",
    has(f, "providerName") ? "Rendering provider: " + clean(f.providerName) + (has(f, "providerCredential") ? ", " + clean(f.providerCredential) : "") : "",
  ].filter(Boolean);
  if (header.length) paragraphs.push(header.join(" | ") + ".");
  if (has(f, "beneficiaryFullName")) paragraphs.push("Beneficiary: " + clean(f.beneficiaryFullName) + (f.beneficiaryPresent === "Yes" ? "; present for the service." : f.beneficiaryPresent === "No" ? "; not present for the service." : "."));
  if (has(f, "serviceFormat")) paragraphs.push("Service format: " + clean(f.serviceFormat) + ".");
  if (has(f, "participants")) paragraphs.push("Session participants: " + sentence(f.participants));
  if (has(f, "authorizedSupervisorName")) paragraphs.push("Authorized ABA supervisor: " + clean(f.authorizedSupervisorName) + ".");
  if (has(f, "signatureStatus")) paragraphs.push("Provider signature status: " + clean(f.signatureStatus) + (has(f, "dateSigned") ? "; date signed: " + clean(f.dateSigned) : "") + ".");
  if (has(f, "clinicalStatus")) paragraphs.push("Current clinical status: " + sentence(f.clinicalStatus));
  if (has(f, "clinicalContext")) paragraphs.push(sentence(f.clinicalContext));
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
