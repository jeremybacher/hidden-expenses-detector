const NOISE_TERMS = [
  "inc",
  "llc",
  "co",
  "corp",
  "ltd",
  "payment",
  "purchase",
  "debit",
  "credit",
  "subscription"
];

export function normalizeMerchantName(merchant: string): string {
  const lowered = merchant
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
  const cleaned = lowered
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  const filteredTokens = cleaned
    .split(" ")
    .filter((token) => token.length > 1 && !NOISE_TERMS.includes(token));

  return filteredTokens.join(" ").trim() || cleaned;
}
