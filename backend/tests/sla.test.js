const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
  calculateSlaDueAt,
  getSlaStatus,
} = require("../src/services/sla");

const createdAt = new Date(
  "2026-12-03T10:00:00.000Z"
);

test("Critical SLA is 15 minutes", () => {
  const due = calculateSlaDueAt(
    "critical",
    createdAt
  );

  assert.equal(
    due.toISOString(),
    "2026-12-03T10:15:00.000Z"
  );
});

test("High SLA is 60 minutes", () => {
  const due = calculateSlaDueAt(
    "high",
    createdAt
  );

  assert.equal(
    due.toISOString(),
    "2026-12-03T11:00:00.000Z"
  );
});

test("Medium SLA is four hours", () => {
  const due = calculateSlaDueAt(
    "medium",
    createdAt
  );

  assert.equal(
    due.toISOString(),
    "2026-12-03T14:00:00.000Z"
  );
});

test("Low SLA is 24 hours", () => {
  const due = calculateSlaDueAt(
    "low",
    createdAt
  );

  assert.equal(
    due.toISOString(),
    "2026-12-04T10:00:00.000Z"
  );
});

test("Unknown urgency defaults to medium", () => {
  assert.equal(
    calculateSlaDueAt(null, createdAt).getTime(),
    calculateSlaDueAt(
      "medium",
      createdAt
    ).getTime()
  );
});

const slaDueAt = new Date(
  "2026-12-03T10:15:00.000Z"
);

test("SLA pending before deadline", () => {
  const status = getSlaStatus(
    {
      slaDueAt,
      firstResponseAt: null,
    },
    new Date("2026-12-03T10:10:00.000Z")
  );

  assert.equal(status, "PENDING");
});

test("SLA breached after deadline", () => {
  const status = getSlaStatus(
    {
      slaDueAt,
      firstResponseAt: null,
    },
    new Date("2026-12-03T10:16:00.000Z")
  );

  assert.equal(status, "BREACHED");
});

test("SLA met when response is on time", () => {
  const status = getSlaStatus({
    slaDueAt,
    firstResponseAt: new Date(
      "2026-12-03T10:12:00.000Z"
    ),
  });

  assert.equal(status, "MET");
});

test("SLA breached when response is late", () => {
  const status = getSlaStatus({
    slaDueAt,
    firstResponseAt: new Date(
      "2026-12-03T10:20:00.000Z"
    ),
  });

  assert.equal(status, "BREACHED");
});

test("Response exactly at deadline meets SLA", () => {
  const status = getSlaStatus({
    slaDueAt,
    firstResponseAt: slaDueAt,
  });

  assert.equal(status, "MET");
});

test("Missing SLA deadline returns NOT_SET", () => {
  assert.equal(
    getSlaStatus({
      slaDueAt: null,
      firstResponseAt: null,
    }),
    "NOT_SET"
  );
});