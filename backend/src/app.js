require("dotenv").config();

const express = require("express");
const cors = require("cors");

const prisma = require("./db");
const ticketRoutes = require("./routes/ticketRoutes");
const queueRoutes = require("./routes/queueRoutes");
const routingRuleRoutes = require("./routes/routingRuleRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:5173",
  })
);

app.use(express.json({ limit: "100kb" }));

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "unavailable",
    });
  }
});

// Ticket routes
app.use("/api/tickets", ticketRoutes);
app.use("/api/queues", queueRoutes);
app.use("/api/routing-rules", routingRuleRoutes);
app.use("/api/reports", reportRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err);

  const status =
    err.status === 400 || err.status === 413
      ? err.status
      : 500;

  res.status(status).json({
    success: false,
    message:
      status === 400
        ? "Invalid JSON request."
        : status === 413
        ? "Request is too large."
        : "Internal server error.",
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(
      `Server running at http://localhost:${PORT}`
    );
  });
}

module.exports = app;