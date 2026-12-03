
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const prisma = require("./db");

const ticketRoutes = require("./routes/ticketRoutes");
const queueRoutes = require("./routes/queueRoutes");
const routingRuleRoutes = require("./routes/routingRuleRoutes");
const reportRoutes = require("./routes/reportRoutes");
const authRoutes = require("./routes/authRoutes");

const {
  authenticate,
  authorize,
} = require("./middleware/authMiddleware");

const app = express();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("Configure a secure JWT_SECRET in .env");
}

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:5173",
  })
);

app.use(express.json({ limit: "100kb" }));

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Try again later.",
  },
});

app.use("/api", apiLimiter);

// Public ticket submission rate limit
const ticketLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many ticket submissions. Try again later.",
  },
});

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

// Authentication
app.use("/api/auth", authRoutes);

// Only customer ticket submission is public.
app.use(
  "/api/tickets",
  (req, res, next) => {
    if (
      req.method === "POST" &&
      req.path === "/"
    ) {
      return ticketLimiter(req, res, next);
    }

    return authenticate(req, res, () => {
      authorize("ADMIN", "AGENT")(req, res, next);
    });
  },
  ticketRoutes
);

// Agent and admin access
app.use(
  "/api/queues",
  authenticate,
  authorize("ADMIN", "AGENT"),
  queueRoutes
);

// Admin-only access
app.use(
  "/api/routing-rules",
  authenticate,
  authorize("ADMIN"),
  routingRuleRoutes
);

app.use(
  "/api/reports",
  authenticate,
  authorize("ADMIN"),
  reportRoutes
);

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
