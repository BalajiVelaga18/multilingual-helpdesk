
const prisma = require("../db");

const allowedValues = {
  language: ["en", "hi", "bn"],
  script: ["Latin", "Devanagari", "Bengali"],
  category: [
    "billing",
    "technical",
    "security_incident",
    "account",
    "other",
  ],
  urgency: ["low", "medium", "high", "critical"],
};

async function correctTicket(req, res) {
  try {
    const id = Number(req.params.id);

    const {
      language,
      script,
      category,
      urgency,
      queueId,
      reason,
    } = req.body || {};

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !allowedValues.language.includes(language) ||
      !allowedValues.script.includes(script) ||
      !allowedValues.category.includes(category) ||
      !allowedValues.urgency.includes(urgency) ||
      !Number.isInteger(queueId) ||
      queueId <= 0 ||
      typeof reason !== "string" ||
      !reason.trim() ||
      reason.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid correction values.",
      });
    }

    // Temporary agent until authentication is implemented
    const agent = await prisma.user.findUnique({
      where: { email: "agent@example.com" },
    });

    if (!agent) {
      return res.status(503).json({
        success: false,
        message: "Development agent is not configured.",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findUnique({
        where: { id },
      });

      if (!ticket) {
        return { status: 404, message: "Ticket not found." };
      }

      const queue = await tx.queue.findUnique({
        where: { id: queueId },
      });

      if (!queue) {
        return { status: 400, message: "Invalid queue." };
      }

      const updates = {
        language,
        script,
        category,
        urgency,
        queueId,
      };

      const changes = Object.entries(updates)
        .filter(([field, value]) => ticket[field] !== value)
        .map(([field, value]) => ({
          field,
          oldValue:
            ticket[field] == null
              ? null
              : String(ticket[field]),
          newValue: String(value),
        }));

      if (changes.length === 0) {
        return {
          status: 400,
          message: "No changes detected.",
        };
      }

      await tx.correction.createMany({
        data: changes.map((change) => ({
          ticketId: id,
          correctedBy: agent.id,
          field: change.field,
          oldValue: change.oldValue,
          newValue: change.newValue,
          reason: reason.trim(),
        })),
      });

      const updatedTicket = await tx.ticket.update({
        where: { id },
        data: updates,
        include: { queue: true },
      });

      await tx.auditLog.create({
        data: {
          ticketId: id,
          actorId: agent.id,
          action:
            ticket.queueId !== queueId
              ? "TICKET_REROUTED"
              : "CLASSIFICATION_CORRECTED",
          details: JSON.stringify({
            changes,
            reason: reason.trim(),
            previousQueueId: ticket.queueId,
            newQueueId: queueId,
          }),
        },
      });

      return {
        status: 200,
        ticket: updatedTicket,
      };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    return res.json({
      success: true,
      message: "Ticket correction saved successfully.",
      ticket: result.ticket,
    });
  } catch (error) {
    console.error("Correction failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save correction.",
    });
  }
}

module.exports = { correctTicket };
