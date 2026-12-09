# ClearDocs — Next.js Document Workflow Manager

A full-stack document-template workflow prototype built with **Next.js App Router, React, TypeScript and Node.js route handlers**.

## Features
- Responsive React dashboard with workflow summary cards.
- Create document templates with required-field validation.
- Move templates through Draft → In Review → Reviewed → Approved.
- Search and filter by template name, department and status.
- Activity log for template creation and status changes.
- Next.js Route Handlers for GET, POST and PATCH.
- JSON file persistence for local demonstration.

## Run locally
```bash
npm install
npm run dev
``
Open http://localhost:3000.

## API
- GET /api/templates — templates and activity.
- POST /api/templates — create a draft; requires name (3+ characters) and department.
- PATCH /api/templates — update status with {"id":"...","status":"Reviewed"}.

## Scope
The JSON store is for local portfolio demonstration only. It is not suitable for concurrent production workloads or serverless deployment with ephemeral filesystems. A production version should use a managed database, authentication, role-based permissions, schema validation and transactional audit records.

Author: Sairam M — SASTRA Deemed University (2023–2027).
