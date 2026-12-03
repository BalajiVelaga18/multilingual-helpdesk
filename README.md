
# Multilingual AI Helpdesk

A customer support application that understands tickets in English, Hindi and Bangla, including Hinglish and Banglish. It automatically identifies the language, category and urgency of a ticket and routes it to the appropriate support queue.

The project aims to reduce manual ticket classification, improve customer support response times and ensure that urgent issues reach the right support team.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: SQLite with Prisma ORM
- AI: Ollama with Qwen2.5 7B
- Authentication: JWT and bcrypt
- Testing: Node.js built-in test runner

## Features

### Customer Portal

- Customer ticket submission with a unique ticket number.
- Automatic language and script detection.
- AI-based category and urgency classification.
- Automatic ticket routing based on classification and confidence.

### Agent Workspace

- Agent dashboard with queue filtering.
- Ticket conversation history.
- AI-generated replies in the customer's language and script.
- Editable AI drafts before sending.
- Internal notes for support agents.
- Ticket status management.
- SLA countdown and first-response tracking.
- Manual classification corrections and ticket rerouting.
- Audit logs and correction history.

### Administration

- Secure admin and agent login.
- Role-based access control.
- Editable routing rules.
- Email-style JSON ticket import.
- Reports on ticket volume, language, category and queue.
- Routing accuracy estimates based on recorded corrections.
- Average response and resolution times.
- SLA compliance reports.

### Security and Setup

- Password hashing using bcrypt.
- JWT-based authentication.
- Input validation and API rate limiting.
- Security headers using Helmet.
- Centralized application settings.
- One-command installation.
- Sample tickets and default user accounts.
- Automated tests for language detection, routing and SLA tracking.

## How It Works

When a customer submits a ticket, the backend sends the subject and message to the local AI model for classification.

The script is detected separately using Unicode character ranges. An additional language refinement step helps identify Hinglish messages that the model incorrectly classifies as English.

Based on the classification results, the routing engine assigns the ticket to one of six support queues.

| Queue | Purpose |
|---|---|
| Billing | Payments, refunds and invoices |
| Technical | Application errors and technical issues |
| Security | Hacked accounts and security incidents |
| Account | Login and account-related issues |
| Other | General customer enquiries |
| Triage | Tickets requiring manual review |

Tickets with confidence below 0.75 are sent to Triage by default. Critical security incidents are routed directly to the Security queue regardless of confidence.

Agents can review tickets, correct classification errors, change queues, add internal notes and generate AI-assisted replies.

Corrections are stored as feedback for future improvements. Important ticket actions are recorded in the audit history.

## Installation

### Prerequisites

- Node.js 22.12+ in the Node 22 series, or Node.js 24 LTS
- npm
- Ollama
- Git, if cloning the repository
- Sufficient memory and disk space to run Qwen2.5 7B

The application was developed and tested on Windows with 24 GB RAM.

### 1. Download the AI Model

Install Ollama from https://ollama.com.

Download the required model:

```bash
ollama pull qwen2.5:7b
```

Make sure Ollama is running before continuing.

If necessary, start Ollama using:

```bash
ollama serve
```

### 2. Run the Setup Script

Open a terminal in the project root and run:

```bash
node setup.js
```

The setup script automatically:

- Checks the Node.js version.
- Creates environment files if they do not exist.
- Generates secure login passwords and a JWT secret.
- Installs backend and frontend dependencies.
- Generates the Prisma client.
- Applies database migrations.
- Creates default queues and user accounts.
- Creates default routing rules.
- Seeds 10 multilingual demonstration tickets.
- Runs automated tests.
- Builds the frontend.
- Checks Ollama and model availability.

Existing environment files, user accounts and default routing rules are preserved.

The setup script completed in approximately 2 minutes on the development laptop with Ollama and the model already installed.

Clean-machine installation testing is pending.

### 3. Start the Backend

From the project root:

```bash
cd backend
npm run dev
```

The backend runs at:

http://localhost:5000

