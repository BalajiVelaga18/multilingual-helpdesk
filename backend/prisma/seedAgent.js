const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const agent = await prisma.user.upsert({
    where: {
      email: "agent@example.com",
    },
    update: {},
    create: {
      name: "Support Agent",
      email: "agent@example.com",
      passwordHash: "LOGIN_DISABLED",
      role: "AGENT",
    },
  });

  console.log("Development agent created:", agent.id);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());