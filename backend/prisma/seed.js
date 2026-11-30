require("dotenv").config();

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const queues = [
  {
    name: "Billing",
    description: "Payments, refunds and invoices",
  },
  {
    name: "Technical",
    description: "Technical issues and service failures",
  },
  {
    name: "Security",
    description: "Security incidents and compromised accounts",
  },
  {
    name: "Account",
    description: "Login and account-related issues",
  },
  {
    name: "Other",
    description: "General customer enquiries",
  },
  {
    name: "Triage",
    description: "Tickets requiring manual review",
  },
];

async function main() {
  for (const queue of queues) {
    await prisma.queue.upsert({
      where: { name: queue.name },
      update: {},
      create: queue,
    });

    console.log(`Queue ready: ${queue.name}`);
  }

  console.log("Database seeding completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });