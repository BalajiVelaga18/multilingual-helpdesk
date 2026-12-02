
# Changelog

## Day 3 – 2 December 2026

### Added
- Agent workspace with ticket details and conversation history.
- Agent replies and internal notes.
- Ticket status management with reopening support.
- First-response SLA deadlines based on ticket urgency.
- Live SLA countdown and breach indicators.
- Multilingual AI-generated reply drafts using Ollama.
- Manual editing of AI replies before sending.
- First-response and resolution time tracking.
- Reports and analytics dashboard.
- Ticket activity history with agent names and timestamps.
- Rerouting history with correction reasons and changed values.

### Improved
- Agent dashboard with individual ticket navigation.
- Hinglish reply generation through prompt improvements.
- Audit logging for replies, notes and status changes.
- Automatic dashboard refresh after ticket updates.

### Tested
- Ticket details and conversation history.
- AI reply generation and manual editing.
- Agent replies and internal notes.
- Ticket status updates.
- SLA countdown, compliance and breach detection.
- Activity history and audit logs.
- Reports and analytics.
- End-to-end ticket submission and resolution workflow.

### Known Limitations
- Authentication and role-based access are pending.
- AI-generated replies require agent review.
- Multilingual reply quality requires further validation.
- Routing accuracy is estimated from recorded agent reroutes.
- Replies are stored locally rather than delivered by email.
- SLA deadlines remain fixed after urgency corrections.

### Next
- User authentication and role-based access.
- One-command installation and database seeding.
- Input validation and rate limiting.
- Automated language detection, routing and SLA tests.
- Further improvement of Hinglish language detection.

---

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
- Improved classification prompts using evaluation results.

### Tested
- Multilingual classification across all five language forms.
- Low-confidence routing to Triage.
- High-confidence billing ticket routing.
- Critical security routing regardless of confidence.
- Dynamic routing rule modifications.
- Agent corrections and manual rerouting.
- Full classification evaluation on 600 synthetic tickets.

### Evaluation Results

| Metric | Baseline | Improved |
|---|---:|---:|
| Language accuracy | 99.50% | 96.17% |
| Script accuracy | 100% | 100% |
| Category accuracy | 81% | 92% |
| Urgency accuracy | 51.67% | 73.33% |

### Known Limitations
- Hinglish language detection accuracy is 80.83% and needs improvement.
- Agent corrections currently use a temporary development agent.
- AI confidence scores are not calibrated probabilities.
- Evaluation uses a synthetic development dataset that requires further linguistic validation.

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
