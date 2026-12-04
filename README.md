
# Multilingual AI Helpdesk

A multilingual customer support application that accepts tickets in English, Hindi and Bangla, including romanised Hinglish and Banglish.

The application automatically detects language and script, classifies category and urgency, routes tickets to support queues and generates editable replies in the customer's language.

## Tech Stack

- Frontend: React, Vite and Tailwind CSS
- Backend: Node.js and Express.js
- Database: SQLite with Prisma ORM
- AI Model: Qwen2.5 7B through Ollama
- Authentication: JWT and bcrypt
- Testing: Node.js built-in test runner

## Features

### Customer Portal

- Public ticket submission.
- Unique ticket numbers.
- Automatic language and script detection.
- Category and urgency classification with confidence scores.
- Automatic queue assignment.

### Agent Workspace

- Ticket dashboard and queue filtering.
- Customer conversation history.
- AI-generated replies in the customer's language.
- Editable drafts before sending.
- Template-based reply fallback.
- Internal notes.
- Ticket status management.
- First-response SLA tracking.
- Manual classification corrections and rerouting.
- Ticket activity and audit history.

### Administration

- Administrator and support agent accounts.
- Role-based access control.
- Editable routing rules.
- Email-style JSON ticket import.
- Language, category and queue distribution reports.
- Correction-based routing accuracy estimates.
- Response time and resolution time reports.
- SLA compliance tracking.

### Security and Reliability

- Password hashing using bcrypt.
- JWT authentication.
- Protected API endpoints.
- Input validation and rate limiting.
- Helmet security headers.
- Environment-based configuration.
- 45 automated tests.
- One-command application setup.
- 600 pre-labelled synthetic sample tickets.

## How It Works

When a customer submits a ticket, the backend sends the subject and message to the configured Ollama model for classification.

Unicode-based script detection and Roman Hindi language refinement improve multilingual classification.

The routing engine uses the classification results, confidence threshold and active routing rules to assign a support queue.

| Queue | Purpose |
|---|---|
| Billing | Payments, refunds and invoices |
| Technical | Application errors and technical issues |
| Security | Hacked accounts and security incidents |
| Account | Login and account-related issues |
| Other | General customer enquiries |
| Triage | Tickets requiring manual review |

Tickets below the default confidence threshold of 0.75 are routed to Triage.

Recognised critical security incidents bypass the normal confidence threshold and are routed directly to Security.

Agents can review classification results, correct mistakes and generate replies. Corrections are stored as feedback, and important ticket actions are recorded in the audit history.

## Installation

### Prerequisites

- Node.js 22.12+ in the Node 22 series, or Node.js 24 LTS
- npm
- Ollama
- Sufficient RAM and disk space to run Qwen2.5 7B
- Internet access for initial dependency and model downloads

The application was developed and tested on Windows with 24 GB RAM.

Node.js: https://nodejs.org/

Ollama: https://ollama.com/download

### Step 1: Extract the Release

Extract the release ZIP into a directory of your choice.

Open a terminal in the extracted project directory containing setup.js.

### Step 2: Check Prerequisites

Run:

```bash
node --version
npm --version
ollama --version
ollama list
```

If Node.js or Ollama is unavailable, install it using the links above.

### Step 3: Download the AI Model

If Qwen2.5 7B is not already installed, run:

```bash
ollama pull qwen2.5:7b
```

The model requires a one-time download of approximately 4.7 GB. Download time depends on internet speed.

If Ollama is not running, start the application or run:

```bash
ollama serve
```

Skip the model download if the required model is already available.

No paid AI API key is required.

### Step 4: Run Application Setup

From the project root:

```bash
node setup.js
```

The setup script automatically:

1. Checks the Node.js version.
2. Creates environment configuration files.
3. Installs backend dependencies.
4. Installs frontend dependencies.
5. Generates the Prisma client.
6. Applies database migrations.
7. Creates support queues and staff accounts.
8. Creates default routing rules.
9. Loads all 600 labelled sample tickets.
10. Runs automated tests.
11. Builds the frontend.
12. Checks Ollama and model availability.

