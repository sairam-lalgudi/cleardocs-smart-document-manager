# ClearDocs — Smart Document Template Manager

ClearDocs is a document-template workflow prototype. The original Node.js/HTML/CSS/JavaScript implementation remains on the `main` branch. A separate **Next.js + React + TypeScript** implementation has been added for the Jaba Market application exercise.

## Next.js implementation

See the [Next.js app source](https://github.com/sairam-lalgudi/cleardocs-smart-document-manager/tree/jaba-nextjs-version/nextjs-app).

Features include a React dashboard, template creation, workflow status transitions, search/filtering, activity history, Next.js Route Handlers, and local JSON persistence.

To run it:

```bash
cd nextjs-app
npm install
npm run dev
```

The JSON-file persistence is intended for local demonstration, not concurrent production use. Production deployment would require a managed database, authentication and authorization, and stronger audit controls.

## Original implementation

The original Node.js implementation and its documentation remain available on the `main` branch.
