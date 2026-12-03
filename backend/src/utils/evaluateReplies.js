
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
  generateReply,
} = require("../services/replyGeneration");

const scenarios = [
  // Hindi
  ["Hindi", "hi", "Devanagari", "billing", "medium",
    "मेरे खाते से दो बार पैसे कट गए हैं। कृपया मदद करें।"],

  ["Hindi", "hi", "Devanagari", "technical", "high",
    "ऐप बार-बार बंद हो रहा है और मैं अपना काम नहीं कर पा रहा हूँ।"],

  ["Hindi", "hi", "Devanagari", "security_incident", "critical",
    "मेरा अकाउंट हैक हो गया है। कोई और इसे इस्तेमाल कर रहा है।"],

  ["Hindi", "hi", "Devanagari", "account", "medium",
    "मैं अपना पासवर्ड रीसेट नहीं कर पा रहा हूँ।"],

  ["Hindi", "hi", "Devanagari", "other", "low",
    "आपकी ग्राहक सहायता सेवा किस समय उपलब्ध रहती है?"],

  // Hinglish
  ["Hinglish", "hi", "Latin", "billing", "medium",
    "Mere account se do baar payment kat gaya hai. Refund chahiye."],

  ["Hinglish", "hi", "Latin", "technical", "high",
    "App baar baar crash ho raha hai aur mera kaam ruk gaya hai."],

  ["Hinglish", "hi", "Latin", "security_incident", "critical",
    "Mera account hack ho gaya hai aur koi aur use kar raha hai."],

  ["Hinglish", "hi", "Latin", "account", "medium",
    "Mujhe password reset ka email nahi mil raha hai."],

  ["Hinglish", "hi", "Latin", "other", "low",
    "Aapki customer support team kab available hoti hai?"],

  // Bangla
  ["Bangla", "bn", "Bengali", "billing", "medium",
    "আমার অ্যাকাউন্ট থেকে দুইবার টাকা কেটে নেওয়া হয়েছে।"],

  ["Bangla", "bn", "Bengali", "technical", "high",
    "অ্যাপটি বারবার বন্ধ হয়ে যাচ্ছে, আমি কাজ করতে পারছি না।"],

  ["Bangla", "bn", "Bengali", "security_incident", "critical",
    "আমার অ্যাকাউন্ট হ্যাক হয়েছে। অন্য কেউ এটি ব্যবহার করছে।"],

  ["Bangla", "bn", "Bengali", "account", "medium",
    "আমি আমার পাসওয়ার্ড রিসেট করতে পারছি না।"],

  ["Bangla", "bn", "Bengali", "other", "low",
    "আপনাদের গ্রাহক সহায়তা সেবা কখন পাওয়া যায়?"],

  // Banglish
  ["Banglish", "bn", "Latin", "billing", "medium",
    "Amar account theke dui bar taka kete niyeche. Refund chai."],

  ["Banglish", "bn", "Latin", "technical", "high",
    "App bar bar crash korche, ami kaj korte parchi na."],

  ["Banglish", "bn", "Latin", "security_incident", "critical",
    "Amar account hack hoye geche. Onno keu use korche."],

  ["Banglish", "bn", "Latin", "account", "medium",
    "Ami password reset korte parchi na."],

  ["Banglish", "bn", "Latin", "other", "low",
    "Apnader customer support kokhon available thake?"],
];

async function evaluateReplies() {
  const results = [];
  const start = Date.now();

  const languageFilter =
    process.argv[2]?.toLowerCase();

  const selectedScenarios = scenarios
    .map((scenario, index) => ({
      id: index + 1,
      scenario,
    }))
    .filter(({ scenario }) =>
      !languageFilter ||
      scenario[0].toLowerCase() === languageFilter
    );

  if (selectedScenarios.length === 0) {
    throw new Error("Invalid language filter.");
  }

  for (let i = 0; i < selectedScenarios.length; i++) {
    const { id, scenario } = selectedScenarios[i];

    const [
      languageForm,
      language,
      script,
      category,
      urgency,
      message,
    ] = scenario;

    const ticket = {
      subject: message,
      language,
      script,
      category,
      urgency,

      messages: [
        {
          messageType: "CUSTOMER",
          body: message,
        },
      ],
    };

    console.log(
      `[${i + 1}/${selectedScenarios.length}] ${languageForm} - ${category}`
    );

    const baseResult = {
      id,
      languageForm,
      language,
      script,
      category,
      urgency,
      customerMessage: message,
    };

    try {
      const result = await generateReply(ticket);

      results.push({
        ...baseResult,
        generatedReply: result.draft,
        source: result.source,
        attempts: result.attempts,
        fallbackReason: result.fallbackReason,
        generationStatus: "SUCCESS",
        review: null,
      });

      console.log(
        `Draft generated using ${result.source}\n`
      );

    } catch (error) {
      results.push({
        ...baseResult,
        generatedReply: null,
        source: null,
        generationStatus: "FAILED",
        error: error.message,
        review: null,
      });

      console.log(
        "Failed:",
        error.message,
        "\n"
      );
    }
  }

  const llmSuccess = results.filter(
    (item) => item.source === "LLM"
  ).length;

  const templateSuccess = results.filter(
    (item) => item.source === "TEMPLATE"
  ).length;

  const successful =
    llmSuccess + templateSuccess;

  const failed =
    results.length - successful;

  const perLanguage = {};

  for (const result of results) {
    const key = result.languageForm;

    if (!perLanguage[key]) {
      perLanguage[key] = {
        total: 0,
        llm: 0,
        template: 0,
        failed: 0,
      };
    }

    const group = perLanguage[key];

    group.total++;

    if (result.source === "LLM") {
      group.llm++;
    } else if (result.source === "TEMPLATE") {
      group.template++;
    } else {
      group.failed++;
    }
  }

  const output = {
    evaluatedAt: new Date().toISOString(),

    model:
      process.env.OLLAMA_MODEL || "qwen2.5:7b",

    reviewMethod:
      "Automated validation with AI-assisted linguistic review pending",

    humanValidated: false,

    languageFilter:
      languageFilter || "all",

    total: results.length,

    llmSuccess,
    templateSuccess,
    successful,
    failed,

    llmSuccessRate: Number(
      ((llmSuccess / results.length) * 100).toFixed(2)
    ),

    draftAvailabilityRate: Number(
      ((successful / results.length) * 100).toFixed(2)
    ),

    elapsedMinutes: Number(
      ((Date.now() - start) / 60000).toFixed(2)
    ),

    perLanguage,
    results,
  };

  const filename = languageFilter
    ? `reply_${languageFilter}_final.json`
    : "reply_validation_final.json";

  const outputPath = path.resolve(
    __dirname,
    "../../../data",
    filename
  );

  fs.writeFileSync(
    outputPath,
    JSON.stringify(output, null, 2),
    "utf8"
  );

  console.log(
    "\n===== FINAL REPLY GENERATION SUMMARY ====="
  );

  console.log("Total:", results.length);
  console.log("LLM drafts:", llmSuccess);
  console.log("Template drafts:", templateSuccess);
  console.log("Total drafts:", successful);
  console.log("Failed:", failed);

  console.log(
    "LLM success rate:",
    output.llmSuccessRate + "%"
  );

  console.log(
    "Draft availability:",
    output.draftAvailabilityRate + "%"
  );

  console.log("\nPer-language results:");

  console.table(perLanguage);

  console.log(
    "Time:",
    output.elapsedMinutes,
    "minutes"
  );

  console.log("Saved to:", outputPath);
}

evaluateReplies().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