Existing environment files, accounts and routing rules are preserved.

Sample tickets are not duplicated when setup is run again.

### Release Installation Verification

The v1.0.0 release ZIP was extracted into a fresh directory and installed using only the documented setup instructions.

Before installation, the extracted directory contained no generated environment files, installed dependencies or SQLite database.

All 12 setup stages completed successfully.

| Verification | Result |
|---|---|
| Operating system | Windows 11 |
| Node.js version | 22.16.0 |
| Installation time | 1.70 minutes (102 seconds) |
| Environment generation | Successful |
| Database migrations | 2 applied successfully |
| Support queues | 6 created |
| Staff accounts | 2 created |
| Default routing rules | 5 created |
| Sample tickets | 600/600 loaded |
| LLM calls during seeding | 0 |
| Automated tests | 45/45 passed |
| Frontend production build | Successful |
| Ollama connectivity | Verified |
| AI model | qwen2.5:7b |

The measured setup time was below the assessment target of 15 minutes.

The test was conducted in a fresh directory on the development laptop, with Node.js, Ollama and the required model already installed.

Prerequisite installation and model download times are not included in the measured setup time. Installation on a separate physical machine has not been independently verified.

The backend dependency audit reported six unresolved vulnerabilities (four high and two moderate). The frontend dependency audit reported zero vulnerabilities.

### Step 5: Start the Backend

From the project root:

```bash
cd backend
npm run dev
```

Backend URL:

http://localhost:5000

