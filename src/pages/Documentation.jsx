import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import "../styles/documentation.css";
import { validateSection } from "../features/validator/engine/validator";

function Documentation() {
  return (
    <DashboardLayout>
      <div className="documentation-header">
        <h1>Documentation Workspace</h1>
        <p>Create accurate clinical documentation with real-time feedback.</p>
      </div>

      <div className="session-info">
        <input placeholder="Client Name" aria-label="Client Name" />
        <input type="date" aria-label="Session Date" />
      </div>

      <div className="documentation-sections">
        <DocumentSection
          title="Clinical Status"
          placeholder="Describe client arrival, setting events, and observable clinical observations..."
        />
        <DocumentSection
          title="Programs Run"
          placeholder="List programs run during session, separated by commas..."
        />
        <DocumentSection
          title="Behaviors For Decrease"
          placeholder="Document target behaviors, observable definitions, and measurable data..."
        />
        <DocumentSection
          title="Session Summary"
          placeholder="Summarize session events and clinical activities..."
        />
        <DocumentSection
          title="Progress Towards Goals"
          placeholder="Describe progress toward treatment goals using objective data..."
        />
      </div>
    </DashboardLayout>
  );
}

function DocumentSection({ title, placeholder }) {
  const [text, setText] = useState("");
  const feedback = validateSection(title, text);

  return (
    <section className="document-section">
      <div className="section-header">
        <h2>{title}</h2>
        <span>{text.trim() ? "Automated review" : "Ready for entry"}</span>
      </div>

      <textarea
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />

      <div className="feedback-box" aria-live="polite">
        {feedback.length === 0 ? (
          <p>Enter information to receive available terminology feedback. Some review rules are still being developed.</p>
        ) : (
          feedback.map((item, index) => (
            <div className="clinical-feedback" key={index}>
              <h3>{item.concept}</h3>
              <p><strong>Automated review:</strong> {item.statusLabel}</p>
              <p><strong>Finding:</strong> {item.question}</p>
              {item.checks.map((check, checkIndex) => (
                <p key={checkIndex}>
                  <strong>{check.passed ? "✓ " : "⚠ "}{check.name}:</strong>{" "}
                  {check.passed ? "Passed" : check.feedback}
                </p>
              ))}
              <p><strong>Guidance:</strong> {item.feedback}</p>
              <p><strong>Limitation:</strong> {item.definition}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default Documentation;
