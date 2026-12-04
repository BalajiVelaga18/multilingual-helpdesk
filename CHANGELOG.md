
# Changelog

Development history of the Multilingual AI Helpdesk.

## Version 1.0.0 — 4 December 2026

Initial release prepared for the Cehpoint AI Engineering Intern practical assessment.

The application supports multilingual ticket intake, AI classification, configurable routing, agent workflows, editable reply generation, SLA tracking, reporting and automated installation.

## Day 1 — 30 November 2026

### Added

- Initialized the React frontend and Node.js backend.
- Configured SQLite with Prisma ORM.
- Designed database models for users, queues, tickets, messages, routing rules, corrections and audit logs.
- Generated 600 labelled synthetic support tickets.
- Included English, Hindi, Bangla, Hinglish and Banglish.
- Created six support queues.
- Implemented the public ticket submission form.
- Added unique ticket number generation.
- Created initial ticket listing and queue views.

### Tested

- Database connectivity.
- Database migrations.
- Ticket creation.
- Ticket number generation.
- Frontend and backend integration.
- Initial queue assignment.

## Day 2 — 1 December 2026

### Added

- Local AI integration using Ollama and Qwen2.5 7B.
- Automatic language and script detection.
- Category and urgency classification.
- Classification confidence scores.
- Configurable routing rules.
- Low-confidence Triage queue.
- Critical security incident override.
- Administrator routing rule editor.
- Agent classification correction workflow.
- Ticket rerouting and correction reasons.
- Correction records and audit history.
- Classification evaluation scripts.

### Improved

- Classification prompts using observed evaluation errors.
- Category and urgency classification performance.
- Classification output validation.
- Routing rule matching and priority handling.

### Evaluation Results

| Metric | Baseline | Improved Prompt |
|---|---:|---:|
| Language | 99.50% | 96.17% |
| Script | 100% | 100% |
| Category | 81.00% | 92.00% |
| Urgency | 51.67% | 73.33% |

The improved prompt increased category and urgency accuracy but reduced Hinglish language detection accuracy.

## Day 3 — 2 December 2026

### Added

- Agent workspace with queue filtering.
- Ticket conversation history.
- Internal support notes.
- Ticket status management.
- First-response timestamps.
- Resolution timestamps.
- Urgency-based SLA deadlines.
- Live SLA countdown.
- Multilingual AI reply generation.
- Editable reply drafts.
- Ticket activity history.
- Administrator reports page.
- Language, category and queue distribution reports.
- Correction-based routing accuracy estimates.
- Average response and resolution times.
- SLA compliance reporting.

### Tested

- Ticket conversation workflow.
- AI reply generation and editing.
- Internal note creation.
- Ticket status updates.
- SLA tracking.
- Activity history.
- Reports and correction statistics.

## Day 4 — 3 December 2026

### Added

- JWT authentication for administrators and support agents.
- Password hashing using bcrypt.
- Role-based authorization.
- Login and logout functionality.
- Protected frontend routes.
- API and login rate limiting.
- Helmet security headers.
- Email-style JSON ticket import.
- Individual import validation results.
- Centralized AI, routing and SLA configuration.
- Roman Hindi language refinement.
- 45 automated tests.
- Fresh multilingual evaluation using 20 tickets.
- One-command installation using node setup.js.
- Automatic environment configuration.
- Secure credential generation.
- Default staff accounts.
- Ten initial demonstration tickets.
- Backend and frontend environment templates.

### Improved

- Replaced temporary development identities with authenticated users.
- Restricted routing rules, imports and reports to administrators.
- Improved API input validation.
- Refactored routing logic to support dependency injection in tests.
- Preserved existing accounts, passwords and environment files during setup.
- Prevented duplicate sample tickets.
- Updated installation and troubleshooting documentation.

### Automated Test Results

| Test Group | Passed | Failed |
|---|---:|---:|
| Classification and language detection | 20 | 0 |
| Security overrides | 5 | 0 |
| Queue routing | 9 | 0 |
| SLA tracking | 11 | 0 |
| Total | 45 | 0 |

### Evaluation Results

- Full evaluation language accuracy: 96.17%.
- Offline language refinement accuracy: 100%.
- Hinglish language accuracy improved from 80.83% to 100% through offline refinement.
- Fresh evaluation: 20/20 correct language, script and category predictions.
- Urgency was not measured in the fresh evaluation.

The language refinement evaluation reused saved model predictions rather than rerunning the complete dataset.

### Installation Results

