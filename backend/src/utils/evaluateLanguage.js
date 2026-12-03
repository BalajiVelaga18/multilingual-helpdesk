const fs = require("fs");
const path = require("path");

const {
  refineLanguage,
} = require("../services/languageDetection");

const dataPath = path.resolve(
  __dirname,
  "../../../data"
);

const dataset = JSON.parse(
  fs.readFileSync(
    path.join(dataPath, "synthetic_tickets.json"),
    "utf8"
  )
);

const evaluation = JSON.parse(
  fs.readFileSync(
    path.join(dataPath, "evaluation_results.json"),
    "utf8"
  )
);

const ticketMap = new Map(
  dataset.map((ticket) => [ticket.id, ticket])
);

const stats = {};

for (const result of evaluation.results) {
  const ticket = ticketMap.get(result.id);

  if (!ticket) {
    throw new Error(`Missing ticket: ${result.id}`);
  }

  const group = result.languageForm;

  if (!stats[group]) {
    stats[group] = {
      total: 0,
      before: 0,
      after: 0,
    };
  }

  const refined = refineLanguage(
    result.predicted,
    ticket.subject,
    ticket.message
  );

  stats[group].total++;

  if (
    result.predicted.language ===
    result.expected.language
  ) {
    stats[group].before++;
  }

  if (
    refined.language === result.expected.language
  ) {
    stats[group].after++;
  }
}

const summary = {};

let total = 0;
let before = 0;
let after = 0;

function percentage(correct, count) {
  return `${((correct / count) * 100).toFixed(2)}%`;
}

for (const [language, stat] of Object.entries(stats)) {
  summary[language] = {
    samples: stat.total,
    before: percentage(stat.before, stat.total),
    after: percentage(stat.after, stat.total),
  };

  total += stat.total;
  before += stat.before;
  after += stat.after;
}

summary.Overall = {
  samples: total,
  before: percentage(before, total),
  after: percentage(after, total),
};

console.table(summary);

fs.writeFileSync(
  path.join(dataPath, "language_refinement_results.json"),
  JSON.stringify(
    {
      method: "Offline language refinement",
      evaluatedAt: new Date().toISOString(),
      summary,
    },
    null,
    2
  )
);

console.log("Language refinement results saved.");