### Step 6: Start the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm run dev
```

Open:

http://localhost:5173

Keep both terminals running while using the application.

## Login Credentials

Setup creates two default staff accounts.

| Role | Default Email |
|---|---|
| Administrator | admin@example.com |
| Support Agent | agent@example.com |

Passwords are generated during setup and stored in:

```text
backend/.env
```

Use ADMIN_PASSWORD for the administrator and AGENT_PASSWORD for the support agent.

Existing accounts retain their previous passwords when setup is run again.

Do not commit or publicly share the generated .env file.

## Application URLs

| Page | URL | Access |
|---|---|---|
| Customer portal | http://localhost:5173 | Public |
| Staff login | http://localhost:5173/login | Public |
| Agent workspace | http://localhost:5173/agent | Admin and Agent |
| Routing rules | http://localhost:5173/admin/routing-rules | Admin |
| Import tickets | http://localhost:5173/admin/import | Admin |
| Reports | http://localhost:5173/reports | Admin |
| API health | http://localhost:5000/api/health | Public |

Authenticated staff are directed to the agent workspace when accessing public portal routes. Log out to submit a ticket as a customer.

## Quick Reviewer Walkthrough

1. Complete the installation and start both servers.
2. Open the customer portal.
3. Submit a ticket with the following message:

   Mera account hack ho gaya hai. Please help me.

4. Verify that a unique ticket number is returned.
5. Log in as an administrator.
6. Locate the newly submitted ticket.
7. Verify that its category is Security Incident, urgency is Critical and queue is Security.
8. Open the ticket and generate an AI reply.
9. Review, edit and send the reply.
10. Add an internal note and update the ticket status.
11. Test the correction feature on a live ticket by changing its queue and providing a reason.
12. Check the correction in the ticket activity history and reports.
13. Test JSON ticket import and editable routing rules.
14. Log in as a support agent and verify that administrator-only pages are restricted.

The included sample tickets can also be used to explore the workspace without waiting for AI classification.

## Configuration

Backend configuration is stored in backend/.env.

A configuration template is available at backend/.env.example.

| Variable | Purpose | Default |
|---|---|---|
| DATABASE_URL | SQLite database location | file:./helpdesk.db |
| PORT | Backend port | 5000 |
| FRONTEND_URL | Allowed frontend origin | http://localhost:5173 |
| OLLAMA_URL | Ollama API endpoint | http://localhost:11434 |
| OLLAMA_MODEL | AI model | qwen2.5:7b |
| OLLAMA_TIMEOUT_MS | AI request timeout | 120000 |
| ROUTING_MIN_CONFIDENCE | Global routing threshold | 0.75 |
| JWT_SECRET | Token signing secret | Generated |
| JWT_EXPIRES_IN | Token lifetime | 8h |
| ADMIN_EMAIL | Administrator email | admin@example.com |
| ADMIN_PASSWORD | Administrator password | Generated |
| AGENT_EMAIL | Support agent email | agent@example.com |
| AGENT_PASSWORD | Support agent password | Generated |

Centralized application settings:

```text
backend/src/config/settings.js
```

The frontend API endpoint is configured through VITE_API_URL in frontend/.env.

Restart the relevant server after changing configuration.

Changing the AI model may affect classification accuracy and reply quality. The reported evaluation results apply to Qwen2.5 7B.

## Using the Application

### Submit a Ticket

1. Open the customer portal.
2. Enter the customer name, email, subject and message.
3. Submit the ticket in a supported language.
4. Wait for classification and routing.
5. Save the returned ticket number.

### Manage Tickets

1. Log in as an administrator or support agent.
2. Open the agent workspace.
3. Filter tickets by queue.
4. Open a ticket to view its conversation and classification.
5. Correct classification or routing errors if necessary.
6. Generate an AI draft or write a manual reply.
7. Review and edit the response before sending.
8. Add internal notes when required.
9. Update the ticket status.

### Correct and Reroute Tickets

Use the correction option to update language, script, category, urgency or assigned queue.

A correction reason is required.

Changes are recorded in the correction records and ticket activity history.

Queue changes on live classified tickets contribute to the routing accuracy estimate.

### Manage Routing Rules

Administrators can edit routing rules using:

- Category
- Language
- Urgency
- Minimum confidence
- Priority
- Assigned queue
- Active or inactive status

Higher-priority matching rules are evaluated first.

The critical security override and global confidence threshold take precedence over normal routing rules.

### Import Tickets

Administrators can import email-style JSON files.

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

Imported tickets use the same classification and routing pipeline as public ticket submissions.

Successful and failed records are displayed separately.

Importing the same file again may create duplicate tickets.

## SLA Tracking

The application assigns first-response deadlines based on urgency.

| Urgency | First Response Deadline |
|---|---|
| Critical | 15 minutes |
| High | 1 hour |
| Medium | 4 hours |
| Low | 24 hours |

The SLA timer indicates whether the first response is pending, met or breached.

Internal notes do not count as customer responses.

The original SLA deadline is preserved when an agent corrects ticket urgency.

## AI Reply Generation

The application generates customer support drafts using the detected language, script, category and recent conversation history.

Internal notes are excluded from the model context.

Generated replies are checked using basic language, script, formatting and safety validation rules.

If a draft fails validation, the application attempts regeneration. If the model is unavailable or valid generation fails, a predefined multilingual template can be used.

The interface indicates whether the draft came from the AI model or a fallback template.

Agents can edit both types of drafts before sending.

Generated replies are not automatically sent. Human review is required because automated validation cannot guarantee linguistic or factual correctness.

See REPLY_VALIDATION.md for evaluation results and limitations.

## Reports

The administrator reports page displays:

- Ticket volume and status counts.
- Language and category distributions.
- Queue distribution.
- Routing corrections.
- Estimated routing accuracy.
- Average first-response time.
- Average resolution time.
- SLA compliance.

Routing accuracy is estimated using recorded queue corrections:

Routing accuracy estimate =
(Unchanged live classified tickets / Total live classified tickets) Ã— 100

An unchanged ticket is not necessarily a correctly routed ticket. This metric is an operational estimate rather than independently verified accuracy.

Pre-labelled sample tickets are excluded from the AI routing accuracy calculation.

## Dataset

The included dataset contains 600 synthetic customer support tickets.

| Language Form | Tickets |
|---|---:|
| English | 120 |
| Hindi | 120 |
| Bangla | 120 |
| Hinglish | 120 |
| Banglish | 120 |
| Total | 600 |

Category distribution:

| Category | Tickets |
|---|---:|
| Billing | 120 |
| Technical | 120 |
| Security Incident | 120 |
| Account | 120 |
| Other | 120 |

Dataset location:

```text
data/synthetic_tickets.json
```

Each ticket contains language, script, category and urgency labels.

Setup loads all 600 tickets into the database using their existing labels and category-to-queue mappings.

No LLM calls are performed during sample seeding.

Sample tickets use the SAMPLE- prefix and have null model confidence because their labels were not generated during installation.

Repeated seeding does not create duplicates.

## Classification Evaluation

The model was evaluated using all 600 synthetic tickets.

| Language Form | Language Before Refinement | Language After Refinement | Category | Urgency |
|---|---:|---:|---:|---:|
| English | 100% | 100% | 95.00% | 75.00% |
| Hindi | 100% | 100% | 90.00% | 80.00% |
| Bangla | 100% | 100% | 92.50% | 73.33% |
| Hinglish | 80.83% | 100% | 95.00% | 75.00% |
| Banglish | 100% | 100% | 87.50% | 63.33% |
| Overall | 96.17% | 100% | 92.00% | 73.33% |

Script detection achieved 100% on the evaluated dataset.

The 100% refined language result was obtained by applying the language refinement logic to saved model predictions. It was not a new full-model evaluation.

An additional 20 newly written tickets achieved 100% language, script and category accuracy. Urgency was not measured in that evaluation.

These results are based on synthetic development and test samples and do not guarantee equivalent performance on real customer data.

See ACCURACY_REPORT.md for the complete evaluation methodology.

## Automated Testing

From the backend directory:

```bash
npm test
```

| Test Group | Passed | Failed |
|---|---:|---:|
| Classification and language detection | 20 | 0 |
| Security overrides | 5 | 0 |
| Queue routing | 9 | 0 |
| SLA tracking | 11 | 0 |
| Total | 45 | 0 |

All 45 automated tests passed during development, final regression testing and installation from the release ZIP.

Routing unit tests use a simulated database without modifying actual ticket records.

### Additional Evaluation Commands

Run these commands from the backend directory.

Full classification evaluation:

```bash
node src/utils/evaluateClassification.js
```

Offline language refinement evaluation:

```bash
node src/utils/evaluateLanguage.js
```

Fresh multilingual evaluation:

```bash
node src/utils/evaluateFresh.js
```

Multilingual reply evaluation:

```bash
node src/utils/evaluateReplies.js
```

The complete classification evaluation may take approximately 20 to 25 minutes or longer depending on hardware.

Evaluation scripts are optional and are not required for normal application setup. Rerunning them may overwrite existing evaluation output files.

## Database Inspection

The application uses SQLite and does not require a separate database server.

With the default configuration, the database is created at:

```text
backend/prisma/helpdesk.db
```

To inspect the database, run:

```bash
cd backend
npm run studio
```

Alternatively:

```bash
npx prisma studio
```

Open:

http://localhost:5555

Prisma Studio provides access to:

- User
- Queue
- Ticket
- Message
- RoutingRule
- Correction
- AuditLog

Prisma Studio is an optional development tool. It permits direct database modification and should not be exposed publicly.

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
    synthetic_tickets.json
    evaluation files
  setup.js
  README.md
  CHANGELOG.md
  ACCURACY_REPORT.md
  REPLY_VALIDATION.md
  .gitignore
```

