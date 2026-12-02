
const prisma = require("../db");

const STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
];

// Temporary agent until Day 4 authentication.
async function getAgent() {
  return prisma.user.findUnique({
    where: {
      email: "agent@example.com",
    },
  });
}

// GET /api/tickets/:id
async function getTicketDetails(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id },

      include: {
        queue: true,

        // Ticket activity and reroute history
        auditLogs: {
          orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
          ],

          include: {
            actor: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },

        assignedAgent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        messages: {
          orderBy: [
            { createdAt: "asc" },
            { id: "asc" },
          ],

          include: {
            sender: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found.",
      });
    }

    return res.json({
      success: true,
      ticket,
    });
  } catch (error) {
    console.error("Ticket details failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve ticket details.",
    });
  }
}

// Shared logic for agent replies and internal notes.
async function createMessage(req, res, messageType) {
  try {
    const id = Number(req.params.id);
    const { body } = req.body || {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    if (
      typeof body !== "string" ||
      !body.trim() ||
      body.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1 to 5000 characters.",
      });
    }

    const agent = await getAgent();

    if (!agent) {
      return res.status(500).json({
        success: false,
        message: "Development agent not found.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findUnique({
        where: { id },
      });

      if (!ticket) {
        return { error: "NOT_FOUND" };
      }

      if (
        ticket.status === "RESOLVED" &&
        messageType === "AGENT"
      ) {
        return { error: "RESOLVED" };
      }

      const now = new Date();

      const message = await tx.message.create({
        data: {
          ticketId: id,
          senderId: agent.id,
          body: body.trim(),
          messageType,
          createdAt: now,
        },

        include: {
          sender: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      // Only actual agent replies count as responses.
      if (messageType === "AGENT") {
        await tx.ticket.update({
          where: { id },

          data: {
            firstResponseAt:
              ticket.firstResponseAt || now,

            assignedAgentId:
              ticket.assignedAgentId || agent.id,

            status:
              ticket.status === "OPEN"
                ? "IN_PROGRESS"
                : ticket.status,
          },
        });
      }

      // Record reply or internal note in activity history.
      await tx.auditLog.create({
        data: {
          ticketId: id,
          actorId: agent.id,

          action:
            messageType === "NOTE"
              ? "INTERNAL_NOTE_ADDED"
              : "AGENT_REPLY_SENT",

          details: JSON.stringify({
            messageId: message.id,
          }),
        },
      });

      return { message };
    });

    if (result.error === "NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Ticket not found.",
      });
    }

    if (result.error === "RESOLVED") {
      return res.status(409).json({
        success: false,
        message: "Reopen the ticket before replying.",
      });
    }

    return res.status(201).json({
      success: true,
      message: result.message,
    });

  } catch (error) {
    console.error("Message creation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save message.",
    });
  }
}

// POST /api/tickets/:id/messages
async function sendReply(req, res) {
  return createMessage(req, res, "AGENT");
}

// POST /api/tickets/:id/notes
async function addNote(req, res) {
  return createMessage(req, res, "NOTE");
}

// PATCH /api/tickets/:id/status
async function updateStatus(req, res) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    if (!STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status.",
      });
    }

    const agent = await getAgent();

    if (!agent) {
      return res.status(500).json({
        success: false,
        message: "Development agent not found.",
      });
    }

    const updatedTicket = await prisma.$transaction(
      async (tx) => {
        const ticket = await tx.ticket.findUnique({
          where: { id },
        });

        if (!ticket) {
          return null;
        }

        // Avoid duplicate status updates.
        if (ticket.status === status) {
          return ticket;
        }

        const updated = await tx.ticket.update({
          where: { id },

          data: {
            status,

            resolvedAt:
              status === "RESOLVED"
                ? new Date()
                : null,
          },
        });

        // Record status change in activity history.
        await tx.auditLog.create({
          data: {
            ticketId: id,
            actorId: agent.id,
            action: "TICKET_STATUS_UPDATED",

            details: JSON.stringify({
              previousStatus: ticket.status,
              newStatus: status,
            }),
          },
        });

        return updated;
      }
    );

    if (!updatedTicket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found.",
      });
    }

    return res.json({
      success: true,
      message: "Ticket status updated.",
      ticket: updatedTicket,
    });

  } catch (error) {
    console.error("Status update failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update ticket status.",
    });
  }
}

module.exports = {
  getTicketDetails,
  sendReply,
  addNote,
  updateStatus,
};
