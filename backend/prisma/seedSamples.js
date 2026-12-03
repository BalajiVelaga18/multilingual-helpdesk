
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");

const {
  calculateSlaDueAt,
} = require("../src/services/sla");

const prisma = new PrismaClient();

const samples = [
  {
    id: "001",
    subject: "Duplicate payment",
    message: "My subscription payment was deducted twice.",
    language: "en",
    script: "Latin",
    category: "billing",
    urgency: "medium",
    queue: "Billing",
  },
  {
    id: "002",
    subject: "Application crash",
    message: "The application crashes whenever I upload a file.",
    language: "en",
    script: "Latin",
    category: "technical",
    urgency: "high",
    queue: "Technical",
  },
  {
    id: "003",
    subject: "अकाउंट हैक",
    message: "मेरा अकाउंट हैक हो गया है। कृपया मदद करें।",
    language: "hi",
    script: "Devanagari",
    category: "security_incident",
    urgency: "critical",
    queue: "Security",
  },
  {
    id: "004",
    subject: "पासवर्ड रीसेट",
    message: "मुझे अपना पासवर्ड रीसेट करना है।",
    language: "hi",
    script: "Devanagari",
    category: "account",
    urgency: "low",
    queue: "Account",
  },
  {
    id: "005",
    subject: "রিফান্ড সমস্যা",
    message: "আমি এখনও আমার রিফান্ড পাইনি।",
    language: "bn",
    script: "Bengali",
    category: "billing",
    urgency: "medium",
    queue: "Billing",
  },
  {
    id: "006",
    subject: "সাপোর্টের সময়",
    message: "আপনাদের সাপোর্ট কখন খোলা থাকে?",
    language: "bn",
    script: "Bengali",
    category: "other",
    urgency: "low",
    queue: "Other",
  },
  {
    id: "007",
    subject: "Payment failed",
    message: "Mera payment fail ho gaya lekin paise kat gaye.",
    language: "hi",
    script: "Latin",
    category: "billing",
    urgency: "medium",
    queue: "Billing",
  },
  {
    id: "008",
    subject: "Dashboard error",
    message: "Mera dashboard kaam nahi kar raha hai.",
    language: "hi",
    script: "Latin",
    category: "technical",
    urgency: "high",
    queue: "Technical",
  },
  {
    id: "009",
    subject: "Account hacked",
    message: "Amar account hack hoye geche.",
    language: "bn",
    script: "Latin",
    category: "security_incident",
    urgency: "critical",
    queue: "Security",
  },
  {
    id: "010",
    subject: "Need help",
    message: "Amar ekta problem ache, help chai.",
    language: "bn",
    script: "Latin",
    category: "other",
    urgency: "medium",
    queue: "Triage",
  },
];

async function main() {
  let created = 0;
  let skipped = 0;

  for (const sample of samples) {
    const ticketNumber = `DEMO-${sample.id}`;

    const existing = await prisma.ticket.findUnique({
      where: { ticketNumber },
    });

    if (existing) {
      skipped++;
      continue;
    }

    const queue = await prisma.queue.findUniqueOrThrow({
      where: { name: sample.queue },
    });

    const createdAt = new Date();

    await prisma.ticket.create({
      data: {
        ticketNumber,

        customerName: `Demo Customer ${sample.id}`,
        customerEmail: `demo${sample.id}@example.com`,

        subject: sample.subject,
        language: sample.language,
        script: sample.script,
        category: sample.category,
        urgency: sample.urgency,

        // No model inference was performed.
        confidence: null,

        status: "OPEN",
        source: "DEMO",

        queueId: queue.id,
        createdAt,

        slaDueAt: calculateSlaDueAt(
          sample.urgency,
          createdAt
        ),

        messages: {
          create: {
            body: sample.message,
            messageType: "CUSTOMER",
          },
        },

        auditLogs: {
          create: {
            action: "SAMPLE_SEEDED",
            details: JSON.stringify({
              source: "DEMO",
              queue: sample.queue,
              description: "Pre-labelled demonstration ticket",
            }),
          },
        },
      },
    });

    created++;

    console.log(
      `Created ${ticketNumber}: ${sample.queue}`
    );
  }

  console.log(`Sample tickets created: ${created}`);
  console.log(`Existing samples skipped: ${skipped}`);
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
