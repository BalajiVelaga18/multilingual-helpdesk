
const prisma = require("../db");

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

async function getQueue(name) {
  const queue = await prisma.queue.findUnique({
    where: { name },
  });

  if (!queue) {
    throw new Error(`${name} queue not found. Run seeding.`);
  }

  return queue;
}

async function routeTicket(classification) {
  const {
    category,
    urgency,
    language,
    confidence,
  } = classification;

  // Priority 1: Critical security incidents
  if (
    category === "security_incident" &&
    urgency === "critical"
  ) {
    return getQueue("Security");
  }

  // Priority 2: Low-confidence classification
  const threshold = Number(
    process.env.ROUTING_MIN_CONFIDENCE || 0.75
  );

  if (confidence < threshold) {
    return getQueue("Triage");
  }

  // Priority 3: Configurable routing rules
  const rules = await prisma.routingRule.findMany({
    where: { isActive: true },
    orderBy: [
      { priority: "desc" },
      { id: "asc" },
    ],
    include: { queue: true },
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

  // Priority 4: No matching rule
  return getQueue("Triage");
}

module.exports = {
  routeTicket,
  applySecurityOverride,
};
