import { useMemo, useState } from "react";
import "./ProtocolModification.css";
import {
  calculateUnits,
  generate97155Narrative,
  initialProtocolModificationForm,
  validate97155,
} from "./protocolModificationEngine";

const sections = [
  {
    title: "1. Service details",
    description: "Record the actual service details. Use beneficiary-identifying information only in an approved PHI environment.",
    fields: [
      ["serviceDate", "Date of service", "date", true],
      ["providerName", "Rendering provider", "text", true],
      ["providerCredential", "Credential / role", "select", true, ["BCBA", "BCBA-D", "Assistant Behavior Analyst", "Other authorized provider"]],
      ["beneficiaryFullName", "Beneficiary full name", "text", true],
      ["beneficiaryPresent", "Was the beneficiary present?", "select", true, ["Yes", "No"]],
      ["serviceFormat", "Service format", "select", true, ["Direct one-to-one", "Group or other"]],
      ["setting", "Service location", "select", true, ["Clinic", "Home", "Community", "School", "Other"]],
      ["deliveryMode", "Delivery mode", "select", true, ["In person", "Telehealth"]],
      ["startTime", "Start time", "time", true],
      ["endTime", "End time", "time", true],
      ["durationMinutes", "Direct service duration (minutes)", "number", true],
      ["participants", "All session participants (names and roles)", "textarea", true],
      ["authorizedSupervisorName", "Authorized ABA supervisor", "text", true],
      ["signatureStatus", "Provider signature status", "select", true, ["Pending", "Signed in approved record system"]],
      ["dateSigned", "Date signed", "date", false],
    ],
  },
  {
    title: "2. Clinical context and protocol evaluation",
    description: "Identify the clinical question and treatment component that required evaluation.",
    fields: [
      ["clinicalStatus", "Current clinical status (observable signs and symptoms)", "textarea", true],
      ["clinicalContext", "Clinical context / setting events", "textarea", true],
      ["protocolReviewed", "Protocol or treatment component evaluated", "textarea", true],
      ["problemEvaluated", "Problem, barrier, or clinical question evaluated", "textarea", true],
      ["evidenceReviewed", "Direct observation / evidence reviewed", "textarea", false],
      ["baselineOrRecentData", "Relevant data, dates, or comparison", "textarea", false],
    ],
  },
  {
    title: "3. BCBA clinical action and protocol modification",
    description: "Describe the protocol-focused clinical work. Distinguish modification or demonstration from routine implementation or staff supervision.",
    fields: [
      ["bcbaAction", "BCBA clinical action", "textarea", true],
      ["specificProtocolChange", "Specific protocol addition or change", "textarea", true],
      ["clinicalRationale", "Clinical rationale for the action", "textarea", true],
      ["implementationOrDemonstration", "Implementation / demonstration with beneficiary present", "textarea", false],
      ["techniquesAttempted", "Techniques attempted during the session", "textarea", true],
    ],
  },
  {
    title: "4. Beneficiary response and follow-up",
    description: "Document observable response, treatment outcome, progress, and next clinical steps.",
    fields: [
      ["beneficiaryResponse", "Beneficiary response", "textarea", true],
      ["treatmentOutcome", "Treatment outcome", "textarea", true],
      ["responseToSignificantOthers", "Response to significant others", "textarea", true],
      ["progressTowardGoals", "Progress toward treatment goals", "textarea", true],
      ["individualizedNoteConfirmed", "Confirm note is individualized to this beneficiary and session", "select", true, ["Yes", "No"]],
      ["nextSteps", "Next steps / monitoring plan", "textarea", true],
      ["additionalNotes", "Additional clinical information", "textarea", false],
    ],
  },
];

function Field({ field, value, onChange }) {
  const [key, label, type, required, options] = field;
  const hint = key === "beneficiaryFullName"
    ? "The progress note should identify the beneficiary as required by the current manual. Do not enter PHI into an unapproved system."
    : key === "specificProtocolChange"
      ? "State the exact before/after change. If no change occurred, document what was evaluated and the actual clinical outcome without implying a modification."
      : key === "clinicalStatus"
        ? "Use observable indicators and reported information; distinguish direct observation from caregiver report."
        : "";
  return (
    <label className="seshat-97155-field">
      <span className="seshat-97155-label">{label}{required && <span className="seshat-97155-required"> *</span>}</span>
      {hint && <span className="seshat-97155-hint">{hint}</span>}
      {type === "textarea" ? (
        <textarea rows={3} value={value} onChange={(event) => onChange(key, event.target.value)} />
      ) : type === "select" ? (
        <select value={value} onChange={(event) => onChange(key, event.target.value)}>
          <option value="">Select...</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input type={type} min={type === "number" ? "1" : undefined} value={value} onChange={(event) => onChange(key, event.target.value)} />
      )}
    </label>
  );
}

