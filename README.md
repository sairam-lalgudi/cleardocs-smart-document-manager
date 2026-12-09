# ClearDocs — Smart Document Template Manager

ClearDocs is a lightweight document template management prototype built with Node.js, HTML, CSS and JavaScript. It demonstrates how structured templates can be created, submitted for review, approved and tracked through an activity log.

## Features

- **Template management:** Create and manage document templates.
- **Configurable fields:** Support text, date, number, select and textarea fields.
- **Input validation:** Validate required fields and submitted data.
- **Review workflow:** Move templates through Draft, In Review, Reviewed and Approved states.
- **Revision management:** Create new revisions of existing templates.
- **Activity tracking:** Record template creation and workflow actions in an audit-style log.
- **Dashboard:** View template counts and workflow statuses.
- **Search and filtering:** Find templates by name, department or status.

## Technology Stack

- Backend: Node.js (native HTTP server)
- Frontend: HTML, CSS, JavaScript
- Data persistence: JSON file storage
- Version control: Git and GitHub

## Getting Started

### Prerequisites

- Node.js installed on your system.

### Installation

Clone the repository:

```bash
git clone https://github.com/sairam-lalgudi/cleardocs-smart-document-manager.git
```

Navigate into the project:

```bash
cd cleardocs-smart-document-manager
```

Start the application:

```bash
node server.js
```

Open your browser:

```text
http://localhost:3000
```

No external npm packages are required.

## Application Workflow

1. Create a document template.
2. Configure its fields and validation requirements.
3. Submit the template for review.
4. Complete the review process.
5. Approve the template or return it for revision.
6. Track workflow activity through the audit trail.

## Project Structure

```text
cleardocs-smart-document-manager/
├── data/
│   └── store.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── package.json
├── server.js
└── README.md
```

## Scope and Limitations

ClearDocs is an educational workflow prototype. It is not a validated electronic document management system and is not intended for regulated pharmaceutical operations.

Authentication, production-grade authorization, electronic signatures, validated audit-trail controls and formal regulatory qualification are outside the current implementation.

## Author

Sairam Lalgudi  
B.Tech Computer Science and Engineering  
SASTRA Deemed University

GitHub: https://github.com/sairam-lalgudi

## Application Screenshots

### Dashboard

![ClearDocs Dashboard](public/screenshots/dashboard.jpg)

### Template Management

![ClearDocs Templates](public/screenshots/templates.jpg)

### Audit Trail

![ClearDocs Audit Trail](public/screenshots/audit-trail.jpg)
