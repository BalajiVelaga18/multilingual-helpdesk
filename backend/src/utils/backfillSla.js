
const prisma = require("../db");
const { calculateSlaDueAt } = require("../services/sla");

async function main() {
  const tickets = await prisma.ticket.findMany({
    where: {
      slaDueAt: null,
    },
  });

  for (const ticket of tickets) {
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        slaDueAt: calculateSlaDueAt(
          ticket.urgency,
          ticket.createdAt
        ),
      },
    });
  }

  console.log(`Updated SLA for ${tickets.length} tickets.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
