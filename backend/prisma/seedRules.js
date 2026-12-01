
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const mappings = [
    ["billing", "Billing"],
    ["technical", "Technical"],
    ["security_incident", "Security"],
    ["account", "Account"],
    ["other", "Other"],
  ];

  for (const [category, queueName] of mappings) {
    const queue = await prisma.queue.findUniqueOrThrow({
      where: { name: queueName },
    });

    const name = `Default ${queueName} Rule`;

    const existing = await prisma.routingRule.findFirst({
      where: { name },
    });

    if (!existing) {
      await prisma.routingRule.create({
        data: {
          name,
          category,
          queueId: queue.id,
          minConfidence: 0.75,
          priority: 10,
          isActive: true,
        },
      });
    }

    console.log(`${category} -> ${queueName}`);
  }

  console.log("Routing rules seeded successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
