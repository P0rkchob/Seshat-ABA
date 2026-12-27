import { validatePrograms } from "../modules/programs";
import { validateConcepts } from "../modules/concepts";
import { validateBehaviors } from "../modules/behaviors";

export function runValidator(section, text, company) {
  switch (section) {
    case "Programs Run":
      return validatePrograms(text, company);
    case "Clinical Status":
      return validateConcepts(text, company);
    case "Behaviors":
    case "Behaviors For Decrease":
      return validateBehaviors(text, company);
    default:
      return { passed: true, score: 100, findings: [] };
  }
}

// Compatibility adapter for the original Documentation workspace.
// Results are limited to what the current rule-based validators actually return;
// they are not clinical judgments or payer-compliance determinations.
export function validateSection(section, text, company) {
  if (!String(text ?? "").trim()) return [];

  const supportedSections = [
    "Programs Run",
    "Clinical Status",
    "Behaviors",
    "Behaviors For Decrease",
  ];
  if (!supportedSections.includes(section)) return [];

  const result = runValidator(section, text, company);
  const findings = Array.isArray(result?.findings) ? result.findings : [];

  if (findings.length > 0) {
    return findings.map((finding) => {
      const recognized = Boolean(finding.recognized);
      const concept = finding.program?.displayName || finding.input || section;
      return {
        concept,
        score: recognized ? 1 : 0,
        passed: recognized,
        statusLabel: recognized ? "Recognized by program library" : "Not recognized by program library",
        question: finding.message || "Review this entry.",
        checks: [{
          name: "Exact program or alias match",
          passed: recognized,
          feedback: recognized ? "" : "Check the spelling or use a supported program name or alias.",
        }],
        feedback: recognized
          ? "The entry matches a program name or alias in the current local library. Confirm it accurately reflects the service delivered."
          : "The entry was not matched in the current local program library. Verify the term and update the library if appropriate.",
        definition: "Library matching is a terminology aid, not a clinical-quality or TRICARE compliance review.",
      };
    });
  }

  return [{
    concept: section,
    score: 0,
    passed: false,
    statusLabel: "Automated review not yet configured",
    question: "The current validator does not yet contain active review rules for this section.",
    checks: [{
      name: "Section-specific automated rules",
      passed: false,
      feedback: "Manual clinical review is required until this validator is implemented.",
    }],
    feedback: "Do not interpret the absence of automated findings as evidence that the documentation meets clinical or payer standards.",
    definition: "This section's automated validation rules are still under development.",
  }];
}
