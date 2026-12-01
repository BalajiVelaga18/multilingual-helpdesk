
const prisma = require("../db");

async function getRules(req, res) {
  try {
    const rules = await prisma.routingRule.findMany({
      include: { queue: true },
      orderBy: [
        { priority: "desc" },
        { id: "asc" },
      ],
    });

    return res.json({ success: true, rules });
  } catch (error) {
    console.error("Failed to fetch rules:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve routing rules.",
    });
  }
}

async function updateRule(req, res) {
  try {
    const id = Number(req.params.id);

    const {
      name,
      category,
      urgency,
      language,
      minConfidence,
      priority,
      isActive,
      queueId,
    } = req.body || {};

    const categories = [
      "billing",
      "technical",
      "security_incident",
      "account",
      "other",
    ];

    const urgencies = [
      "low",
      "medium",
      "high",
      "critical",
    ];

    const languages = ["en", "hi", "bn"];

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 100 ||
      (category !== null && !categories.includes(category)) ||
      (urgency !== null && !urgencies.includes(urgency)) ||
      (language !== null && !languages.includes(language)) ||
      !Number.isFinite(minConfidence) ||
      minConfidence < 0 ||
      minConfidence > 1 ||
      !Number.isInteger(priority) ||
      priority < 0 ||
      typeof isActive !== "boolean" ||
      !Number.isInteger(queueId) ||
      queueId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid routing rule values.",
      });
    }

    const existing = await prisma.routingRule.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Routing rule not found.",
      });
    }

    const queue = await prisma.queue.findUnique({
      where: { id: queueId },
    });

    if (!queue) {
      return res.status(400).json({
        success: false,
        message: "Invalid destination queue.",
      });
    }

    const rule = await prisma.routingRule.update({
      where: { id },
      data: {
        name: name.trim(),
        category,
        urgency,
        language,
        minConfidence,
        priority,
        isActive,
        queueId,
      },
      include: { queue: true },
    });

    return res.json({
      success: true,
      message: "Routing rule updated successfully.",
      rule,
    });
  } catch (error) {
    console.error("Rule update failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update routing rule.",
    });
  }
}

module.exports = { getRules, updateRule };
