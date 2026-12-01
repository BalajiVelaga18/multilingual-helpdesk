require("dotenv").config();

const { routeTicket } = require("../services/routing");
const prisma = require("../db");

async function test() {
  const cases = [
    {
      name: "Low-confidence billing",
      language: "en",
      category: "billing",
      urgency: "medium",
      confidence: 0.35,
      expected: "Triage",
    },
    {
      name: "High-confidence billing",
      language: "en",
      category: "billing",
      urgency: "medium",
      confidence: 0.95,
      expected: "Billing",
    },
    {
      name: "Low-confidence critical security",
      language: "hi",
      category: "security_incident",
      urgency: "critical",
      confidence: 0.30,
      expected: "Security",
    },
  ];

  for (const item of cases) {
    const { name, expected, ...classification } = item;

    const queue = await routeTicket(classification);

    console.log({
      test: name,
      expected,
      actual: queue.name,
      result: queue.name === expected ? "PASS" : "FAIL",
    });
  }
}

test()
  .catch(console.error)
  .finally(() => prisma.$disconnect());