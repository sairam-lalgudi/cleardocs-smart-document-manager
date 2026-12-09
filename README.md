# ClearDocs — Smart Document Template Manager

A small Node.js learning project demonstrating structured digital templates, configurable fields, a simple review/approval state machine, revision numbering, status tracking, and an audit trail. It is a local demonstration app only; it is **not** a validated electronic records system and is not intended for regulated or production use.

## Run locally

Requirements: Node.js 18+

```bash
npm start
```

Open http://localhost:3000. No third-party npm packages are required. Data is stored in `data/store.json` and seeded with two sample templates on first run.

## Main features

- Create templates with text, date, number, dropdown, and long-text fields.
- Mark fields as required and configure dropdown options.
- Track Draft → In Review → Reviewed → Approved workflow.
- Return a reviewed template to Draft when changes are requested.
- Create a new numbered Draft revision from an Approved template.
- Record creation, updates, workflow decisions, approvals, and revisions in an audit log.
- Search and filter templates by status and department/name.
- Basic server-side validation and JSON API error responses.

## API

- `GET /api/health`
- `GET /api/templates`
- `POST /api/templates`
- `PATCH /api/templates/:id` (edit Draft)
- `PATCH /api/templates/:id/submit`
- `PATCH /api/templates/:id/review`
- `PATCH /api/templates/:id/approve`
- `PATCH /api/templates/:id/revise`
- `GET /api/audit`

## Scope and limitations

This is a portfolio/demo application using local JSON-file persistence and simulated user roles. It does not provide authentication, access control, electronic signatures, validated audit-trail immutability, backups, formal testing evidence, regulatory compliance, or integration with a quality management system. Do not enter real personal, confidential, or regulated records.

## Manual smoke test

1. Run `npm start` and open the app.
2. Create a template with a required text field and a dropdown field.
3. Submit it for review and complete the review.
4. Approve it, then create a new revision.
5. Open Audit trail and confirm the actions appear.
6. Try creating a template with no fields using the API; it should return HTTP 400.

## Resume note

Only list this project after personally running the smoke test and being able to explain the API, state transitions, validation, persistence, and limitations. Do not describe it as pharmaceutical software, GDP-compliant, validated, or production-ready.
