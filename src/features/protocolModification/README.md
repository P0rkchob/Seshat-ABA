# Seshat-ABA — 97155 Protocol Modification

Integrated first version on the `feature/97155-protocol-modification` branch.

## What changed

- Added the 97155 Protocol Modification form and responsive styling.
- Added a deterministic narrative generator and documentation review checklist.
- Added the route `/documentation/97155`.
- Added a link to the dashboard sidebar.
- Preserved the existing `/documentation` page.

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

This feature has no database or API persistence and does not implement authentication, audit logging, encryption at rest, or a HIPAA-compliant hosting environment. Do not enter PHI into a public deployment until the complete application and all connected services have been reviewed and approved for that use.

Review the current TRICARE Operations Manual, Chapter 18, Section 3 and applicable contractor guidance before relying on any checklist item.
