const prisma = require("../db");

async function getQueues(req, res) {
  try {
    const queues = await prisma.queue.findMany({
      include: {
        _count: {
          select: {
            tickets: true,
          },
        },
      },

      orderBy: {
        id: "asc",
      },
    });

    return res.json({
      success: true,
      queues,
    });
  } catch (error) {
    console.error("Failed to fetch queues:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve queues.",
    });
  }
}

module.exports = { getQueues };