
const express = require("express");

const {
  createTicket,
  getTickets,
  importTickets,
} = require("../controllers/ticketController");

const {
  correctTicket,
} = require("../controllers/correctionController");

const {
  getTicketDetails,
  sendReply,
  addNote,
  updateStatus,
} = require("../controllers/workspaceController");

const {
  generateAiReply,
} = require("../controllers/replyController");

const {
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Ticket intake
router.post("/", createTicket);
router.get("/", getTickets);

// Admin-only JSON import
router.post(
  "/import",
  authorize("ADMIN"),
  importTickets
);

// Agent workspace
router.get("/:id", getTicketDetails);
router.post("/:id/messages", sendReply);
router.post("/:id/notes", addNote);
router.patch("/:id/status", updateStatus);

// AI reply generation
router.post("/:id/ai-reply", generateAiReply);

// Classification corrections
router.patch("/:id/correction", correctTicket);

module.exports = router;
