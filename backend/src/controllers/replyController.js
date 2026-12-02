
const prisma = require("../db");
const { generateReply } = require("../services/replyGeneration");

async function generateAiReply(req, res) {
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
        messages: {
          orderBy: [
            { createdAt: "asc" },
            { id: "asc" },
          ],
        },
      },
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found.",
      });
    }

    if (ticket.status === "RESOLVED") {
      return res.status(409).json({
        success: false,
        message: "Reopen the ticket before drafting a reply.",
      });
    }

    const draft = await generateReply(ticket);

    return res.json({
      success: true,
      draft,
    });

  } catch (error) {
    console.error("AI reply generation failed:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to generate reply. Check Ollama or write a manual reply.",
    });
  }
}

module.exports = {
  generateAiReply,
};