### 4. Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm run dev
```

Open:

http://localhost:5173

## Login Credentials

The setup script creates two default accounts.

| Role | Default Email |
|---|---|
| Administrator | admin@example.com |
| Support Agent | agent@example.com |

The generated passwords are available in:

```text
backend/.env
```

Use `ADMIN_PASSWORD` for the administrator account and `AGENT_PASSWORD` for the support agent account on a fresh installation.

Existing accounts retain their previous passwords when setup is run again.

Do not commit or publicly share the `.env` file.

## Application URLs

| Page | URL | Access |
|---|---|---|
| Customer portal | http://localhost:5173 | Public |
| Login | http://localhost:5173/login | Public |
| Agent dashboard | http://localhost:5173/agent | Admin and Agent |
| Routing rules | http://localhost:5173/admin/routing-rules | Admin |
| Import tickets | http://localhost:5173/admin/import | Admin |
| Reports | http://localhost:5173/reports | Admin |
| API health check | http://localhost:5000/api/health | Public |

## Configuration

The backend configuration is stored in `backend/.env`.

An example configuration is available in `backend/.env.example`.

| Variable | Purpose | Default |
|---|---|---|
| DATABASE_URL | SQLite database location | file:./helpdesk.db |
| PORT | Backend port | 5000 |
| FRONTEND_URL | Allowed frontend origin | http://localhost:5173 |
| OLLAMA_URL | Ollama API endpoint | http://localhost:11434 |
| OLLAMA_MODEL | Local AI model | qwen2.5:7b |
| OLLAMA_TIMEOUT_MS | AI request timeout | 120000 |
| ROUTING_MIN_CONFIDENCE | Minimum routing confidence | 0.75 |
| JWT_SECRET | Authentication signing secret | Generated |
| JWT_EXPIRES_IN | Token expiration time | 8h |
| ADMIN_EMAIL | Administrator email | admin@example.com |
| ADMIN_PASSWORD | Administrator password | Generated |
| AGENT_EMAIL | Support agent email | agent@example.com |
| AGENT_PASSWORD | Support agent password | Generated |

The centralized application settings are available in:

```text
backend/src/config/settings.js
```

The frontend API endpoint can be configured using `VITE_API_URL` in `frontend/.env`.

Restart the relevant server after changing its configuration.

## Using the Application

### Submit a Ticket

1. Open the customer portal.
2. Enter your name, email, subject and message.
3. Submit the ticket in a supported language.
4. The application classifies and routes the ticket automatically.
5. A unique ticket number is returned.

### Manage Tickets

1. Log in as an administrator or support agent.
2. Open the agent dashboard.
3. Filter tickets by queue.
4. Open a ticket to view its conversation and classification details.
5. Correct the classification or assigned queue if necessary.
6. Generate an AI reply or write a manual response.
7. Review and edit the response before sending.
8. Add internal notes when needed.
9. Update the ticket status.

### Manage Routing Rules

Log in as an administrator and open the Routing Rules page.

Rules can be configured using:

- Category
- Language
- Urgency
- Minimum confidence
- Priority
- Assigned queue
- Active or inactive status

Higher-priority matching rules are evaluated first.

The global minimum confidence threshold and critical security override take precedence over normal routing rules.

### Import Tickets

Administrators can import email-style tickets using a JSON file.

Example:

```json
[
  {
    "name": "Sample Customer",
    "from": "customer@example.com",
    "subject": "Payment issue",
    "body": "My payment failed but money was deducted."
  },
  {
    "name": "Another Customer",
    "from": "customer2@example.com",
    "subject": "Account problem",
    "body": "Mera password reset nahi ho raha hai."
  }
]
```

Each import supports up to 10 tickets.

Imported tickets go through the same classification and routing process as manually submitted tickets.

The import page displays successful and failed records separately. Importing the same file again may create duplicate tickets.

## SLA Tracking

The application assigns a first-response deadline based on ticket urgency.

| Urgency | First Response Deadline |
|---|---|
| Critical | 15 minutes |
| High | 1 hour |
| Medium | 4 hours |
| Low | 24 hours |

The SLA timer displays whether the first response is pending, met or breached.

The first agent reply determines whether the response deadline was met. Internal notes do not count as customer responses.

The original SLA deadline is preserved when an agent corrects the ticket urgency.

## AI Reply Generation

The application uses the local Ollama model to generate customer support replies.

Replies are generated in the customer's detected language and script, including Hinglish and Banglish.

The generated response is displayed as an editable draft. Agents must review it before sending.

Internal notes are excluded from the AI conversation context.

AI-generated replies may contain language or factual errors and should not be sent without review.

## Reports

The administrator reports page displays:

- Total tickets and ticket status counts.
- Ticket volume by language.
- Ticket volume by category.
- Ticket distribution across queues.
- Routing correction statistics.
- Estimated routing accuracy.
- Average first-response time.
- Average resolution time.
- SLA compliance.

Routing accuracy is estimated using recorded queue corrections. Tickets that have not been corrected are treated as unchanged, which does not guarantee that their original routing was correct.

Pre-labelled demonstration tickets are excluded from the AI routing accuracy estimate.

## Dataset

The dataset contains 600 synthetic customer support tickets with labels for language, script, category and urgency.

| Language Form | Tickets |
|---|---:|
| English | 120 |
| Hindi | 120 |
| Bangla | 120 |
| Hinglish | 120 |
| Banglish | 120 |
| Total | 600 |

The dataset is available in:

```text
data/synthetic_tickets.json
```

## Classification Evaluation

The classification model was evaluated using the complete synthetic dataset of 600 tickets.

### Baseline and Improved Prompt Results

| Metric | Baseline | Improved Prompt |
|---|---:|---:|
| Language | 99.50% | 96.17% |
| Script | 100% | 100% |
| Category | 81.00% | 92.00% |
| Urgency | 51.67% | 73.33% |

The improved prompt increased category and urgency accuracy but reduced Hinglish language detection accuracy.

An additional Roman Hindi language refinement step was introduced to address this issue.

### Per-Language Evaluation

| Language | Language Before Refinement | Language After Refinement | Script | Category | Urgency |
|---|---:|---:|---:|---:|---:|
| English | 100% | 100% | 100% | 95.00% | 75.00% |
| Hindi | 100% | 100% | 100% | 90.00% | 80.00% |
| Bangla | 100% | 100% | 100% | 92.50% | 73.33% |
| Hinglish | 80.83% | 100% | 100% | 95.00% | 75.00% |
| Banglish | 100% | 100% | 100% | 87.50% | 63.33% |
| Overall | 96.17% | 100% | 100% | 92.00% | 73.33% |

The language refinement was evaluated offline using the saved predictions from the 600-ticket dataset. The model was not rerun on the complete dataset after adding this refinement.

The refinement only changes the language label. Script, category and urgency results are retained from the improved prompt evaluation.

### Fresh Multilingual Evaluation

An additional 20 newly written tickets were tested through the updated classification pipeline.

| Language | Samples | Language | Script | Category |
|---|---:|---:|---:|---:|
| English | 4 | 100% | 100% | 100% |
| Hindi | 4 | 100% | 100% | 100% |
| Bangla | 4 | 100% | 100% | 100% |
| Hinglish | 4 | 100% | 100% | 100% |
| Banglish | 4 | 100% | 100% | 100% |
| Overall | 20 | 100% | 100% | 100% |

All 20 fresh tickets were classified correctly for language, script and category.

Urgency was not measured in this evaluation.

These results are limited to the test samples and do not guarantee the same accuracy on real customer tickets.

### Evaluation Files

```text
data/
  synthetic_tickets.json
  evaluation_baseline.json
  evaluation_results.json
  evaluation_sample.json
  language_refinement_results.json
  fresh_evaluation_results.json
