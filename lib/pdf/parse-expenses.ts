import { normalizeMerchantName } from "./normalize-merchant";
import type { ParsedExpense } from "@/lib/types";

const AMOUNT_REGEX = /-?\$?\s?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})/g;
const DATE_REGEX = /\b\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\b/;

const RATE_OR_SUMMARY_TERMS = [
  "tasa efectiva",
  "tasa nominal",
  "tasa",
  "tea",
  "tna",
  "cft",
  "costo financiero",
  "nominal anual",
  "efectiva mensual",
  "saldo anterior",
  "su pago en pesos",
  "consolidado",
  "ejemplo, adelanto"
];

const TABLE_HEADER_TERMS = [
  "fecha",
  "referencia",
  "cuota",
  "comprobante",
  "pesos",
  "dolares",
  "detalle del consumo"
];

function parseAmount(rawAmount: string): number | null {
  let normalized = rawAmount.replace(/\$/g, "").replace(/\s+/g, "");
  const hasComma = normalized.includes(",");
  const hasDot = normalized.includes(".");

  if (hasComma && hasDot) {
    const lastComma = normalized.lastIndexOf(",");
    const lastDot = normalized.lastIndexOf(".");
    if (lastComma > lastDot) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = normalized.replace(/,/g, "");
    }
  } else if (hasComma) {
    if (/,\d{2}$/.test(normalized)) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = normalized.replace(/,/g, "");
    }
  } else if (hasDot) {
    if (!/\.\d{2}$/.test(normalized)) {
      normalized = normalized.replace(/\./g, "");
    }
  }

  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function selectPrimaryAmount(line: string): { value: number; token: string } | null {
  const matches = [...line.matchAll(AMOUNT_REGEX)];
  if (matches.length === 0) {
    return null;
  }

  const parsed = matches
    .map((match) => {
      const token = match[0];
      const value = parseAmount(token);
      return value ? { value, token } : null;
    })
    .filter(Boolean) as Array<{ value: number; token: string }>;

  if (parsed.length === 0) {
    return null;
  }

  // Prefer the largest non-zero amount; statements often include a second 0,00 column.
  parsed.sort((a, b) => b.value - a.value);
  return parsed[0];
}

function inferMerchant(line: string, dateRaw: string | null): string {
  let merchant = line.replace(AMOUNT_REGEX, " ");
  if (dateRaw) {
    merchant = merchant.replace(dateRaw, "");
  }

  merchant = merchant
    .replace(/\b\d{4,}\b/g, " ")
    .replace(/\b(?:cuota|comprobante|pesos|dolares|referencia|fecha)\b/gi, " ")
    .replace(/[*:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return merchant;
}

function normalizeForChecks(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function isRateOrSummaryLine(normalized: string): boolean {
  if (normalized.includes("%")) {
    return true;
  }
  return RATE_OR_SUMMARY_TERMS.some((term) => normalized.includes(term));
}

function isLikelyHeaderLine(normalized: string, hasDate: boolean): boolean {
  if (hasDate) {
    return false;
  }

  if (TABLE_HEADER_TERMS.some((term) => normalized.includes(term))) {
    return true;
  }

  return false;
}

function looksLikeTransactionLine(
  normalized: string,
  hasDate: boolean,
  detailsSectionPresent: boolean
): boolean {
  if (detailsSectionPresent) {
    return hasDate;
  }

  if (hasDate) {
    return true;
  }

  return /compra|consumo|debito|suscrip|subscription|netflix|spotify|amazon|mercadopago|paypal|google|apple/i.test(
    normalized
  );
}

export function parseExpensesFromText(text: string): ParsedExpense[] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const detailsSectionPresent = lines.some((line) =>
    normalizeForChecks(line).includes("detalle del consumo")
  );
  let insideDetailsSection = !detailsSectionPresent;

  const expenses: ParsedExpense[] = [];

  for (const line of lines) {
    const normalized = normalizeForChecks(line);

    if (detailsSectionPresent && normalized.includes("detalle del consumo")) {
      insideDetailsSection = true;
      continue;
    }

    if (detailsSectionPresent && !insideDetailsSection) {
      continue;
    }

    const dateMatch = line.match(DATE_REGEX);
    const hasDate = Boolean(dateMatch);

    if (isRateOrSummaryLine(normalized) || isLikelyHeaderLine(normalized, hasDate)) {
      continue;
    }

    if (!looksLikeTransactionLine(normalized, hasDate, detailsSectionPresent)) {
      continue;
    }

    const primaryAmount = selectPrimaryAmount(line);
    if (!primaryAmount) {
      continue;
    }

    const amount = primaryAmount.value;
    if (!amount || amount <= 0) {
      continue;
    }

    const merchant = inferMerchant(line, dateMatch?.[0] ?? null);
    if (merchant.length < 2 || !/\p{L}/u.test(merchant)) {
      continue;
    }

    const id = `${merchant}-${amount}-${expenses.length}`;

    expenses.push({
      id,
      merchant,
      merchantNormalized: normalizeMerchantName(merchant),
      amount,
      currency: "USD",
      dateRaw: dateMatch?.[0] ?? null,
      sourceLine: line
    });

    if (expenses.length >= 500) {
      break;
    }
  }

  return expenses;
}
