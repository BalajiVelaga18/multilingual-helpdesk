
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
  classifyTicket,
} = require("../services/classification");

const {
  applySecurityOverride,
} = require("../services/routing");

const datasetPath = path.resolve(
  __dirname,
  "../../../data/synthetic_tickets.json"
);

const outputPath = path.resolve(
  __dirname,
  "../../../data/evaluation_results.json"
);

const fields = [
  "language",
  "script",
  "category",
  "urgency",
];

function createStats() {
  return {
    total: 0,
    language: 0,
    script: 0,
    category: 0,
    urgency: 0,
  };
}

function updateStats(stats, expected, predicted) {
  stats.total++;

  for (const field of fields) {
    if (expected[field] === predicted[field]) {
      stats[field]++;
    }
  }
}

function calculateAccuracy(stats) {
  const result = {
    samples: stats.total,
  };

  for (const field of fields) {
    result[field] =
      ((stats[field] / stats.total) * 100).toFixed(2) + "%";
  }

  return result;
}

async function evaluate() {
  const dataset = JSON.parse(
    fs.readFileSync(datasetPath, "utf8")
  );

  if (!Array.isArray(dataset) || dataset.length !== 600) {
    throw new Error("Expected a dataset of 600 tickets.");
  }

  const overall = createStats();
  const perLanguage = {};
  const results = [];

  let failures = 0;
  const start = Date.now();

  console.log(`Evaluating ${dataset.length} tickets...\n`);

  for (let i = 0; i < dataset.length; i++) {
    const ticket = dataset[i];

    const prediction = await classifyTicket(
      ticket.subject,
      ticket.message
    );

    if (prediction.confidence === 0) {
      failures++;
    }

    const predicted = applySecurityOverride(
      prediction,
      `${ticket.subject}\n${ticket.message}`
    );

    const group = ticket.language_form;

    if (!perLanguage[group]) {
      perLanguage[group] = createStats();
    }

    updateStats(overall, ticket, predicted);

    updateStats(
      perLanguage[group],
      ticket,
      predicted
    );

    results.push({
      id: ticket.id,
      languageForm: group,
      expected: {
        language: ticket.language,
        script: ticket.script,
        category: ticket.category,
        urgency: ticket.urgency,
      },
      prediction,
      predicted,
    });

    console.log(
      `[${i + 1}/${dataset.length}] ` +
      `${ticket.id} | ${group} | ` +
      `Language: ${
        ticket.language === predicted.language
          ? "Correct"
          : "Wrong"
      } | Category: ${
        ticket.category === predicted.category
          ? "Correct"
          : "Wrong"
      } | Urgency: ${
        ticket.urgency === predicted.urgency
          ? "Correct"
          : "Wrong"
      }`
    );
  }

  const summary = {};

  for (const [group, stats] of Object.entries(perLanguage)) {
    summary[group] = calculateAccuracy(stats);
  }

  summary.Overall = calculateAccuracy(overall);

  const elapsedMinutes =
    ((Date.now() - start) / 60000).toFixed(2);

  console.log("\nCLASSIFICATION ACCURACY\n");

  console.table(summary);

  console.log("Zero-confidence predictions:", failures);
  console.log("Execution time:", elapsedMinutes, "minutes");

  fs.writeFileSync(
    outputPath,
    JSON.stringify(
      {
        model: process.env.OLLAMA_MODEL || "qwen2.5:7b",
        evaluatedAt: new Date().toISOString(),
        totalTickets: dataset.length,
        zeroConfidencePredictions: failures,
        elapsedMinutes,
        summary,
        results,
      },
      null,
      2
    ),
    "utf8"
  );

  console.log("\nResults saved to:", outputPath);
}

evaluate().catch((error) => {
  console.error("Evaluation failed:", error);
  process.exitCode = 1;
});
