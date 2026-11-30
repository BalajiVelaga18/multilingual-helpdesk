const fs = require("fs");
const path = require("path");

const filePath = path.resolve(
  __dirname,
  "../../../data/synthetic_tickets.json"
);

const tickets = JSON.parse(
  fs.readFileSync(filePath, "utf8")
);

const languages = {};
const categories = {};
const urgency = {};

for (const ticket of tickets) {
  languages[ticket.language_form] =
    (languages[ticket.language_form] || 0) + 1;

  categories[ticket.category] =
    (categories[ticket.category] || 0) + 1;

  urgency[ticket.urgency] =
    (urgency[ticket.urgency] || 0) + 1;
}

const uniqueIds = new Set(tickets.map(t => t.id));
const uniqueMessages = new Set(tickets.map(t => t.message));

console.log("Total tickets:", tickets.length);
console.log("Unique IDs:", uniqueIds.size);
console.log("Unique messages:", uniqueMessages.size);

console.log("\nLanguage distribution:");
console.table(languages);

console.log("\nCategory distribution:");
console.table(categories);

console.log("\nUrgency distribution:");
console.table(urgency);