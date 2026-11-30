const prisma = require("../db");

async function routeTicket() {
  const queue = await prisma.queue.findUnique({
    where: {
      name: "Triage",
    },
  });

  if (!queue) {
    throw new Error("Triage queue not found. Run database seeding.");
  }

  return queue;
}

module.exports = { routeTicket };