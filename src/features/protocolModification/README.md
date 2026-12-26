# Seshat-ABA — 97155 Protocol Modification

Integrated on the `feature/97155-protocol-modification` branch.

## Current workspace

- The visible form begins with a quick-answer Clinical Status section.
- Clinical Status asks for overall presentation, directly observed indicators, engagement/response, caregiver or staff report, relevant setting events, and comparison with typical presentation.
- The narrative generator combines those answers into a concise summary and labels caregiver/staff information as reported information rather than direct observation.
- Service Details are intentionally omitted from the current form and generated narrative because those fields are expected to be supplied by the session-note workflow.
- Service-detail fields and documentation guidance remain in `serviceDetailsOverlayGuidelines` and the initial form model for a future optional overlay.
- Protocol modification, clinical rationale, beneficiary response, outcome, progress, and follow-up sections remain available.

## AI clinical-status rewriting

The Clinical Status section includes an explicit **Rewrite with AI** action. It sends only the six Clinical Status fields to the Vercel serverless endpoint at `/api/rewrite-clinical-status`. The model returns one natural-language paragraph, which replaces only the generated Clinical Status paragraph; the rest of the 97155 note remains generated from the entered fields. Editing any Clinical Status answer clears the prior AI rewrite so stale wording is not retained.

Configuration:

1. Create an OpenAI API key in the OpenAI API platform. API usage is billed separately from a ChatGPT subscription.
2. Add `OPENAI_API_KEY` as a server-side environment variable in the Vercel project. Do not use a `VITE_` prefix and never commit the real key.
3. Optionally set `OPENAI_MODEL`; the current default is `gpt-6.3-astra`.
4. Redeploy after setting environment variables. The API route is hosted by Vercel; Vite's development server alone does not execute this serverless route.

The endpoint accepts only the six allowlisted Clinical Status fields, limits field and total input lengths, does not request response storage, and returns a draft paragraph. The model is instructed not to invent or infer clinical facts and to keep direct observations distinct from caregiver/staff reports. These safeguards do not guarantee factual accuracy; a BCBA must review every rewrite.

**Deployment security requirement:** the current app does not yet have real user authentication or persistent rate limiting. Do not add a production API key or expose this endpoint on an unrestricted public deployment until access control, abuse/rate controls, monitoring, and any required privacy/compliance review are in place. Never submit PHI unless the complete application, OpenAI account/configuration, Vercel environment, and all connected services have been approved for that use.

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
