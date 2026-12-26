import { useMemo, useState } from "react";
import "./ProtocolModification.css";
import {
  generate97155Narrative,
  initialProtocolModificationForm,
  validate97155,
} from "./protocolModificationEngine";

const sections = [
  {
    title: "2. BCBA clinical action and protocol modification",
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
    title: "3. Beneficiary response and follow-up",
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
  const hint = key === "specificProtocolChange"
    ? "State the exact before/after change. If no change occurred, document what was evaluated and the actual clinical outcome without implying a modification."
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

const presentationOptions = [
  "Calm / regulated", "Happy / positive", "Neutral / typical",
  "Anxious", "Frustrated", "Sad / withdrawn", "Elevated activity",
  "Variable throughout the session", "Other",
];

function ClinicalStatusSection({ form, onChange, onRewrite, isRewriting, rewriteError, hasAiRewrite }) {
  return (
    <section className="seshat-97155-card">
      <h2>1. Clinical Status</h2>
      <p className="seshat-97155-section-description">
        Answer the brief questions below. Seshat combines the answers into a clinical summary;
        include only information that was observed or reported.
      </p>
      <div className="seshat-97155-grid">
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">How did the beneficiary generally present? <span className="seshat-97155-required">*</span></span>
          <select value={form.clinicalPresentation} onChange={(event) => onChange("clinicalPresentation", event.target.value)}>
            <option value="">Select presentation...</option>
            {presentationOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">What did you directly observe? <span className="seshat-97155-required">*</span></span>
          <span className="seshat-97155-hint">Brief, observable examples: smiling, crying, greeting, vocalizations, motor activity, or transitions.</span>
          <textarea rows={3} value={form.observedIndicators} placeholder="e.g., smiled when greeted, waved to staff, and independently approached the activity area." onChange={(event) => onChange("observedIndicators", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">How did the beneficiary engage or respond?</span>
          <span className="seshat-97155-hint">Participation, cooperation, communication, transitions, or response to people and activities.</span>
          <textarea rows={3} value={form.engagementAndResponse} placeholder="e.g., followed familiar instructions and required verbal prompts to transition." onChange={(event) => onChange("engagementAndResponse", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">What did the caregiver or staff report?</span>
          <span className="seshat-97155-hint">Keep reported information separate from what you personally observed.</span>
          <textarea rows={3} value={form.caregiverOrStaffReport} placeholder="Optional. Identify who provided the information." onChange={(event) => onChange("caregiverOrStaffReport", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">Were there relevant setting events or changes?</span>
          <span className="seshat-97155-hint">Examples: schedule changes, illness reported, medication changes reported, staffing changes, or unusual events.</span>
          <textarea rows={3} value={form.relevantSettingEvents} placeholder="Optional. Include the source when information was reported." onChange={(event) => onChange("relevantSettingEvents", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">Compared with the beneficiary's typical presentation</span>
          <select value={form.changeFromTypical} onChange={(event) => onChange("changeFromTypical", event.target.value)}>
            <option value="">Not specified</option>
            {["No notable change", "Improved", "Increased concerns", "Variable", "Unable to determine"].map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <div className="seshat-97155-ai-actions">
        <button type="button" className="seshat-97155-button primary" onClick={onRewrite} disabled={isRewriting}>
          {isRewriting ? "Rewriting..." : hasAiRewrite ? "Rewrite clinical status again" : "Rewrite with AI"}
        </button>
        <span className="seshat-97155-hint">Turns short notes into a natural clinical paragraph. Review and edit the result before using it.</span>
      </div>
      {rewriteError && <p className="seshat-97155-ai-error" role="alert">{rewriteError}</p>}
      {hasAiRewrite && <p className="seshat-97155-ai-success">AI rewrite applied to the generated narrative. Any change to the clinical status answers clears this rewrite.</p>}
    </section>
  );
}


export default function ProtocolModification() {
  const [form, setForm] = useState(() => ({ ...initialProtocolModificationForm }));
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [aiClinicalStatus, setAiClinicalStatus] = useState("");
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewriteError, setRewriteError] = useState("");
  const review = useMemo(() => validate97155(form), [form]);
  const narrative = useMemo(() => generate97155Narrative(form, { clinicalStatusOverride: aiClinicalStatus }), [form, aiClinicalStatus]);


  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setCopied(false);
    if (["clinicalPresentation", "observedIndicators", "engagementAndResponse", "caregiverOrStaffReport", "relevantSettingEvents", "changeFromTypical"].includes(key)) {
      setAiClinicalStatus("");
      setRewriteError("");
    }
  };

  async function rewriteClinicalStatus() {
    setIsRewriting(true);
    setRewriteError("");
    try {
      const response = await fetch("/api/rewrite-clinical-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicalPresentation: form.clinicalPresentation,
          observedIndicators: form.observedIndicators,
          engagementAndResponse: form.engagementAndResponse,
          caregiverOrStaffReport: form.caregiverOrStaffReport,
          relevantSettingEvents: form.relevantSettingEvents,
          changeFromTypical: form.changeFromTypical,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The rewrite could not be completed.");
      if (!result.rewrittenText || typeof result.rewrittenText !== "string") {
        throw new Error("The AI service returned an invalid rewrite.");
      }
      setAiClinicalStatus(result.rewrittenText.trim());
      setCopied(false);
      setShowPreview(true);
    } catch (error) {
      setRewriteError(error.message || "The rewrite could not be completed. Please try again.");
    } finally {
      setIsRewriting(false);
    }
  }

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
      setAiClinicalStatus("");
      setRewriteError("");
      setCopied(false);
    }
  }

  return (
    <div className="seshat-97155-page">
      <header className="seshat-97155-header">
        <div>
          <div className="seshat-97155-eyebrow">SESHAT-ABA · DOCUMENTATION WORKSPACE</div>
          <h1>97155 Protocol Modification</h1>
          <p>Answer brief clinical questions, generate a session-specific narrative, and review documentation gaps before finalizing.</p>
        </div>
        <span className="seshat-97155-code">CPT 97155</span>
      </header>

      <div className="seshat-97155-notice">
        <strong>Clinical review required.</strong> This workspace supports documentation quality; it does not certify TRICARE compliance, establish medical necessity, determine coverage, calculate a claim, or replace clinician review. Confirm the current TRICARE Operations Manual and contractor requirements before use. Never enter protected health information unless the complete deployment and storage environment have been approved for that purpose.
      </div>

      <div className="seshat-97155-layout">
        <section className="seshat-97155-form">
          <ClinicalStatusSection form={form} onChange={update} onRewrite={rewriteClinicalStatus} isRewriting={isRewriting} rewriteError={rewriteError} hasAiRewrite={Boolean(aiClinicalStatus)} />
          {sections.map((section) => (
            <section className="seshat-97155-card" key={section.title}>
              <h2>{section.title}</h2>
              <p className="seshat-97155-section-description">{section.description}</p>
              <div className="seshat-97155-grid">
                {section.fields.map((field) => (
                  <Field key={field[0]} field={field} value={form[field[0]]} onChange={update} />
                ))}
              </div>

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
              <div><h2>Generated narrative</h2><p className="seshat-97155-section-description">Draft refreshes as you enter information; AI rewrite is applied to Clinical Status when requested.</p></div>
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
    </div>
  );
}
