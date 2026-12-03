
## Day 4 – 3 December 2026

### Added
- JWT-based authentication for administrators and support agents.
- Password hashing using bcrypt.
- Role-based authorization for protected API endpoints.
- Login page, logout functionality and protected frontend routes.
- API rate limiting and login attempt restrictions.
- Security headers using Helmet.
- Email-style JSON ticket import with validation and individual import results.
- Centralized configuration for AI model endpoints, routing and SLA settings.
- Roman Hindi language refinement to improve Hinglish detection.
- 45 automated tests covering classification, language detection, routing and SLA tracking.
- Fresh multilingual evaluation using 20 newly written tickets.
- One-command installation using `node setup.js`.
- Automatic environment configuration and secure credential generation.
- Default administrator and support agent accounts.
- 10 multilingual demonstration tickets.
- Backend and frontend environment configuration templates.

### Improved
- Replaced the temporary development agent with authenticated user identities.
- Restricted routing rule management, ticket imports and reports to administrators.
- Improved input validation and API security.
- Improved Hinglish language detection using grammatical markers.
- Refactored the routing service to support dependency injection for testing.
- Updated database seeding to preserve existing accounts and passwords.
- Prevented duplicate demonstration tickets during repeated seeding.
- Preserved existing environment files and default routing rules during setup.
- Updated README with installation, configuration, usage, testing, troubleshooting and uninstallation instructions.

### Tested
- Administrator and agent authentication.
- Role-based frontend navigation and protected routes.
- Email-style JSON ticket import.
- Multilingual classification after language refinement.
- Language detection and classification validation.
- Critical security incident routing.
- Low-confidence routing to Triage.
- Routing rule priorities and confidence thresholds.
- SLA deadline calculation and compliance tracking.
- One-command installation on the development laptop.
- Database migrations and sample data seeding.
- Frontend production build.
- Ollama connectivity and model availability.
- Backend and frontend dependency security audits.

### Automated Test Results

| Test Group | Passed | Failed |
|---|---:|---:|
| Classification and language detection | 20 | 0 |
| Security overrides | 5 | 0 |
| Queue routing | 9 | 0 |
| SLA tracking | 11 | 0 |
| Total | 45 | 0 |

### Language Detection Improvement

Offline evaluation using saved predictions from the 600-ticket dataset:

| Language | Before Refinement | After Refinement |
|---|---:|---:|
| English | 100% | 100% |
| Hindi | 100% | 100% |
| Bangla | 100% | 100% |
| Hinglish | 80.83% | 100% |
| Banglish | 100% | 100% |
| Overall | 96.17% | 100% |

The language refinement was evaluated using existing predictions rather than rerunning the complete dataset.

### Fresh Evaluation Results

| Language | Samples | Language Accuracy | Script Accuracy | Category Accuracy |
|---|---:|---:|---:|---:|
| English | 4 | 100% | 100% | 100% |
| Hindi | 4 | 100% | 100% | 100% |
| Bangla | 4 | 100% | 100% | 100% |
| Hinglish | 4 | 100% | 100% | 100% |
| Banglish | 4 | 100% | 100% | 100% |
| Overall | 20 | 100% | 100% | 100% |

All 20 fresh samples passed language, script and category classification. Urgency was not measured in this evaluation.

### Installation Results
- All 12 setup steps completed successfully.
- Installation completed in approximately 2 minutes on the development laptop.
- Six support queues and five default routing rules were available.
- Existing administrator and agent accounts were preserved.
- 10 demonstration tickets were created.
- All 45 automated tests passed.
- Frontend production build completed successfully.
- Ollama and Qwen2.5 7B were detected successfully.

### Known Limitations
- The dataset is synthetic and requires further linguistic validation.
- Language refinement was developed using the existing evaluation dataset.
- Fresh evaluation contains only 20 samples.
- AI-generated replies require human review.
- AI confidence scores are not statistically calibrated.
- Urgency classification requires further improvement.
- Clean-machine installation testing is pending.
- Backend dependency audit reported six vulnerabilities, including four high-severity findings remaining in the production dependency audit.
- Prisma 6.19.3 is retained to avoid an untested major-version migration before submission.
- The application is intended for local demonstration and is not production-ready.

### Next
- Validate 20 AI-generated replies with a Hindi or Bangla speaker.
- Fix language quality issues identified during validation.
- Test installation in a clean environment.
- Verify installation and troubleshooting documentation.
- Perform final end-to-end application testing.
- Prepare a versioned release ZIP.
- Record a 5–8 minute demonstration video.
- Upload final deliverables to Google Drive.

---
