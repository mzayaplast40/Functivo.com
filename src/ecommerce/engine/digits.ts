const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const DEVANAGARI_DIGITS = "०१२३४५६७८९";
const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

function mapDigitChar(ch: string): string {
  const ai = ARABIC_INDIC.indexOf(ch);
  if (ai >= 0) return String(ai);
  const pi = PERSIAN_DIGITS.indexOf(ch);
  if (pi >= 0) return String(pi);
  const di = DEVANAGARI_DIGITS.indexOf(ch);
  if (di >= 0) return String(di);
  const bi = BENGALI_DIGITS.indexOf(ch);
  if (bi >= 0) return String(bi);
  return ch;
}

/**
 * Normalizes multilingual digits (Eastern Arabic, Persian, Devanagari, Bengali),
 * localized decimal/grouping separators (٫, ٬, EU comma vs grouping comma/dot),
 * spaces/NBSP, and Unicode minus (−) into clean ASCII numeric strings.
 */
export function normalizeLocalizedNumberString(raw: string): string {
  if (!raw) return "";
  let s = raw
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .replace(/[\u00A0\u200B\u202F\u200E\u200F\u2066-\u2069\s]/g, "")
    .replace(/\u066C/g, "") // Arabic thousands separator ٬
    .replace(/\u066B/g, "."); // Arabic decimal separator ٫

  let mapped = "";
  for (let i = 0; i < s.length; i++) {
    mapped += mapDigitChar(s[i]);
  }
  s = mapped.replace(/[^0-9.,\-]/g, "");

  if (!s) return "";

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");

  if (hasComma && hasDot) {
    // Whichever appears last is the decimal separator
    const lastComma = s.lastIndexOf(",");
    const lastDot = s.lastIndexOf(".");
    if (lastComma > lastDot) {
      // European "1.234,56" -> "1234.56"
      s = s.replace(/\./g, "").replace(/,/g, ".");
    } else {
      // US/UK "1,234.56" -> "1234.56"
      s = s.replace(/,/g, "");
    }
  } else if (hasComma && !hasDot) {
    const parts = s.split(",");
    if (parts.length > 2) {
      // Multiple commas like "1,234,567" => grouping commas
      s = parts.join("");
    } else {
      // Single comma: decimal comma if 1 or 2 digits follow, or doesn't look like strict 3-digit grouping
      // Note: "12,5" -> 12.5, "75,25" -> 75.25, "1,234" -> ambiguous, treat as decimal if <=2 digits or 1,234 -> wait:
      // PRD example: "1 234,5" or "1.234,5" vs "1,234.50". If exactly 3 digits after comma and integer part > 0 & not "0", wait: in EU 1,234 can mean 1.234, while "1,234" in US is 1234. Usually 1-2 or >=4 digits after comma => decimal; 3 digits with leading "0," => 0.xxx.
      const frac = parts[1];
      if (parts[0] === "0" || parts[0] === "-0" || frac.length !== 3) {
        s = `${parts[0]}.${frac}`;
      } else {
        // Default single comma with 3 trailing digits: treat as grouping unless caller passes decimal
        s = parts.join("");
      }
    }
  }

  return s;
}

export function parseLocalizedNumber(raw: string | number | undefined, fallback = 0): number {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : fallback;
  }
  if (typeof raw !== "string") return fallback;
  const normalized = normalizeLocalizedNumberString(raw);
  if (!normalized || normalized === "-" || normalized === ".") return fallback;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}