```

## Automated Testing

Run the automated tests from the backend directory:

```bash
cd backend
npm test
```

### Test Results

| Test Group | Passed | Failed |
|---|---:|---:|
| Classification and language detection | 20 | 0 |
| Security overrides | 5 | 0 |
| Queue routing | 9 | 0 |
| SLA tracking | 11 | 0 |
| Total | 45 | 0 |

All 45 automated tests passed.

The routing unit tests use a simulated database to test routing behaviour without modifying the actual database.

### Additional Testing Commands

Test classification using sample tickets:

```bash
node src/utils/testClassification.js
```

Test routing against the configured database:

```bash
node src/utils/testRouting.js
```

Evaluate classification on the complete dataset:

```bash
node src/utils/evaluateClassification.js
```

Evaluate language refinement using saved predictions:

```bash
node src/utils/evaluateLanguage.js
```

Run the fresh multilingual evaluation:

```bash
node src/utils/evaluateFresh.js
```

Running the complete evaluation may take approximately 20 to 25 minutes, depending on system hardware.

## Project Structure

```text
multilingual-helpdesk/
  backend/
    prisma/
      migrations/
      schema.prisma
      seed.js
      seedRules.js
      seedSamples.js
    src/
      config/
      controllers/
      middleware/
      routes/
      services/
      utils/
      app.js
    tests/
    .env.example
    package.json
  frontend/
    src/
    .env.example
    package.json
  data/
  setup.js
  README.md
  CHANGELOG.md
  .gitignore
