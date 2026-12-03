const settings = require("../config/settings");

const SLA_MINUTES = settings.sla;

function calculateSlaDueAt(
  urgency,
  createdAt = new Date()
) {
  const minutes =
    SLA_MINUTES[urgency] ?? SLA_MINUTES.medium;

  return new Date(
    new Date(createdAt).getTime() +
      minutes * 60 * 1000
  );
}

function getSlaStatus(ticket, now = new Date()) {
  if (!ticket.slaDueAt) {
    return "NOT_SET";
  }

  const deadline =
    new Date(ticket.slaDueAt).getTime();

  if (ticket.firstResponseAt) {
    return new Date(ticket.firstResponseAt).getTime() <= deadline
      ? "MET"
      : "BREACHED";
  }

  return now.getTime() > deadline
    ? "BREACHED"
    : "PENDING";
}

module.exports = {
  SLA_MINUTES,
  calculateSlaDueAt,
  getSlaStatus,
};