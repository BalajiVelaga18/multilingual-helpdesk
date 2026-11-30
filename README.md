# Multilingual AI Helpdesk

A multilingual customer support system designed for AI-powered ticket classification, prioritization and intelligent routing.

## Tech Stack
React, Tailwind CSS, Node.js, Express.js, Prisma, SQLite.

## Features
- Multilingual ticket submission.
- Agent dashboard with queue filtering.
- Unique ticket generation and audit logging.
- Six support queues.
- 600 labelled synthetic tickets.

## Installation

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

Configure `DATABASE_URL="file:./helpdesk.db"` in `backend/.env`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Application URLs
- Customer portal: http://localhost:5173
- Agent dashboard: http://localhost:5173/agent
- Backend: http://localhost:5000

## Current Status
Day 1 working thin slice implemented. All tickets are temporarily routed to Triage. AI classification and authentication are pending. For local development only.