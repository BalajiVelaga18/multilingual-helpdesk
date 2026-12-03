
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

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

async function seedUsers() {
  const users = [
    {
      name: "Administrator",
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      password: process.env.ADMIN_PASSWORD,
      role: "ADMIN",
    },
    {
      name: "Support Agent",
      email: process.env.AGENT_EMAIL || "agent@example.com",
      password: process.env.AGENT_PASSWORD,
      role: "AGENT",
    },
  ];

  if (
    users[0].email.trim().toLowerCase() ===
    users[1].email.trim().toLowerCase()
  ) {
    throw new Error(
      "Admin and agent emails must be different."
    );
  }

  for (const user of users) {
    const email = user.email.trim().toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      if (existing.role !== user.role) {
        throw new Error(
          `Existing account has an unexpected role: ${email}`
        );
      }

      if (existing.passwordHash !== "LOGIN_DISABLED") {
        console.log(
          `${user.role} account already exists: ${email}`
        );

        continue;
      }
    }

    if (
      !user.password ||
      user.password.length < 12 ||
      Buffer.byteLength(user.password, "utf8") > 72 ||
      user.password.startsWith("ReplaceWith") ||
      user.password === "GENERATE_ON_SETUP"
    ) {
      throw new Error(
        `Configure a strong password for ${email} in .env`
      );
    }

    const passwordHash = await bcrypt.hash(
      user.password,
      12
    );

    if (existing) {
      await prisma.user.update({
        where: { email },
        data: { passwordHash },
      });
    } else {
      await prisma.user.create({
        data: {
          name: user.name,
          email,
          passwordHash,
          role: user.role,
        },
      });
    }

    console.log(
      `${user.role} account ready: ${email}`
    );
  }
}

async function main() {
  for (const queue of queues) {
    await prisma.queue.upsert({
      where: { name: queue.name },
      update: {},
      create: queue,
    });

    console.log(`Queue ready: ${queue.name}`);
  }

  await seedUsers();

  console.log(
    "Database seeding completed successfully."
  );
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
