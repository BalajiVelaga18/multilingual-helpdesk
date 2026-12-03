
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
  classifyTicket,
} = require("../services/classification");

const {
  applySecurityOverride,
} = require("../services/routing");

const samples = [
  // English
  ["English", "en", "Latin", "billing",
    "My subscription was renewed twice this morning."],

  ["English", "en", "Latin", "technical",
    "The dashboard freezes whenever I upload a document."],

  ["English", "en", "Latin", "account",
    "I need to change the email linked to my profile."],

  ["English", "en", "Latin", "other",
    "Is customer support available on Sundays?"],

  // Hindi
  ["Hindi", "hi", "Devanagari", "billing",
    "मेरे बैंक खाते से दो बार पैसे कट गए हैं।"],

  ["Hindi", "hi", "Devanagari", "technical",
    "फाइल अपलोड करते समय ऐप बंद हो जाता है।"],

  ["Hindi", "hi", "Devanagari", "account",
    "मुझे अपने खाते का ईमेल बदलना है।"],

  ["Hindi", "hi", "Devanagari", "other",
    "आपकी सहायता सेवा रविवार को उपलब्ध है क्या?"],

  // Bangla
  ["Bangla", "bn", "Bengali", "billing",
    "আমার কার্ড থেকে দুইবার টাকা কেটে নেওয়া হয়েছে।"],

  ["Bangla", "bn", "Bengali", "technical",
    "ছবি আপলোড করলে অ্যাপ বন্ধ হয়ে যাচ্ছে।"],

  ["Bangla", "bn", "Bengali", "account",
    "আমি আমার অ্যাকাউন্টের ইমেইল পরিবর্তন করতে চাই।"],

  ["Bangla", "bn", "Bengali", "other",
    "রবিবার কি আপনাদের সাপোর্ট খোলা থাকে?"],

  // Hinglish
  ["Hinglish", "hi", "Latin", "billing",
    "Kal subscription renew hua tha lekin paise do baar kat gaye."],

  ["Hinglish", "hi", "Latin", "technical",
    "Document upload karte hi mera dashboard freeze ho jata hai."],

  ["Hinglish", "hi", "Latin", "account",
    "Mujhe apne profile ka email change karna hai."],

  ["Hinglish", "hi", "Latin", "other",
    "Sunday ko support team se baat kar sakta hun kya?"],

  // Banglish
  ["Banglish", "bn", "Latin", "billing",
    "Kal amar card theke duibar taka kete niyeche."],

  ["Banglish", "bn", "Latin", "technical",
    "File upload korlei app bondho hoye jacche."],

  ["Banglish", "bn", "Latin", "account",
    "Ami amar profile er email change korte chai."],

  ["Banglish", "bn", "Latin", "other",
    "Robibar ki apnader support team khola thake?"],
];

async function main() {
  const stats = {};
  const results = [];

  for (const sample of samples) {
    const [
      form,
      language,
      script,
      category,
      message,
    ] = sample;

    const expected = {
      language,
      script,
      category,
    };

    const prediction = await classifyTicket(
      "",
      message
    );

    const predicted = applySecurityOverride(
      prediction,
      message
    );

    if (!stats[form]) {
      stats[form] = {
        total: 0,
        language: 0,
        script: 0,
        category: 0,
      };
    }

    const group = stats[form];

    group.total++;

    for (const field of [
      "language",
      "script",
      "category",
    ]) {
      if (predicted[field] === expected[field]) {
        group[field]++;
      }
    }

    results.push({
      languageForm: form,
      message,
      expected,
      predicted,
    });

    console.log(
      `[${results.length}/${samples.length}]`,
      form,
      predicted.language === language
        ? "Language PASS"
        : "Language FAIL",
      predicted.category === category
        ? "Category PASS"
        : "Category FAIL"
    );
  }

  const overall = {
    total: 0,
    language: 0,
    script: 0,
    category: 0,
  };

  const summary = {};

  function format(stat) {
    return {
      samples: stat.total,

      language:
        `${(stat.language / stat.total * 100).toFixed(2)}%`,

      script:
        `${(stat.script / stat.total * 100).toFixed(2)}%`,

      category:
        `${(stat.category / stat.total * 100).toFixed(2)}%`,
    };
  }

  for (const [form, stat] of Object.entries(stats)) {
    summary[form] = format(stat);

    for (const field of Object.keys(overall)) {
      overall[field] += stat[field];
    }
  }

  summary.Overall = format(overall);

  console.table(summary);

  const outputPath = path.resolve(
    __dirname,
    "../../../data/fresh_evaluation_results.json"
  );

  fs.writeFileSync(
    outputPath,
    JSON.stringify(
      {
        evaluatedAt: new Date().toISOString(),
        model: process.env.OLLAMA_MODEL || "qwen2.5:7b",
        summary,
        results,
      },
      null,
      2
    )
  );

  console.log("Fresh evaluation results saved.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
