
const { test } = require("node:test");
const assert = require("node:assert/strict");

const settings = require("../src/config/settings");

const {
  routeTicket,
  applySecurityOverride,
} = require("../src/services/routing");

const queues = {
  Billing: { id: 1, name: "Billing" },
  Technical: { id: 2, name: "Technical" },
  Security: { id: 3, name: "Security" },
  Account: { id: 4, name: "Account" },
  Other: { id: 5, name: "Other" },
  Triage: { id: 6, name: "Triage" },
};

const prediction = {
  language: "en",
  script: "Latin",
  category: "billing",
  urgency: "medium",
  confidence: 0.95,
};

// Fake database for isolated testing
function mockDatabase(rules = []) {
  return {
    queue: {
      findUnique: async ({ where }) =>
        queues[where.name] || null,
    },

    routingRule: {
      findMany: async () =>
        rules
          .filter((rule) => rule.isActive)
          .sort(
            (a, b) =>
              b.priority - a.priority ||
              a.id - b.id
          ),
    },
  };
}

function createRule(overrides = {}) {
  return {
    id: 1,
    category: "billing",
    urgency: null,
    language: null,
    minConfidence: 0.75,
    priority: 10,
    isActive: true,
    queue: queues.Billing,
    ...overrides,
  };
}

test("Hacked account triggers security override", () => {
  const result = applySecurityOverride(
    prediction,
    "Someone hacked my account."
  );

  assert.equal(result.category, "security_incident");
  assert.equal(result.urgency, "critical");
});

test("Ransomware triggers security override", () => {
  const result = applySecurityOverride(
    prediction,
    "Our system has ransomware."
  );

  assert.equal(result.category, "security_incident");
  assert.equal(result.urgency, "critical");
});

test("Hindi hacking triggers security override", () => {
  const result = applySecurityOverride(
    prediction,
    "मेरा अकाउंट हैक हो गया है।"
  );

  assert.equal(result.category, "security_incident");
  assert.equal(result.urgency, "critical");
});

test("Bangla hacking triggers security override", () => {
  const result = applySecurityOverride(
    prediction,
    "আমার অ্যাকাউন্ট হ্যাক হয়েছে।"
  );

  assert.equal(result.category, "security_incident");
  assert.equal(result.urgency, "critical");
});

test("Normal billing ticket remains unchanged", () => {
  const result = applySecurityOverride(
    prediction,
    "Please send my invoice."
  );

  assert.deepEqual(result, prediction);
});

test("Low confidence routes to Triage", async () => {
  const db = mockDatabase([createRule()]);

  const queue = await routeTicket(
    {
      ...prediction,
      confidence: 0.2,
    },
    db
  );

  assert.equal(queue.name, "Triage");
});

test("Critical security bypasses confidence threshold", async () => {
  const db = mockDatabase();

  const queue = await routeTicket(
    {
      ...prediction,
      category: "security_incident",
      urgency: "critical",
      confidence: 0.1,
    },
    db
  );

  assert.equal(queue.name, "Security");
});

test("Billing ticket follows matching rule", async () => {
  const db = mockDatabase([createRule()]);

  const queue = await routeTicket(prediction, db);

  assert.equal(queue.name, "Billing");
});

test("No matching rule routes to Triage", async () => {
  const db = mockDatabase([createRule()]);

  const queue = await routeTicket(
    {
      ...prediction,
      category: "technical",
    },
    db
  );

  assert.equal(queue.name, "Triage");
});

test("Disabled routing rule is ignored", async () => {
  const db = mockDatabase([
    createRule({ isActive: false }),
  ]);

  const queue = await routeTicket(prediction, db);

  assert.equal(queue.name, "Triage");
});

test("Higher priority routing rule wins", async () => {
  const db = mockDatabase([
    createRule(),

    createRule({
      id: 2,
      priority: 20,
      queue: queues.Triage,
    }),
  ]);

  const queue = await routeTicket(prediction, db);

  assert.equal(queue.name, "Triage");
});

test("Language-specific routing rule works", async () => {
  const db = mockDatabase([
    createRule({
      language: "hi",
      queue: queues.Billing,
    }),
  ]);

  const queue = await routeTicket(
    {
      ...prediction,
      language: "hi",
    },
    db
  );

  assert.equal(queue.name, "Billing");

  // English must not match the Hindi-specific rule
  const englishQueue = await routeTicket(
    prediction,
    db
  );

  assert.equal(englishQueue.name, "Triage");
});

test("Rule confidence threshold is enforced", async () => {
  const db = mockDatabase([
    createRule({
      minConfidence: 0.99,
    }),
  ]);

  const queue = await routeTicket(prediction, db);

  assert.equal(queue.name, "Triage");
});

test("Global confidence threshold boundary", async () => {
  const db = mockDatabase([
    createRule({
      minConfidence: settings.routing.minConfidence,
    }),
  ]);

  const queue = await routeTicket(
    {
      ...prediction,
      confidence: settings.routing.minConfidence,
    },
    db
  );

  assert.equal(queue.name, "Billing");
});
