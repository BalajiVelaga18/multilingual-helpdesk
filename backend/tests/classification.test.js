const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
  detectScript,
  validateClassification,
} = require("../src/services/classification");

const {
  detectRomanHindi,
  refineLanguage,
} = require("../src/services/languageDetection");

test("Detect English Latin script", () => {
  assert.equal(
    detectScript("My payment failed."),
    "Latin"
  );
});

test("Detect Hindi Devanagari script", () => {
  assert.equal(
    detectScript("मेरा भुगतान विफल हो गया है।"),
    "Devanagari"
  );
});

test("Detect Bangla Bengali script", () => {
  assert.equal(
    detectScript("আমার অ্যাকাউন্ট কাজ করছে না।"),
    "Bengali"
  );
});

test("Detect Hinglish Latin script", () => {
  assert.equal(
    detectScript("Mera payment nahi hua."),
    "Latin"
  );
});

test("Detect Banglish Latin script", () => {
  assert.equal(
    detectScript("Amar payment hoyni."),
    "Latin"
  );
});

test("Handle empty text", () => {
  assert.equal(detectScript(""), null);
});

test("Detect Roman Hindi grammatical markers", () => {
  assert.equal(
    detectRomanHindi(
      "Mujhe invoice chahiye."
    ),
    true
  );
});

test("Do not classify English as Roman Hindi", () => {
  assert.equal(
    detectRomanHindi(
      "Please update my billing address."
    ),
    false
  );
});

test("Do not classify Banglish as Roman Hindi", () => {
  assert.equal(
    detectRomanHindi(
      "Amar account login hocche na."
    ),
    false
  );
});

const validClassification = {
  language: "en",
  script: "Latin",
  category: "billing",
  urgency: "medium",
  confidence: 0.85,
};

test("Correct misclassified Hinglish", () => {
  const result = refineLanguage(
    validClassification,
    "Invoice request",
    "Mujhe invoice chahiye."
  );

  assert.equal(result.language, "hi");

  assert.equal(
    result.category,
    validClassification.category
  );

  assert.equal(
    result.urgency,
    validClassification.urgency
  );

  assert.equal(
    result.confidence,
    validClassification.confidence
  );
});

test("Preserve correct English prediction", () => {
  const result = refineLanguage(
    validClassification,
    "Payment issue",
    "My payment failed yesterday."
  );

  assert.deepEqual(result, validClassification);
});

test("Preserve existing Banglish prediction", () => {
  const prediction = {
    ...validClassification,
    language: "bn",
  };

  const result = refineLanguage(
    prediction,
    "Payment",
    "Amar payment hoyni."
  );

  assert.deepEqual(result, prediction);
});

test("Accept valid classification", () => {
  assert.equal(
    validateClassification(validClassification),
    true
  );
});

test("Reject invalid language", () => {
  assert.equal(
    validateClassification({
      ...validClassification,
      language: "unknown",
    }),
    false
  );
});

test("Reject invalid category", () => {
  assert.equal(
    validateClassification({
      ...validClassification,
      category: "invalid",
    }),
    false
  );
});

test("Reject invalid urgency", () => {
  assert.equal(
    validateClassification({
      ...validClassification,
      urgency: "urgent",
    }),
    false
  );
});

test("Reject confidence greater than one", () => {
  assert.equal(
    validateClassification({
      ...validClassification,
      confidence: 1.5,
    }),
    false
  );
});

test("Reject negative confidence", () => {
  assert.equal(
    validateClassification({
      ...validClassification,
      confidence: -0.5,
    }),
    false
  );
});

test("Reject string confidence", () => {
  assert.equal(
    validateClassification({
      ...validClassification,
      confidence: "0.85",
    }),
    false
  );
});

test("Reject null classification", () => {
  assert.equal(
    validateClassification(null),
    false
  );
});