export default function ProtocolModification() {
  const [form, setForm] = useState(() => ({ ...initialProtocolModificationForm }));
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const review = useMemo(() => validate97155(form), [form]);
  const narrative = useMemo(() => generate97155Narrative(form), [form]);
  const units = calculateUnits(form.durationMinutes);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setCopied(false);
  };

  async function copyNote() {
    if (!narrative) return;
    try {
      await navigator.clipboard.writeText(narrative);
      setCopied(true);
    } catch {
      window.alert("Clipboard access was unavailable. Select and copy the generated note.");
    }
  }

  function clearForm() {
    if (window.confirm("Clear all 97155 entries from this workspace? This cannot be undone.")) {
      setForm({ ...initialProtocolModificationForm });
      setCopied(false);
    }
  }

  return (
    <main className="seshat-97155-page">
      <header className="seshat-97155-header">
        <div>
          <div className="seshat-97155-eyebrow">SESHAT-ABA · DOCUMENTATION WORKSPACE</div>
          <h1>97155 Protocol Modification</h1>
          <p>Enter session-specific clinical information, generate a structured narrative, and review documentation gaps before finalizing.</p>
        </div>
        <span className="seshat-97155-code">CPT 97155</span>
      </header>

      <div className="seshat-97155-notice">
        <strong>Clinical review required.</strong> This workspace supports documentation quality; it does not certify TRICARE compliance, establish medical necessity, determine coverage, calculate a claim, or replace clinician review. Confirm the current TRICARE Operations Manual and contractor requirements before use. Never enter protected health information unless the complete deployment and storage environment have been approved for that purpose.
      </div>

      <div className="seshat-97155-layout">
        <section className="seshat-97155-form">
          {sections.map((section) => (
            <section className="seshat-97155-card" key={section.title}>
              <h2>{section.title}</h2>
              <p className="seshat-97155-section-description">{section.description}</p>
              <div className="seshat-97155-grid">
                {section.fields.map((field) => (
                  <Field key={field[0]} field={field} value={form[field[0]]} onChange={update} />
                ))}
              </div>
              {section.title.startsWith("1.") && units && (
                <p className="seshat-97155-inline-note">
                  Time reference only: {units.completeUnits} complete 15-minute increment(s)
                  {units.remainderMinutes ? ` plus ${units.remainderMinutes} minute(s)` : ""}. This is not a billing calculation.
                </p>
              )}
            </section>
          ))}
          <div className="seshat-97155-actions">
            <button type="button" className="seshat-97155-button secondary" onClick={clearForm}>Clear entries</button>
            <button type="button" className="seshat-97155-button primary" onClick={() => setShowPreview(true)}>Show generated note</button>
          </div>
        </section>

        <aside className="seshat-97155-review">
          <section className="seshat-97155-card">
            <div className="seshat-97155-review-heading">
              <div><h2>Documentation review</h2><p className="seshat-97155-section-description">Completeness signals, not a payer approval score.</p></div>
              <span className="seshat-97155-percent">{review.completenessPercent}%</span>
            </div>
            <div className="seshat-97155-progress"><span style={{ width: `${review.completenessPercent}%` }} /></div>
            <p className="seshat-97155-status">{review.status}</p>
            <ul className="seshat-97155-checklist">
              {review.checks.map((item) => (
                <li key={item.id} className={item.passed ? "passed" : "missing"}>
                  <span aria-hidden="true">{item.passed ? "✓" : "○"}</span>
                  <div><strong>{item.label}</strong>{!item.passed && <small>{item.detail}</small>}</div>
                </li>
              ))}
            </ul>
          </section>

          {review.flags.length > 0 && (
            <section className="seshat-97155-card">
              <h2>Items requiring review</h2>
              <ul className="seshat-97155-flags">
                {review.flags.map((flag) => <li key={flag.id} className={flag.severity}><strong>{flag.severity === "high" ? "Review required" : "Check"}:</strong> {flag.message}</li>)}
              </ul>
            </section>
          )}

          <section className="seshat-97155-card">
            <div className="seshat-97155-review-heading">
              <div><h2>Generated narrative</h2><p className="seshat-97155-section-description">Draft refreshes as you enter information.</p></div>
              <button type="button" className="seshat-97155-text-button" onClick={() => setShowPreview((value) => !value)}>{showPreview ? "Hide" : "Show"}</button>
            </div>
            {showPreview && (
              <>
                <div className="seshat-97155-output" aria-live="polite">{narrative || "Complete the fields to generate a draft note."}</div>
                <button type="button" className="seshat-97155-button primary full" disabled={!narrative} onClick={copyNote}>{copied ? "Copied" : "Copy generated note"}</button>
              </>
            )}
          </section>
        </aside>
      </div>
      <footer className="seshat-97155-footer">Draft only · Verify all facts, dates, time, clinical judgments, and current payer requirements before signing or submitting.</footer>
    </main>
  );
}