- All 12 setup steps completed.
- Installation took approximately two minutes on the development laptop.
- Database migrations completed successfully.
- All 45 automated tests passed.
- Frontend production build succeeded.
- Ollama and Qwen2.5 7B were detected.

## Day 5 — 4 December 2026

### Added

- Multilingual reply evaluation covering 20 scenarios.
- Language-specific reply validation.
- Automatic regeneration of invalid drafts.
- Category-specific reply guidance.
- Multilingual fallback reply templates.
- AI and template draft source indicators.
- Full 600-ticket database seeding.
- Dataset validation before seeding.
- Batched sample insertion.
- Sample distribution summaries.

### Improved

- Public and authenticated navigation.
- Role-specific navigation links.
- Reply tone, formatting and language consistency.
- Safety instructions for security-related replies.
- Handling of incomplete and invalid model responses.
- Reply availability when Ollama is unavailable.
- Installation summary and sample dataset loading.
- Separation of pre-labelled sample tickets from live routing accuracy calculations.

### Reply Evaluation Results

- 20 multilingual scenarios evaluated.
- Final evaluation generated 19 LLM drafts and one fallback template.
- All 20 scenarios produced an available draft.
- LLM draft generation rate: 95%.
- Draft availability rate: 100%.
- Simulated model outage produced fallback drafts for all five tested Banglish scenarios.

Reply evaluation was AI-assisted. Native-speaker review was not completed within the assessment timeframe.

### Clean-Directory Installation

- Created a fresh project copy without environment files, installed dependencies or an existing database.
- Ran all 12 setup steps successfully.
- Generated fresh credentials.
- Applied database migrations.
- Created six queues, two staff accounts and five routing rules.
- Passed all 45 automated tests.
- Completed the frontend production build.
- Verified Ollama connectivity.
- Installation completed in approximately 1.31 minutes.

This test used the earlier ten-ticket seed version on the development laptop with prerequisites already installed.

### Dataset Seeding Results

- Validated all 600 labelled tickets.
- Successfully inserted all 600 tickets.
- Loaded 120 tickets for each language form.
- Loaded 120 tickets for each category.
- Performed zero LLM calls during seeding.
- Repeated seeding skipped all 600 existing records.
- No duplicate sample tickets were created.

### Final Functional Verification

The following workflows were verified during development and final manual testing:

- Customer ticket submission.
- Automatic classification and routing.
- Critical security incident handling.
- Administrator and agent authentication.
- Role-based restrictions.
- Agent workspace and queue filtering.
- Editable AI-generated replies.
- Internal notes and ticket status updates.
- Manual rerouting and correction history.
- Routing accuracy reporting.
- JSON ticket import.
- Editable routing rules.
- Sample dataset loading.

### Documentation

- Updated README for the initial release.
- Consolidated the complete development history.
- Prepared a classification accuracy report.
- Prepared a multilingual reply validation report.
- Documented installation requirements and known limitations.

### Known Limitations

- Native-speaker linguistic validation remains incomplete.
- The synthetic dataset is not an independent real-world benchmark.
- Urgency classification requires further improvement.
- Model confidence scores are not statistically calibrated.
- AI-generated replies require agent review.
- Routing accuracy is estimated from recorded corrections.
- Initial model download and local inference depend on network speed and hardware.
- Separate clean-machine installation has not been independently verified.
- Final release ZIP installation testing remains to be recorded.
- Backend dependency audit findings remain unresolved.
- The application is not intended for production deployment without further security and reliability testing.

### Final Release Installation Verification

- Created the versioned v1.0.0 release ZIP from committed source code.
- Extracted the release into a fresh installation directory.
- Verified that private environment files, installed dependencies and the local database were excluded.
- Successfully generated new environment files and random staff credentials.
- Applied both Prisma database migrations.
- Created six support queues, two staff accounts and five default routing rules.
- Successfully loaded all 600 labelled sample tickets.
- Verified balanced language and category distributions.
- Completed sample seeding without performing any LLM calls.
- Passed all 45 automated tests.
- Successfully completed the frontend production build.
- Verified Ollama connectivity and Qwen2.5 7B model availability.
- Completed all 12 setup stages in 1.70 minutes (102 seconds).

The installation was performed in a fresh directory on the development laptop using the release ZIP and documented setup instructions.

Node.js, Ollama and the required AI model were already installed. Prerequisite installation and model download times were excluded.

Installation on a separate physical machine has not been independently verified.

The backend dependency audit reported six unresolved vulnerabilities, while the frontend reported zero vulnerabilities.