## Security

The application implements:

- JWT authentication.
- bcrypt password hashing.
- Administrator and agent authorization.
- Input validation.
- API and login rate limiting.
- Helmet security headers.
- Configurable CORS origin.
- Environment-based secrets.
- Audit history for important ticket actions.

### Dependency Audit

The frontend dependency audit reported zero known vulnerabilities during development.

The backend audit reported six vulnerabilities, including four high-severity findings remaining in the production dependency audit.

The findings are associated with Prisma and Nodemon dependency trees, including deepmerge-ts, effect and minimatch.

Prisma 6.19.3 was retained to avoid introducing an untested major-version migration before submission.

These findings remain unresolved. Their exploitability within this application has not been established.

Further dependency upgrades and security testing are required before production deployment.

## Troubleshooting

### Node.js Version Is Unsupported

Install Node.js 22.12+ in the Node 22 series or Node.js 24 LTS.

Restart the terminal after installation.

### Ollama Is Not Running

Check the installed models:

```bash
ollama list
```

Start Ollama if necessary:

```bash
ollama serve
```

Download the required model if it is missing:

```bash
ollama pull qwen2.5:7b
```

### Setup Reports AI Action Required

The database and application dependencies may already be installed, but Ollama or the configured model is unavailable.

Start Ollama, install the model and rerun setup.

