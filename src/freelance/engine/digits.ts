/**
 * Normalize localized numeral digits (Eastern Arabic, Persian, Devanagari, Bengali)
 * and punctuation (decimal commas, Arabic decimal comma, thin spaces, Unicode minus)
 * into a standard JS numeric representation.
 */

const DIGIT_MAP: Record<string, string> = {
  // Eastern Arabic-Indic
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  // Extended Arabic-Indic (Persian/Urdu)
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  // Devanagari (Hindi)
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  // Bengali
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
};

export function normalizeLocalizedDigits(str: string): string {
  if (!str) return "";
  let out = "";
  for (const ch of str) {
    out += DIGIT_MAP[ch] ?? ch;
  }
  return out;
}

export function parseLocalizedNumber(raw: string | number | undefined | null): number {
  if (raw === undefined || raw === null) return 0;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;

  let s = String(raw).trim();
  if (!s) return 0;

  // Normalize Unicode minus / dashes
  s = s.replace(/[\u2212\u2013\u2014]/g, "-");

  // Normalize digits
  s = normalizeLocalizedDigits(s);

  // Replace Arabic decimal separator (U+066B)
  s = s.replace(/\u066B/g, ".");

  // Remove Arabic thousands separator (U+066C), apostrophes, spaces, non-breaking spaces
  s = s.replace(/[\u066C\u00A0\u202F\s']/g, "");

  // If both dot and comma exist:
  // e.g. "1,234.56" -> comma is thousands separator
  // e.g. "1.234,56" -> dot is thousands, comma is decimal
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");

  if (lastDot !== -1 && lastComma !== -1) {
    if (lastComma > lastDot) {
      // European format: 1.234,56
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      // Standard format: 1,234.56
      s = s.replace(/,/g, "");
    }
  } else if (lastComma !== -1 && lastDot === -1) {
    // Single comma: could be 1234,5 (decimal) or 1,234 (thousands)
    // If comma has exactly 3 digits after it and it's the only one, wait, e.g. "120,5" is decimal
    // If comma followed by 1 or 2 digits, definitely decimal: "123,45" -> "123.45"
    const parts = s.split(",");
    if (parts.length === 2 && parts[1].length !== 3) {
      s = s.replace(",", ".");
    } else if (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3) {
      // e.g. "1,234" -> 1234
      s = s.replace(",", "");
    } else {
      s = s.replace(/,/g, "");
    }
  }

  // Strip any remaining non-numeric characters except leading minus and dot
  s = s.replace(/[^0-9.-]/g, "");

  const val = parseFloat(s);
  return Number.isFinite(val) ? val : 0;
}
