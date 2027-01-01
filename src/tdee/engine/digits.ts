const ARABIC_INDIC_START = 0x0660;
const EASTERN_ARABIC_START = 0x06f0;
const DEVANAGARI_START = 0x0966;
const BENGALI_START = 0x09e6;

/**
 * Normalizes localized numerals (Arabic-Indic ٠-٩, Eastern Arabic ۰-۹,
 * Devanagari ०-९, Bengali ০-৯), Arabic decimal separator (٫),
 * strips thousands separators (٬ / spaces / NBSP), and normalizes Unicode minus.
 */
export function normalizeLocalizedNumberInput(raw: string): string {
  if (!raw) return "";
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code >= ARABIC_INDIC_START && code <= ARABIC_INDIC_START + 9) {
      out += String(code - ARABIC_INDIC_START);
    } else if (code >= EASTERN_ARABIC_START && code <= EASTERN_ARABIC_START + 9) {
      out += String(code - EASTERN_ARABIC_START);
    } else if (code >= DEVANAGARI_START && code <= DEVANAGARI_START + 9) {
      out += String(code - DEVANAGARI_START);
    } else if (code >= BENGALI_START && code <= BENGALI_START + 9) {
      out += String(code - BENGALI_START);
    } else if (code === 0x066b) {
      // Arabic decimal separator
      out += ".";
    } else if (code === 0x066c || code === 0x00a0 || code === 0x2009 || code === 0x202f || code === 0x200c) {
      // Arabic thousands separator or spaces
      continue;
    } else if (code === 0x2212 || code === 0x2013 || code === 0x2014) {
      // Unicode minus / en-dash / em-dash
      out += "-";
    } else {
      out += raw[i];
    }
  }

  // Handle European/locale decimal comma vs thousands comma cleanly:
  // Strip spaces first
  out = out.replace(/\s+/g, "");
  // If there is a comma and NO dot:
  // - If multiple commas (e.g. 1,234,567), remove all commas (thousands).
  // - If single comma followed by exactly 3 digits and >= 1 digit before it AND string length > 4 (Wait: "75,5" is decimal; "1,200" could be thousands):
  //   Rule: if matches /^-?\d{1,3}(,\d{3})+$/, treat commas as thousands; otherwise replace single comma with dot.
  if (out.includes(",") && !out.includes(".")) {
    if (/^-?\d{1,3}(,\d{3})+$/.test(out)) {
      out = out.replace(/,/g, "");
    } else {
      out = out.replace(/,/g, ".");
    }
  } else {
    // Both dot and comma present -> strip commas as thousands separators
    out = out.replace(/,/g, "");
  }

  return out;
}

export function parseLocalizedNumber(raw: string | number, fallback = 0): number {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : fallback;
  }
  const normalized = normalizeLocalizedNumberInput(String(raw));
  if (!normalized || normalized === "-" || normalized === ".") {
    return fallback;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}
