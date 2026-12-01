# Multilingual AI Helpdesk

A customer support application that understands tickets in English, Hindi and Bangla, including Hinglish and Banglish. It automatically identifies the language, category and urgency of a ticket and routes it to the appropriate support queue.

This project aims to reduce manual ticket classification and ensure that urgent issues reach the right support team.

## Tech Stack

- Frontend: React, Tailwind CSS
- Backend: Node.js, Express.js
- Database: SQLite with Prisma ORM
- AI: Ollama with Qwen2.5 7B

## Features

- Customer ticket submission with a unique ticket number.
- Automatic language and script detection.
- Category and urgency classification using a local LLM.
- Automatic routing based on classification and confidence.
- Editable routing rules.
- Agent dashboard with queue filtering.
- Manual classification corrections and ticket rerouting.
- Audit logs and correction history.
- 600 labelled synthetic tickets for evaluation.

## How It Works

When a customer submits a ticket, the backend sends the subject and message to the local AI model for classification. The script is detected separately using Unicode character ranges.

Based on the classification results, the routing engine assigns the ticket to one of six queues: Billing, Technical, Security, Account, Other or Triage.

Tickets with confidence below 0.75 are sent to Triage for manual review. Critical security incidents are routed directly to the Security queue regardless of confidence.

Agents can correct classification errors or change the assigned queue. These changes are stored in the database for tracking and future improvements.

## Installation

### Prerequisites

- Node.js and npm
- Ollama
- Git

### 1. AI Model

Install Ollama from https://ollama.com and download the model.

```bash
ollama pull qwen2.5:7b
```

Make sure Ollama is running before starting the application.

### 2. Backend

From the project root:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
DATABASE_URL="file:./helpdesk.db"
PORT=5000
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
ROUTING_MIN_CONFIDENCE=0.75
```

Set up the database and seed the initial records.

```bash
npx prisma generate
npx prisma migrate deploy
npm run seed
node prisma/seedRules.js
node prisma/seedAgent.js
npm run dev
```

### 3. Frontend

Open another terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

## Application URLs

| Page | URL |
|---|---|
| Customer portal | http://localhost:5173 |
| Agent dashboard | http://localhost:5173/agent |
| Routing rules | http://localhost:5173/admin/routing-rules |
| Backend | http://localhost:5000 |

## Dataset

The dataset contains 600 synthetic customer support tickets with labels for language, script, category and urgency.

| Language form | Tickets |
|---|---:|
| English | 120 |
| Hindi | 120 |
| Bangla | 120 |
| Hinglish | 120 |
| Banglish | 120 |
| Total | 600 |

The dataset is available in `data/synthetic_tickets.json`.

## Testing

Run these commands from the backend directory.

To test classification with sample tickets:

```bash
node src/utils/testClassification.js
```

To test routing behaviour:

```bash
node src/utils/testRouting.js
```

All three default routing test cases passed. Changes to routing rules were also tested through the admin interface.

To evaluate classification accuracy on the complete dataset:

```bash
node src/utils/evaluateClassification.js
```

The results are saved in `data/evaluation_results.json`. The full evaluation is currently in progress.

## Troubleshooting

- If classification fails, check whether Ollama is running and the required model is installed.
- If the database fails to initialize, check the database URL and migration commands.
- Local AI classification may take a few seconds depending on the system hardware.
- If a ticket lands in Triage, check its confidence score and the active routing rules.

## Current Status

Day 1 and Day 2 core features have been implemented. The application can accept, classify and route multilingual tickets. Agents can also correct classification results and reroute tickets.

The complete accuracy evaluation, ticket conversations, internal notes, SLA tracking, AI reply generation, reports and authentication are pending.

The application is currently for local development only. Agent corrections use a temporary development agent, and the synthetic dataset still requires linguistic validation. Clean-machine installation has not yet been tested.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for daily development progress.