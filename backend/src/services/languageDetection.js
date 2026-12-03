const HINDI_WORDS =
  /\b(?:chahiye|nahi|nahin|kahan|mujhe|tumhe|aapko|dijiye|rupaye|paise|hafte|mera|mere|meri|hamara|aapka|kaise|kyun|kyunki|gaya|gaye|gayi|raha|rahi|rahe|hun|hoon|dikhta|sakta|sakti|bhej|karein)\b/g;

const HINDI_PHRASES =
  /\b(?:karta hai|karna hai|ho gaya|ho rahi|kar raha|kar sakte|nahi aaya|do baar|padh sakta)\b/;

function detectRomanHindi(text) {
  const normalized = text.toLowerCase();

  const matches = normalized.match(HINDI_WORDS) || [];

  const uniqueMatches = new Set(matches);

  return (
    uniqueMatches.size >= 2 ||
    HINDI_PHRASES.test(normalized)
  );
}

function refineLanguage(result, subject, message) {
  if (
    result.script === "Latin" &&
    result.language === "en" &&
    detectRomanHindi(message)
  ) {
    return {
      ...result,
      language: "hi",
    };
  }

  return result;
}

module.exports = {
  detectRomanHindi,
  refineLanguage,
};