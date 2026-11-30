const prisma = require("../db");
const { routeTicket } = require("../services/routing");
const { randomUUID } = require("crypto");

async function createTicket(req, res) {
  try {
    const {
      customerName,
      customerEmail,
      subject,
      message,
    } = req.body || {};

    // Validate required fields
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
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(customerEmail.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
    }

    // Validate field lengths
    if (
      customerName.length > 100 ||
      customerEmail.length > 254 ||
      subject.length > 200 ||
      message.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    // Find the appropriate queue
    const queue = await routeTicket();

    // Create ticket and initial customer message
    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber: `TKT-${randomUUID()}`,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        subject: subject.trim(),
        queueId: queue.id,
        status: "OPEN",
        source: "WEB",

        messages: {
          create: {
            body: message.trim(),
            messageType: "CUSTOMER",
          },
        },

        auditLogs: {
          create: {
            action: "TICKET_CREATED",
            details: JSON.stringify({
              queue: queue.name,
              source: "WEB",
            }),
          },
        },
      },
      include: {
        queue: true,
      },
    });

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
};