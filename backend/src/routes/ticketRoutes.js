const express = require("express");

const {
  createTicket,
  getTickets,
} = require("../controllers/ticketController");

const {
  correctTicket,
} = require("../controllers/correctionController");

const router = express.Router();

router.post("/", createTicket);
router.get("/", getTickets);
router.patch("/:id/correction", correctTicket);

module.exports = router;