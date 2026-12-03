
const prisma = require("../db");
const settings = require("../config/settings");

const SECURITY_PATTERN =
  /\b(hack(?:ed|ing)?|ransomware|unauthorized access|account takeover)\b|हैक|रैनसमवेयर|হ্যাক|র‍্যানসমওয়্যার/iu;

function applySecurityOverride(classification, text) {
  if (SECURITY_PATTERN.test(text)) {
    return {
      ...classification,
      category: "security_incident",
      urgency: "critical",
    };
  }

  return classification;
}

async function getQueue(name, db = prisma) {
  const queue = await db.queue.findUnique({
    where: { name },
  });

  if (!queue) {
    throw new Error(
      `${name} queue not found. Run seeding.`
    );
  }

  return queue;
}

async function routeTicket(classification, db = prisma) {
  const {
    category,
    urgency,
    language,
    confidence,
  } = classification;

  // Critical security incidents
  if (
    category === "security_incident" &&
    urgency === "critical"
  ) {
    return getQueue("Security", db);
  }

  // Low-confidence classification
  const threshold = settings.routing.minConfidence;

  if (confidence < threshold) {
    return getQueue("Triage", db);
  }

  // Configurable routing rules
  const rules = await db.routingRule.findMany({
    where: {
      isActive: true,
    },

    orderBy: [
      { priority: "desc" },
      { id: "asc" },
    ],

    include: {
      queue: true,
    },
  });

  for (const rule of rules) {
    const matches =
      (!rule.category || rule.category === category) &&
      (!rule.urgency || rule.urgency === urgency) &&
      (!rule.language || rule.language === language) &&
      confidence >= rule.minConfidence;

    if (matches) {
      return rule.queue;
    }
  }

  return getQueue("Triage", db);
}

module.exports = {
  routeTicket,
  applySecurityOverride,
};