### Prisma Permission Error on Windows

Stop the backend server and Prisma Studio before rerunning setup.

If the EPERM error persists, restart the computer and run setup before starting development servers.

### Database Initialization Fails

Check DATABASE_URL in backend/.env.

From the backend directory:

```bash
npx prisma generate
npx prisma migrate deploy
```

### Sample Tickets Are Missing

From the backend directory:

```bash
node prisma/seedSamples.js
```

The script validates the dataset and skips existing sample tickets.

### Login Fails

Check the generated credentials in backend/.env.

Existing accounts retain their original passwords when setup is rerun.

### Classification Is Slow

Local model performance depends on available RAM, CPU and GPU resources.

Close unnecessary applications and check whether Ollama is running correctly.

### Ticket Is Routed to Triage

Check classification confidence and active routing rules.

Low-confidence tickets require manual review unless the critical security override applies.

### Reply Uses a Template

The AI model may be unavailable or the generated draft may have failed validation.

The fallback template is editable and can be reviewed before sending.

### Frontend Cannot Connect to Backend

Check that both servers are running.

Open the backend health endpoint:

http://localhost:5000/api/health

Verify the frontend API URL and backend CORS configuration.

### Port Already in Use

Stop other applications using the configured ports.

If changing ports, update the corresponding backend and frontend environment configuration.

## Uninstallation

1. Stop the backend, frontend and Prisma Studio.
2. Back up database records or configuration files if required.
3. Delete the project directory.

To remove the downloaded AI model:

```bash
ollama rm qwen2.5:7b
```

Only remove the model if it is not used by other applications.

Ollama and Node.js can be uninstalled separately through the operating system if they are no longer required.

## Known Limitations

- The dataset is synthetic and has not been independently validated by native speakers.
- Classification prompts and language refinement were developed using the existing evaluation dataset.
- The fresh classification evaluation contains only 20 samples.
- Urgency classification requires further improvement.
- Model confidence scores are not statistically calibrated.
- Reply evaluation was AI-assisted rather than native-speaker reviewed.
- Automated reply validation cannot guarantee correct grammar, meaning or safety.
- Routing accuracy is an estimate based on recorded corrections.
- Recorded corrections do not automatically retrain the AI model.
- Real email server integration is outside the project scope.
- Replies are stored in the ticket conversation rather than delivered through an external email server.
- Authentication tokens remain valid until expiration; server-side token revocation is not implemented.
- Queue-level access restrictions are not implemented.
- Some dependency vulnerabilities remain unresolved.
- Installation on a separate clean machine has not been independently verified.
- Local inference performance depends on reviewer hardware.
- The application is intended for local demonstration and is not production-ready.

## Documentation

- CHANGELOG.md â€” Development history.
- ACCURACY_REPORT.md â€” Classification evaluation.
- REPLY_VALIDATION.md â€” Multilingual reply evaluation.

## Release

Version: 1.0.0

Developed as part of the Cehpoint AI Engineering Intern practical assessment.

Development period: 30 November to 4 December 2026.
