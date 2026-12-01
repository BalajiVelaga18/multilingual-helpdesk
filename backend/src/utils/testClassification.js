
require("dotenv").config();

const {
  classifyTicket,
} = require("../services/classification");

async function test() {
  const samples = [
    "My payment failed but money was deducted.",
    "मेरा अकाउंट हैक हो गया है।",
    "আমার অ্যাকাউন্ট হ্যাক হয়েছে।",
    "Mera password reset nahi ho raha hai.",
    "Amar account hack hoye geche.",
  ];

  for (const message of samples) {
    console.log("\nMessage:", message);

    const start = Date.now();

    const result = await classifyTicket("", message);

    console.log(result);
    console.log("Time:", (Date.now() - start) / 1000, "seconds");
  }
}

test().catch(console.error);
