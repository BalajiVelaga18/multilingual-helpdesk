
require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");

const { PrismaClient } = require("@prisma/client");

const {
  calculateSlaDueAt,
} = require("../src/services/sla");

const prisma = new PrismaClient();

const DATASET_PATH = path.resolve(
  __dirname,
  "../../data/synthetic_tickets.json"
);

const CATEGORY_QUEUES = {
  billing: "Billing",
  technical: "Technical",
  security_incident: "Security",
  account: "Account",
  other: "Other",
};

const LANGUAGES = ["en", "hi", "bn"];

const SCRIPTS = [
  "Latin",
  "Devanagari",
  "Bengali",
];

const URGENCIES = [
  "low",
  "medium",
  "high",
  "critical",
];

function loadDataset() {
  if (!fs.existsSync(DATASET_PATH)) {
    throw new Error(
      `Dataset not found: ${DATASET_PATH}`
    );
  }

  const samples = JSON.parse(
    fs.readFileSync(DATASET_PATH, "utf8")
  );

  if (!Array.isArray(samples)) {
    throw new Error(
      "Sample dataset must be a JSON array."
    );
  }

  if (samples.length !== 600) {
    throw new Error(
      `Expected 600 sample tickets, found ${samples.length}.`
    );
  }

  return samples;
}

function validateSample(sample, index) {
  if (!sample || typeof sample !== "object") {
    throw new Error(
      `Invalid sample at row ${index + 1}.`
    );
  }

  const requiredFields = [
    "subject",
    "message",
    "language",
    "script",
    "category",
    "urgency",
  ];

  for (const field of requiredFields) {
    if (
      typeof sample[field] !== "string" ||
      !sample[field].trim()
    ) {
      throw new Error(
        `Invalid ${field} at row ${index + 1}.`
      );
    }
  }

  if (!LANGUAGES.includes(sample.language)) {
    throw new Error(
      `Invalid language at row ${index + 1}.`
    );
  }

  if (!SCRIPTS.includes(sample.script)) {
    throw new Error(
      `Invalid script at row ${index + 1}.`
    );
  }

  if (
    !Object.hasOwn(
      CATEGORY_QUEUES,
      sample.category
    )
  ) {
    throw new Error(
      `Invalid category at row ${index + 1}.`
    );
  }

  if (!URGENCIES.includes(sample.urgency)) {
    throw new Error(
      `Invalid urgency at row ${index + 1}.`
    );
  }
}

async function main() {
  console.log("Loading labelled sample dataset...");

  const samples = loadDataset();

  // Validate the complete dataset before writing.
  samples.forEach(validateSample);

  console.log(
    `Validated ${samples.length} labelled tickets.`
  );

  // Load queues once instead of querying for every ticket.
  const queues = await prisma.queue.findMany();

  const queueMap = new Map(
    queues.map((queue) => [
      queue.name,
      queue.id,
    ])
  );

  for (const queueName of Object.values(
    CATEGORY_QUEUES
  )) {
    if (!queueMap.has(queueName)) {
      throw new Error(
        `Required queue not found: ${queueName}`
      );
    }
  }

  // Load existing dataset ticket numbers.
  const existingTickets = await prisma.ticket.findMany({
    where: {
      ticketNumber: {
        startsWith: "SAMPLE-",
      },
    },

    select: {
      ticketNumber: true,
    },
  });

  const existingNumbers = new Set(
    existingTickets.map(
      (ticket) => ticket.ticketNumber
    )
  );

  let created = 0;
  let skipped = 0;

  const pendingTickets = [];

  const createdAt = new Date();

  for (let index = 0; index < samples.length; index++) {
    const sample = samples[index];

    const sampleNumber = String(
      index + 1
    ).padStart(3, "0");

    const ticketNumber =
      `SAMPLE-${sampleNumber}`;

    if (existingNumbers.has(ticketNumber)) {
      skipped++;
      continue;
    }

    const queueName =
      CATEGORY_QUEUES[sample.category];

    const queueId = queueMap.get(queueName);

    pendingTickets.push({
      ticketNumber,

      customerName:
        `Sample Customer ${sampleNumber}`,

      customerEmail:
        `sample${sampleNumber}@example.com`,

      subject: sample.subject,

      language: sample.language,
      script: sample.script,
      category: sample.category,
      urgency: sample.urgency,

      // Labels come from the dataset, not model inference.
      confidence: null,

      status: "OPEN",
      source: "DEMO",

      queueId,
      createdAt,

      slaDueAt: calculateSlaDueAt(
        sample.urgency,
        createdAt
      ),

      messages: {
        create: {
          body: sample.message,
          messageType: "CUSTOMER",
          createdAt,
        },
      },

      auditLogs: {
        create: {
          action: "SAMPLE_SEEDED",

          details: JSON.stringify({
            source: "DEMO",

            dataset:
              "synthetic_tickets.json",

            datasetId:
              sample.id ?? sampleNumber,

            languageForm:
              sample.language_form ?? null,

            scenarioGroup:
              sample.scenario_group ?? null,

            queue: queueName,

            description:
              "Pre-labelled synthetic sample ticket. No model inference performed.",
          }),

          createdAt,
        },
      },
    });
  }

  // Insert in batches to reduce database overhead.
  const BATCH_SIZE = 50;

  for (
    let index = 0;
    index < pendingTickets.length;
    index += BATCH_SIZE
  ) {
    const batch = pendingTickets.slice(
      index,
      index + BATCH_SIZE
    );

    await prisma.$transaction(
      batch.map((data) =>
        prisma.ticket.create({ data })
      )
    );

    created += batch.length;

    console.log(
      `Processed ${created + skipped}/${samples.length} sample tickets.`
    );
  }

  const languageSummary = {};

  const categorySummary = {};

  for (const sample of samples) {
    const languageForm =
      sample.language_form ||
      sample.language;

    languageSummary[languageForm] =
      (languageSummary[languageForm] || 0) + 1;

    categorySummary[sample.category] =
      (categorySummary[sample.category] || 0) + 1;
  }

  const totalSeeded = await prisma.ticket.count({
    where: {
      ticketNumber: {
        startsWith: "SAMPLE-",
      },
    },
  });

  console.log("\n===== SAMPLE DATASET SUMMARY =====");

  console.log(
    `Dataset tickets: ${samples.length}`
  );

  console.log(
    `Sample tickets created: ${created}`
  );

  console.log(
    `Existing samples skipped: ${skipped}`
  );

  console.log(
    `Total dataset tickets in database: ${totalSeeded}`
  );

  console.log("LLM calls performed: 0");

  console.log("\nLanguage distribution:");
  console.table(languageSummary);

  console.log("\nCategory distribution:");
  console.table(categorySummary);

  if (totalSeeded !== samples.length) {
    throw new Error(
      "Seeded ticket count does not match the dataset."
    );
  }

  console.log(
    "\nSample dataset seeding completed successfully."
  );
}

main()
  .catch((error) => {
    console.error(
      "Sample seeding failed:",
      error.message
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
