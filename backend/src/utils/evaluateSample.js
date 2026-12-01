
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
  classifyTicket,
} = require("../services/classification");

const {
  applySecurityOverride,
} = require("../services/routing");

const datasetPath = path.join(
  __dirname,
  "../../../data/synthetic_tickets.json"
);

const baselinePath = path.join(
  __dirname,
  "../../../data/evaluation_baseline.json"
);

const outputPath = path.join(
  __dirname,
  "../../../data/evaluation_sample.json"
);

const dataset = JSON.parse(
  fs.readFileSync(datasetPath, "utf8")
);

const baseline = JSON.parse(
  fs.readFileSync(baselinePath, "utf8")
);

const baselineMap = new Map(
  baseline.results.map((ticket) => [
    ticket.id,
    ticket.predicted,
  ])
);

const fields = [
  "language",
  "script",
  "category",
  "urgency",
];

// Fixed seed for reproducible sampling.
let seed = 42;

function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [result[i], result[j]] = [
      result[j],
      result[i],
    ];
  }

  return result;
}

// Group tickets by language form and category.
const groups = {};

for (const ticket of dataset) {
  const key = `${ticket.language_form}:${ticket.category}`;

  if (!groups[key]) {
    groups[key] = [];
  }

  groups[key].push(ticket);
}

// Select two tickets from each group.
const samples = Object.values(groups).flatMap(
  (group) => shuffle(group).slice(0, 2)
);

async function evaluate() {
  const start = Date.now();

  const results = [];

  const oldCorrect = {
    language: 0,
    script: 0,
    category: 0,
    urgency: 0,
  };

  const newCorrect = {
    language: 0,
    script: 0,
    category: 0,
    urgency: 0,
  };

  let zeroConfidence = 0;

  console.log(
    `Evaluating ${samples.length} tickets...\n`
  );

  for (let i = 0; i < samples.length; i++) {
    const ticket = samples[i];

    const expected = {
      language: ticket.language,
      script: ticket.script,
      category: ticket.category,
      urgency: ticket.urgency,
    };

    const oldPrediction = baselineMap.get(ticket.id);

    if (!oldPrediction) {
      throw new Error(
        `Missing baseline for ${ticket.id}`
      );
    }

    const prediction = await classifyTicket(
      ticket.subject,
      ticket.message
    );

    const predicted = applySecurityOverride(
      prediction,
      `${ticket.subject}\n${ticket.message}`
    );

    if (predicted.confidence === 0) {
      zeroConfidence++;
    }

    for (const field of fields) {
      if (oldPrediction[field] === expected[field]) {
        oldCorrect[field]++;
      }

      if (predicted[field] === expected[field]) {
        newCorrect[field]++;
      }
    }

    results.push({
      id: ticket.id,
      languageForm: ticket.language_form,
      expected,
      oldPrediction,
      predicted,
    });

    console.log(
      `[${i + 1}/${samples.length}] ${ticket.id}` +
      ` | ${ticket.language_form}` +
      ` | Category: ${
        predicted.category === expected.category
          ? "Correct"
          : "Wrong"
      }` +
      ` | Urgency: ${
        predicted.urgency === expected.urgency
          ? "Correct"
          : "Wrong"
      }`
    );
  }

  const summary = fields.map((field) => {
    const oldAccuracy =
      (oldCorrect[field] / samples.length) * 100;

    const newAccuracy =
      (newCorrect[field] / samples.length) * 100;

    return {
      metric: field,
      baseline: `${oldAccuracy.toFixed(2)}%`,
      improved: `${newAccuracy.toFixed(2)}%`,
      change: `${(newAccuracy - oldAccuracy).toFixed(2)} pp`,
    };
  });

  console.log("\nBASELINE VS IMPROVED");
  console.table(summary);

  console.log(
    "Zero-confidence predictions:",
    zeroConfidence
  );

  console.log(
    "Execution time:",
    ((Date.now() - start) / 60000).toFixed(2),
    "minutes"
  );

  fs.writeFileSync(
    outputPath,
    JSON.stringify(
      {
        totalSamples: samples.length,
        zeroConfidence,
        summary,
        results,
      },
      null,
      2
    )
  );

  console.log("\nResults saved:", outputPath);
}

evaluate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
