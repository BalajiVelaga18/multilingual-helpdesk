
# Multilingual Helpdesk

A multilingual customer support system that uses AI to classify,
route and manage support tickets in English, Hindi, Bangla,
Hinglish and Banglish.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: SQLite, Prisma ORM
- AI Model: Qwen2.5 7B using Ollama

## Features

- Customer ticket submission.
- Automatic language and script detection.
- AI-based category and urgency classification.
- Automatic ticket routing with editable routing rules.
- Low-confidence tickets routed to Triage.
- Priority routing for critical security incidents.
- Agent corrections and rerouting feedback.
- Agent workspace with conversation history.
- Agent replies, internal notes and status management.
- First-response SLA deadlines and live countdowns.
- Multilingual AI-generated replies with manual editing.
- Ticket activity and audit history.
- Reports and analytics.

## Installation

### Prerequisites

- Node.js
- npm
- Ollama

Download the AI model:

    ollama pull qwen2.5:7b

### Backend Setup

    cd backend
    npm install

Create a `.env` file inside the backend folder:

    DATABASE_URL="file:./helpdesk.db"
    PORT=5000
    OLLAMA_URL=http://localhost:11434
    OLLAMA_MODEL=qwen2.5:7b
    ROUTING_MIN_CONFIDENCE=0.75

Set up the database:

    npx prisma generate
    npx prisma migrate deploy
    npm run seed
    node prisma/seedRules.js
    node prisma/seedAgent.js

Start the backend:

    npm run dev

### Frontend Setup

Open another terminal:

    cd frontend
    npm install
    npm run dev

## Application URLs

| Page | URL |
|---|---|
| Customer Portal | http://localhost:5173 |
| Agent Workspace | http://localhost:5173/agent |
| Routing Rules | http://localhost:5173/admin/routing-rules |
| Reports | http://localhost:5173/reports |
| Backend | http://localhost:5000 |

## How It Works

1. Customer submits a support ticket.
2. AI detects language, category and urgency.
3. Routing rules assign the ticket to a support queue.
4. Agent reviews the ticket and corrects classification if needed.
5. Agent generates or manually writes a reply.
6. Agent reviews the reply before sending.
7. Ticket status, response times and activity are recorded.
8. Reports display support performance.

## SLA Deadlines

| Urgency | First Response Deadline |
|---|---|
| Critical | 15 minutes |
| High | 1 hour |
| Medium | 4 hours |
| Low | 24 hours |

## Dataset and Evaluation

The synthetic dataset contains 600 labeled tickets,
with 120 samples for each supported language form.

| Language | Language Accuracy | Script Accuracy | Category Accuracy | Urgency Accuracy |
|---|---:|---:|---:|---:|
| English | 100% | 100% | 95% | 75% |
| Hindi | 100% | 100% | 90% | 80% |
| Bangla | 100% | 100% | 92.50% | 73.33% |
| Hinglish | 80.83% | 100% | 95% | 75% |
| Banglish | 100% | 100% | 87.50% | 63.33% |
| Overall | 96.17% | 100% | 92% | 73.33% |

These results are based on the synthetic development dataset.

## Testing

Run the following commands from the backend folder:

    node src/utils/testClassification.js
    node src/utils/testRouting.js
    node src/utils/evaluateClassification.js

To assign SLA deadlines to older tickets:

    node src/utils/backfillSla.js

## Troubleshooting

- Make sure Ollama is running before submitting tickets
  or generating AI replies.
- Check backend and frontend ports if requests fail.
- Run Prisma migrations if database tables are missing.
- Verify that the required queues, routing rules and
  development agent have been seeded.

## Known Limitations

- Authentication and role-based access are pending.
- Hinglish language detection needs improvement.
- AI-generated replies require manual review.
- Multilingual reply quality needs further validation.
- Routing accuracy is estimated from agent corrections.
- Replies are stored locally rather than delivered by email.
- SLA deadlines remain fixed after urgency corrections.

## Project Status

- Day 1: Project setup, dataset and ticket intake.
- Day 2: AI classification, routing and agent corrections.
- Day 3: Agent workspace, SLA tracking, AI replies and analytics.
- Day 4: Authentication, automated testing and installation.
- Day 5: Language validation, documentation and final delivery.
