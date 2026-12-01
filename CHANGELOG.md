# Changelog

## Day 2 – 1 December 2026

### Added
- Local LLM integration using Ollama and Qwen2.5 7B.
- Language detection supporting English, Hindi, Bangla, Hinglish and Banglish.
- Unicode-based script detection.
- AI-powered category and urgency classification with confidence scores.
- Automatic ticket routing based on configurable routing rules.
- Low-confidence ticket routing to the Triage queue.
- Priority routing for critical security incidents.
- Admin interface for editing routing rules.
- Agent classification corrections and manual ticket rerouting.
- Correction history and audit logging.
- Automated classification accuracy evaluation for 600 labelled synthetic tickets.

### Improved
- Integrated AI classification into the ticket submission workflow.
- Updated agent dashboard with classification labels and correction forms.
- Added input validation and classification fallback handling.
- Updated navigation with access to routing rules.

### Tested
- Multilingual classification across all five language forms.
- Low-confidence routing to Triage.
- High-confidence billing ticket routing.
- Critical security routing regardless of confidence.
- Dynamic routing rule modifications.
- Agent corrections and manual rerouting.

### Known Limitations
- Classification accuracy evaluation is in progress.
- Agent corrections currently use a temporary development agent.
- AI confidence scores are not calibrated probabilities.
- Synthetic dataset requires further linguistic validation.

### Next
- Ticket conversation threads.
- Internal agent notes.
- Ticket status management.
- SLA tracking and timers.
- AI-generated multilingual reply drafts.
- Reports and analytics dashboard.

---

## Day 1 – 30 November 2026

### Added
- Project structure and environment configuration.
- Prisma and SQLite integration with seven database models.
- Six default support queues.
- 600 labelled synthetic multilingual tickets.
- Ticket submission and retrieval APIs.
- Customer submission portal.
- Agent dashboard with queue filtering and statistics.
- Default Triage routing and audit logging.
- GitHub repository setup.

### Next
- AI classification.
- Intelligent ticket routing.
- Classification accuracy evaluation.