# Seshat-ABA — 97155 Protocol Modification

Integrated on the `feature/97155-protocol-modification` branch.

## Current workspace

- The visible form begins with a quick-answer Clinical Status section.
- Clinical Status asks for overall presentation, directly observed indicators, engagement/response, caregiver or staff report, relevant setting events, and comparison with typical presentation.
- The narrative generator combines those answers into a concise summary and labels caregiver/staff information as reported information rather than direct observation.
- Service Details are intentionally omitted from the current form and generated narrative because those fields are expected to be supplied by the session-note workflow.
- Service-detail fields and documentation guidance remain in `serviceDetailsOverlayGuidelines` and the initial form model for a future optional overlay.
- Protocol modification, clinical rationale, beneficiary response, outcome, progress, and follow-up sections remain available.

## Local verification

Run:

```bash
npm install
npm run dev
npm run build
node --test src/features/protocolModification/protocolModificationEngine.test.js
```

## Safety and limitations

The generated note is a draft assembled only from entered facts. The checklist percentage is a documentation completeness signal, not a TRICARE compliance score, coverage decision, medical-necessity determination, or claim predictor. Clinicians must verify all facts and current TRICARE/contractor requirements before signing or submitting.

The clinical status prompts support objective documentation but do not independently establish clinical status, diagnosis, medical necessity, or payer compliance. Clinicians remain responsible for selecting accurate descriptions and verifying the generated wording.

This feature has no database or API persistence and does not implement authentication, audit logging, encryption at rest, or a HIPAA-compliant hosting environment. Do not enter PHI into a public deployment until the complete application and all connected services have been reviewed and approved for that use.

Review the current TRICARE Operations Manual, Chapter 18, Section 3 and applicable contractor guidance before relying on any checklist item.
