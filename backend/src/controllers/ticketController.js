
const prisma = require("../db");
const { randomUUID } = require("crypto");

const settings = require("../config/settings");

const {
  calculateSlaDueAt,
} = require("../services/sla");

const {
  classifyTicket,
} = require("../services/classification");

const {
  routeTicket,
  applySecurityOverride,
} = require("../services/routing");

function validateTicket(data) {
  const {
    customerName,
    customerEmail,
    subject,
    message,
  } = data || {};

  const fields = [
    customerName,
    customerEmail,
    subject,
    message,
  ];

  if (
    fields.some(
      (value) =>
        typeof value !== "string" || !value.trim()
    )
  ) {
    return "All fields are required.";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(customerEmail.trim())) {
    return "Invalid email address.";
  }

  if (
    customerName.length > 100 ||
    customerEmail.length > 254 ||
    subject.length > 200 ||
    message.length > 5000
  ) {
    return "One or more fields exceed the allowed length.";
  }

  return null;
}

// Shared ticket creation logic
async function saveTicket(
  data,
  source = "WEB",
  actorId = null
) {
  const {
    customerName,
    customerEmail,
    subject,
    message,
  } = data;

  const prediction = await classifyTicket(
    subject.trim(),
    message.trim()
  );

  const classification = applySecurityOverride(
    prediction,
    `${subject}\n${message}`
  );

  const queue = await routeTicket(classification);

  const createdAt = new Date();

  return prisma.ticket.create({
    data: {
      ticketNumber: `TKT-${randomUUID()}`,

      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      subject: subject.trim(),

      language: classification.language,
      script: classification.script,
      category: classification.category,
      urgency: classification.urgency,
      confidence: classification.confidence,

      queueId: queue.id,
      status: "OPEN",
      source,
      createdAt,

      slaDueAt: calculateSlaDueAt(
        classification.urgency,
        createdAt
      ),

      messages: {
        create: {
          body: message.trim(),
          messageType: "CUSTOMER",
        },
      },

      auditLogs: {
        create: {
          actorId,
          action: "TICKET_CREATED",

          details: JSON.stringify({
            queue: queue.name,
            source,
            prediction,
            classification,
          }),
        },
      },
    },

    include: {
      queue: true,
    },
  });
}

// POST /api/tickets
async function createTicket(req, res) {
  try {
    const error = validateTicket(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    const ticket = await saveTicket(req.body);

    return res.status(201).json({
      success: true,
      message: "Ticket submitted successfully.",

      ticket: {
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  } catch (error) {
    console.error("Ticket creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit ticket. Please try again.",
    });
  }
}

// POST /api/tickets/import
async function importTickets(req, res) {
  try {
    const entries = Array.isArray(req.body)
      ? req.body
      : req.body?.tickets;

    if (
      !Array.isArray(entries) ||
      entries.length === 0 ||
      entries.length > settings.imports.maxTickets
    ) {
      return res.status(400).json({
        success: false,
        message:
          `Provide between 1 and ${settings.imports.maxTickets} tickets.`,
      });
    }

    const results = [];

    // Process sequentially to avoid overloading Ollama.
    for (let index = 0; index < entries.length; index++) {
      const entry = entries[index];

      if (
        !entry ||
        typeof entry !== "object" ||
        Array.isArray(entry)
      ) {
        results.push({
          row: index + 1,
          success: false,
          message: "Invalid ticket object.",
        });

        continue;
      }

      const data = {
        customerName:
          entry.name ??
          entry.customerName ??
          entry.from,

        customerEmail:
          entry.from ?? entry.customerEmail,

        subject: entry.subject,

        message:
          entry.body ?? entry.message,
      };

      const validationError = validateTicket(data);

      if (validationError) {
        results.push({
          row: index + 1,
          success: false,
          message: validationError,
        });

        continue;
      }

      try {
        const ticket = await saveTicket(
          data,
          "EMAIL_IMPORT",
          req.user.id
        );

        results.push({
          row: index + 1,
          success: true,
          ticketNumber: ticket.ticketNumber,
          language: ticket.language,
          category: ticket.category,
          urgency: ticket.urgency,
          queue: ticket.queue.name,
        });
      } catch (error) {
        console.error("Import failed:", error);

        results.push({
          row: index + 1,
          success: false,
          message: "Unable to import this ticket.",
        });
      }
    }

    const imported = results.filter(
      (result) => result.success
    ).length;

    return res.status(imported > 0 ? 201 : 422).json({
      success: imported > 0,
      message: "Import processing completed.",
      total: entries.length,
      imported,
      failed: entries.length - imported,
      results,
    });
  } catch (error) {
    console.error("JSON import failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process ticket import.",
    });
  }
}

// GET /api/tickets
async function getTickets(req, res) {
  try {
    const { queueId } = req.query;
    const where = {};

    if (queueId !== undefined) {
      const id = Number(queueId);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid queue ID.",
        });
      }

      where.queueId = id;
    }

    const tickets = await prisma.ticket.findMany({
      where,

      include: {
        queue: true,

        messages: {
          where: {
            messageType: "CUSTOMER",
          },

          orderBy: {
            createdAt: "asc",
          },

          take: 1,
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("Failed to fetch tickets:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve tickets.",
    });
  }
}

module.exports = {
  createTicket,
  getTickets,
  importTickets,
};
