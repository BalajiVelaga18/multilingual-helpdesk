
const prisma = require("../db");
const { getSlaStatus } = require("../services/sla");

function average(values) {
  if (!values.length) return null;

  return Number(
    (values.reduce((sum, value) => sum + value, 0) /
      values.length).toFixed(2)
  );
}

function countBy(tickets, getLabel) {
  const counts = {};

  for (const ticket of tickets) {
    const label = getLabel(ticket) || "Unknown";
    counts[label] = (counts[label] || 0) + 1;
  }

  return counts;
}

function getLanguage(ticket) {
  if (ticket.language === "hi") {
    return ticket.script === "Latin"
      ? "Hinglish"
      : "Hindi";
  }

  if (ticket.language === "bn") {
    return ticket.script === "Latin"
      ? "Banglish"
      : "Bangla";
  }

  if (ticket.language === "en") {
    return "English";
  }

  return "Unknown";
}

async function getReports(req, res) {
  try {
    const [tickets, corrections, creationLogs] =
      await Promise.all([
        prisma.ticket.findMany({
          include: {
            queue: true,
          },
        }),

        prisma.correction.findMany(),

        prisma.auditLog.findMany({
          where: {
            action: "TICKET_CREATED",
          },
        }),
      ]);

    const total = tickets.length;

    // Ticket status
    const statusCounts = {
      OPEN: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
    };

    for (const ticket of tickets) {
      if (ticket.status in statusCounts) {
        statusCounts[ticket.status]++;
      }
    }

    // Ticket distribution
    const byLanguage = countBy(tickets, getLanguage);

    const byCategory = countBy(
      tickets,
      (ticket) => ticket.category
    );

    const byQueue = countBy(
      tickets,
      (ticket) => ticket.queue?.name
    );

    // Routing accuracy estimate:
    // Only include tickets with recorded AI routing.
    const routedTicketIds = new Set();

    for (const log of creationLogs) {
      try {
        const details = JSON.parse(log.details || "{}");

        if (details.classification && log.ticketId) {
          routedTicketIds.add(log.ticketId);
        }
      } catch {
        // Ignore malformed historical audit details.
      }
    }

    const eligibleTickets = tickets.filter((ticket) =>
      routedTicketIds.has(ticket.id)
    );

    const reroutedTicketIds = new Set(
      corrections
        .filter(
          (correction) =>
            correction.field === "queueId" &&
            routedTicketIds.has(correction.ticketId)
        )
        .map((correction) => correction.ticketId)
    );

    const rerouted = reroutedTicketIds.size;
    const unchanged = eligibleTickets.length - rerouted;

    const routingAccuracy = eligibleTickets.length
      ? Number(
          (
            (unchanged / eligibleTickets.length) *
            100
          ).toFixed(2)
        )
      : null;

    // Response times in minutes
    const responseTimes = tickets
      .filter((ticket) => ticket.firstResponseAt)
      .map(
        (ticket) =>
          (new Date(ticket.firstResponseAt) -
            new Date(ticket.createdAt)) /
          60000
      );

    const resolutionTimes = tickets
      .filter(
        (ticket) =>
          ticket.status === "RESOLVED" &&
          ticket.resolvedAt
      )
      .map(
        (ticket) =>
          (new Date(ticket.resolvedAt) -
            new Date(ticket.createdAt)) /
          60000
      );

    // SLA statistics
    const sla = {
      met: 0,
      breached: 0,
      pending: 0,
      notSet: 0,
    };

    const now = new Date();

    for (const ticket of tickets) {
      const status = getSlaStatus(ticket, now);

      if (status === "MET") sla.met++;
      else if (status === "BREACHED") sla.breached++;
      else if (status === "PENDING") sla.pending++;
      else sla.notSet++;
    }

    const evaluatedSla = sla.met + sla.breached;

    const compliance = evaluatedSla
      ? Number(
          ((sla.met / evaluatedSla) * 100).toFixed(2)
        )
      : null;

    return res.json({
      success: true,

      reports: {
        totalTickets: total,
        statusCounts,
        byLanguage,
        byCategory,
        byQueue,

        routing: {
          totalRouted: eligibleTickets.length,
          unchanged,
          rerouted,
          accuracy: routingAccuracy,
          totalCorrections: corrections.length,
        },

        response: {
          averageFirstResponseMinutes:
            average(responseTimes),

          averageResolutionMinutes:
            average(resolutionTimes),

          respondedTickets: responseTimes.length,
          resolvedTickets: resolutionTimes.length,
        },

        sla: {
          ...sla,
          compliance,
        },
      },
    });
  } catch (error) {
    console.error("Report generation failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate reports.",
    });
  }
}

module.exports = {
  getReports,
};
