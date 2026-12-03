function numberSetting(value, fallback, min, max) {
  const number = Number(value ?? fallback);

  if (
    !Number.isFinite(number) ||
    number < min ||
    number > max
  ) {
    throw new Error("Invalid numeric configuration.");
  }

  return number;
}

module.exports = {
  ollama: {
    url: (
      process.env.OLLAMA_URL ||
      "http://localhost:11434"
    ).replace(/\/+$/, ""),

    model:
      process.env.OLLAMA_MODEL ||
      "qwen2.5:7b",

    timeout: numberSetting(
      process.env.OLLAMA_TIMEOUT_MS,
      120000,
      1000,
      300000
    ),
  },

  routing: {
    minConfidence: numberSetting(
      process.env.ROUTING_MIN_CONFIDENCE,
      0.75,
      0,
      1
    ),
  },

  sla: {
    critical: 15,
    high: 60,
    medium: 240,
    low: 1440,
  },

  imports: {
    maxTickets: 10,
  },
};