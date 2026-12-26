import { useMemo, useState } from "react";
import "./ProtocolModification.css";
import {
  generate97155Narrative,
  initialProtocolModificationForm,
  validate97155,
} from "./protocolModificationEngine";
import { analyzeABARelationships, analyzeClinicalLanguage, rewriteClinicalStatus as rewriteClinicalStatusWithSeshat } from "./clinicalWritingEngine";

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
  "Happy / positive", "Calm / regulated", "Neutral / typical",
  "Anxious", "Frustrated", "Sad / withdrawn", "Irritable",
  "Variable throughout the session",
];

function ClinicalStatusSection({ form, onChange, onRewrite, rewriteMessage, hasSeshatRewrite, languageReview, relationshipReview }) {
  return (
    <section className="seshat-97155-card">
      <h2>1. Clinical Status</h2>
      <p className="seshat-97155-section-description">
        Answer the brief questions below. Seshat combines the answers into a clinical summary;
        include only information that was observed or reported.
      </p>
      <div className="seshat-97155-grid">
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">What was the client's observed mood? <span className="seshat-97155-required">*</span></span>
          <select value={form.clinicalPresentation} onChange={(event) => onChange("clinicalPresentation", event.target.value)}>
            <option value="">Select mood...</option>
            {presentationOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">What directly observable examples support that mood? <span className="seshat-97155-required">*</span></span>
          <span className="seshat-97155-hint">Enter observable examples such as smiling, laughing, crying, quiet speech, or other actions that support the selected mood. Use descriptions of what was seen or heard.</span>
          <textarea rows={3} value={form.observedIndicators} placeholder="e.g., smiling when greeted, laughing during play, and waving to staff." onChange={(event) => onChange("observedIndicators", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">How did the beneficiary engage or respond?</span>
          <span className="seshat-97155-hint">Participation, cooperation, communication, transitions, or response to people and activities.</span>
          <textarea rows={3} value={form.engagementAndResponse} placeholder="e.g., followed familiar instructions and required verbal prompts to transition." onChange={(event) => onChange("engagementAndResponse", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">What did the caregiver or staff report?</span>
          <span className="seshat-97155-hint">Keep reported information separate from what you personally observed.</span>
          <textarea rows={3} value={form.caregiverOrStaffReport} placeholder="e.g., Mother reported increased difficulty with transitions at home." onChange={(event) => onChange("caregiverOrStaffReport", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">Were there relevant setting events or changes?</span>
          <span className="seshat-97155-hint">Examples: schedule changes, illness reported, medication changes reported, staffing changes, or unusual events.</span>
          <textarea rows={3} value={form.relevantSettingEvents} placeholder="e.g., Staff reported a schedule change; the usual therapist was absent." onChange={(event) => onChange("relevantSettingEvents", event.target.value)} />
        </label>
        <label className="seshat-97155-field">
          <span className="seshat-97155-label">How did this compare with the client's typical presentation?</span>
          <textarea rows={3} value={form.changeFromTypical} placeholder="Describe a specific, observable difference or indicate that no notable difference was observed." onChange={(event) => onChange("changeFromTypical", event.target.value)} />
        </label>
      </div>
      <div className="seshat-97155-writing-actions">
        <button type="button" className="seshat-97155-button primary" onClick={onRewrite}>
          {hasSeshatRewrite ? "Rewrite clinical status again" : "Rewrite with Seshat"}
        </button>
        <span className="seshat-97155-hint">Only the opening mood/evidence sentence is structured; all following details use your wording with light cleanup. Review before use.</span>
      </div>
      {rewriteMessage && <p className="seshat-97155-writing-status" role="status">{rewriteMessage}</p>}
      {hasSeshatRewrite && <p className="seshat-97155-hint">Seshat's local writing rules generated this draft. Review every sentence for accuracy before use.</p>}
      <div className="seshat-97155-language-review">
        <strong>Seshat ABA language scan</strong>
        <p className="seshat-97155-hint">Recognizes terms explicitly entered in the note. These are not clinical interpretations or inferred relationships.</p>
        {languageReview.detected.length > 0 ? (
          <ul className="seshat-97155-language-tags">
            {languageReview.detected.map((item) => (
              <li key={item.category}><span>{item.category}</span>{item.terms.join(", ")}</li>
            ))}
          </ul>
        ) : <p className="seshat-97155-hint">No listed ABA terms detected yet. You can still write naturally; this scan is not a required vocabulary list.</p>}
        {languageReview.reviewPrompts.length > 0 && (
          <ul className="seshat-97155-language-prompts">
            {languageReview.reviewPrompts.map((prompt) => <li key={prompt}>{prompt}</li>)}
          </ul>
        )}
        {languageReview.sequenceMarkers.length > 0 && (
          <p className="seshat-97155-hint">Sequence wording detected: {languageReview.sequenceMarkers.join(", ")}. This identifies wording only; it does not establish a causal or functional relationship.</p>
        )}
        <div className="seshat-97155-relationship-review">
          <strong>ABA relationship review</strong>
          <p className="seshat-97155-hint">Checks for documentation of context, observable behavior, intervention, and beneficiary response. It does not assign function or claim causation.</p>
          <ul className="seshat-97155-relationship-list">
            {relationshipReview.components.map((item) => <li key={item.id}><span aria-hidden="true">{item.present ? "✓" : "○"}</span>{item.label}</li>)}
          </ul>
          {relationshipReview.reviewPrompts.map((prompt) => <p className="seshat-97155-relationship-prompt" key={prompt}>{prompt}</p>)}
        </div>
      </div>
    </section>
  );
}


export default function ProtocolModification() {
  const [form, setForm] = useState(() => ({ ...initialProtocolModificationForm }));
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [rewrittenClinicalStatus, setRewrittenClinicalStatus] = useState("");
  const [rewrittenNarrative, setRewrittenNarrative] = useState("");
  const [fullRewriteMessage, setFullRewriteMessage] = useState("");
  const [rewriteMessage, setRewriteMessage] = useState("");
  const review = useMemo(() => validate97155(form), [form]);
  const languageReview = useMemo(() => analyzeClinicalLanguage(form), [form]);
  const relationshipReview = useMemo(() => analyzeABARelationships(form), [form]);
  const generatedNarrative = useMemo(() => generate97155Narrative(form, { clinicalStatusOverride: rewrittenClinicalStatus }), [form, rewrittenClinicalStatus]);
  const narrative = rewrittenNarrative || generatedNarrative;


  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setCopied(false);
    setRewrittenNarrative("");
    setFullRewriteMessage("");
    if (["clinicalPresentation", "observedIndicators", "engagementAndResponse", "caregiverOrStaffReport", "relevantSettingEvents", "changeFromTypical"].includes(key)) {
      setRewrittenClinicalStatus("");
      setRewriteMessage("");
      setRewrittenNarrative("");
      setFullRewriteMessage("");
    }
  };

  function rewriteClinicalStatus() {
    const result = rewriteClinicalStatusWithSeshat(form);
    if (!result) {
      setRewriteMessage("Enter at least one Clinical Status detail before rewriting.");
      return;
    }
    setRewrittenClinicalStatus(result);
    setRewriteMessage("Seshat's local writing engine generated the Clinical Status draft. Review it for accuracy.");
    setCopied(false);
    setShowPreview(true);
  }

  function rewriteAllSections() {
    const result = generate97155Narrative(form, { clinicalStatusOverride: rewrittenClinicalStatus });
    if (!result) {
      setFullRewriteMessage("Enter clinical information before rewriting the note.");
      return;
    }
    setRewrittenNarrative(result);
    setFullRewriteMessage("Seshat rewrote the entered sections into a structured draft. Review each sentence and verify all clinical details.");
    setCopied(false);
    setShowPreview(true);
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
      setRewrittenClinicalStatus("");
      setRewrittenNarrative("");
      setFullRewriteMessage("");
      setRewriteMessage("");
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
          <ClinicalStatusSection form={form} onChange={update} onRewrite={rewriteClinicalStatus} rewriteMessage={rewriteMessage} hasSeshatRewrite={Boolean(rewrittenClinicalStatus)} languageReview={languageReview} relationshipReview={relationshipReview} />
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
            <button type="button" className="seshat-97155-button primary" onClick={rewriteAllSections}>Rewrite all sections with Seshat</button>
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
              <div><h2>Generated narrative</h2><p className="seshat-97155-section-description">Seshat organizes the information across sections into a structured clinical narrative. Review the rewritten draft before use.</p></div>
              <button type="button" className="seshat-97155-text-button" onClick={() => setShowPreview((value) => !value)}>{showPreview ? "Hide" : "Show"}</button>
            </div>
            {fullRewriteMessage && <p className="seshat-97155-writing-status" role="status">{fullRewriteMessage}</p>}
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