```

## Security

The application includes:

- JWT authentication.
- Password hashing using bcrypt.
- Admin and agent role-based authorization.
- Protected backend endpoints.
- Input validation.
- API and login rate limiting.
- Helmet security headers.
- Configurable CORS origin.
- Environment-based secrets.
- Audit logs for important ticket actions.

### Dependency Audit

The frontend dependency audit reported zero known vulnerabilities.

The backend dependency audit reported six vulnerabilities, including four high-severity findings that remained in the production dependency audit.

The findings are associated with Prisma and Nodemon dependency trees, including `deepmerge-ts`, `effect` and `minimatch`.

Prisma is retained at version 6.19.3 to avoid introducing an untested major-version migration before submission.

These vulnerabilities remain unresolved, and their exploitability within this application has not been established. Dependency upgrades and further security testing are required before production deployment.

## Troubleshooting

### Ollama Is Not Running

Check whether Ollama is running:

```bash
ollama list
```

If the model is missing:

```bash
ollama pull qwen2.5:7b
```

If necessary, start the Ollama service.

### Prisma File Permission Error on Windows

If installation fails with an EPERM error involving the Prisma query engine, stop the backend server and Prisma Studio before running setup again.

If the issue persists, restart the computer and rerun setup before starting any development servers.

### Database Initialization Fails

Check the database URL in `backend/.env`.

Run the following commands from the backend directory:

```bash
npx prisma generate
npx prisma migrate deploy
```

### Login Fails

Check the configured email and password.

On a fresh installation, credentials are generated in `backend/.env`.

Existing account passwords are preserved when setup is rerun.

### Classification Is Slow

Local AI inference depends on available RAM, CPU and GPU resources.

Close unnecessary applications and check whether the configured model is running correctly.

### Ticket Is Routed to Triage

Check the classification confidence and active routing rules.

Tickets below the global confidence threshold are routed to Triage unless the critical security override applies.

### Frontend Cannot Connect to Backend

Make sure both servers are running.

Check the frontend API URL and backend CORS configuration.

## Uninstallation

1. Stop the backend and frontend servers.
2. Back up any database records or configuration files you want to retain.
3. Delete the project directory.

To remove the downloaded AI model, run:

```bash
ollama rm qwen2.5:7b
```

Only remove the model if it is not required by other applications.

Ollama itself can be uninstalled separately using the operating system's application settings.

## Known Limitations

- The dataset contains synthetic tickets rather than real customer support conversations.
- The language refinement was developed using the existing evaluation dataset.
- The fresh evaluation contains only 20 samples.
- Linguistic validation by a Hindi or Bangla speaker is pending.
- AI confidence scores are not statistically calibrated.
- Urgency classification requires further improvement.
- AI-generated replies require human review.
- Routing accuracy reports are estimates based on recorded corrections.
- Real email server integration is not implemented.
- Authentication tokens remain valid until expiration unless otherwise invalidated.
- Queue-level access restrictions are not implemented.
- Some dependency vulnerabilities remain unresolved.
- Clean-machine installation testing is pending.
- The application is intended for local demonstration and is not production-ready.

## Current Status

Day 1 to Day 4 development tasks have been implemented.

The application supports multilingual ticket classification, configurable routing, agent corrections, ticket conversations, AI-assisted replies, SLA tracking, reports, authentication, JSON imports and one-command installation.

All 45 automated tests passed. The fresh multilingual evaluation achieved 100% language, script and category accuracy on 20 test samples.

The remaining tasks include linguistic validation, clean-machine installation testing, final documentation verification, demonstration video recording and release packaging.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for daily development progress.
