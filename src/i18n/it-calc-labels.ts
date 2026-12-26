import { IT_CALC_EXACT } from "@/i18n/it-calc-exact";
import { IT_PHRASES, IT_WORDS } from "@/i18n/it-calc-glossary";

const SORTED_PHRASE_ENTRIES = Object.entries(IT_PHRASES).sort(
  (a, b) => b[0].length - a[0].length
);

const MONTH_MAP: Record<string, string> = {
  January: "Gennaio",
  February: "Febbraio",
  March: "Marzo",
  April: "Aprile",
  May: "Maggio",
  June: "Giugno",
  July: "Luglio",
  August: "Agosto",
  September: "Settembre",
  October: "Ottobre",
  November: "Novembre",
  December: "Dicembre",
  Jan: "Gen",
  Feb: "Feb",
  Mar: "Mar",
  Apr: "Apr",
  Jun: "Giu",
  Jul: "Lug",
  Aug: "Ago",
  Sep: "Set",
  Oct: "Ott",
  Nov: "Nov",
  Dec: "Dic",
};

const PATTERN_RULES: Array<[RegExp, string | ((...args: string[]) => string)]> = [
  [/^Year\s+(\d+)$/i, "Anno $1"],
  [/^Month\s+(\d+)$/i, "Mese $1"],
  [/^Week\s+(\d+)$/i, "Settimana $1"],
  [/^Day\s+(\d+)$/i, "Giorno $1"],
  [/^Hour\s+(\d+)$/i, "Ora $1"],
  [/^Tier\s+(\d+)$/i, "Fascia $1"],
  [/^Batch\s+(\d+)$/i, "Lotto $1"],
  [/^Debt\s+(\d+)$/i, "Debito $1"],
  [/^Option\s+([A-Z0-9]+)$/i, "Opzione $1"],
  [/^Variant\s+([A-Z0-9]+)$/i, "Variante $1"],
  [/^Item\s+(\d+)$/i, "Voce $1"],
  [/^Stage\s+(\d+)$/i, "Fase $1"],
  [/^Level\s+(\d+)$/i, "Livello $1"],
  [/^Phase\s+(\d+)$/i, "Fase $1"],
  [/^Round\s+(\d+)$/i, "Round $1"],
  [/^(\d+)(?:st|nd|rd|th)\s+%ile(.*)$/i, "$1° percentile$2"],
  [/^(\d+)(?:st|nd|rd|th)\s+percentile(.*)$/i, "$1° percentile$2"],
  [/^(\d+)\s*[-–]\s*Min\s+Recovery/i, "Recupero a $1 min"],
  [/^(\d+)\s*%\s+of\s+/i, "$1% di "],
  [/^(\d+)\s+years?$/i, "$1 anni"],
  [/^(\d+)\s+months?$/i, "$1 mesi"],
  [/^(\d+)\s+weeks?$/i, "$1 settimane"],
  [/^(\d+)\s+days?$/i, "$1 giorni"],
  [/^(\d+)\s+hours?$/i, "$1 ore"],
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Keep known uppercase acronyms / SI symbols untouched
const PRESERVE_UPPER = new Set([
  "USD", "EUR", "GBP", "JPY", "CNY", "SAR", "AED", "CHF", "CAD", "AUD", "INR", "BRL", "TRY", "KRW", "RUB", "MXN", "PLN", "SEK", "NOK", "DKK", "ZAR", "SGD", "HKD", "EGP", "KWD", "QAR", "OMR", "BHD", "JOD", "MAD", "TND",
  "ISO", "UTC", "GMT", "DST", "IEEE", "IEC", "NIST", "OSHA", "NIOSH", "EPA", "FDA", "EFSA", "USDA", "CDC", "WHO", "NIH", "ADA", "AHA", "ACC", "ESC", "KDIGO", "IOM", "AAP", "ACSM", "EWGSOP", "NOAA", "GAAP", "BISG", "KDP", "POD", "IATA", "OEM", "POSIX",
  "ROI", "ROAS", "CAGR", "IRR", "NPV", "DCF", "WACC", "NOI", "DTI", "APR", "APY", "LTV", "CAC", "ARPU", "MRR", "ARR", "AOV", "EPC", "CTR", "CPM", "CPC", "ECPM", "RPM", "KPI", "CPA", "VAT", "GST", "MSRP", "EOQ", "DSI", "LCL", "CBM", "FIRE", "DCA", "FX", "ETF", "YTM", "HODL", "AMM", "LP", "DEFI", "SLA",
  "BMI", "BMR", "RMR", "TDEE", "BRI", "BAI", "ABSI", "LBM", "FFMI", "BSA", "HRR", "MAP", "RPP", "FVC", "FEV1", "SPO2", "HBA1C", "IFCC", "EAG", "EGFR", "CKD", "UACR", "HOMA", "QUICKI", "BAC", "VO2", "MET", "METS", "REM", "IVF", "LMP", "EDD", "DRI", "RDA", "NRF", "GI", "GL", "ABO", "RH", "HDL", "LDL", "TG", "AIP", "APGAR", "IU", "MCG",
  "CPU", "GPU", "VCPU", "RAM", "VRAM", "SSD", "HDD", "RAID", "CCTV", "FPS", "BPS", "KBPS", "MBPS", "GBPS", "KB", "MB", "GB", "TB", "PB", "KIB", "MIB", "GIB", "TIB", "IPV4", "IPV6", "CIDR", "VLAN", "HEX", "RGB", "HSV", "WCAG", "HTML", "CSS", "API", "LLM", "AI", "FP16", "INT4", "KV", "LED", "LCD", "PPI", "HDMI", "USB", "MP", "HD", "FHD", "UHD", "CCTV", "LFO", "BPM", "SPL", "OSHA", "ISBN", "GSM", "BF", "CDW", "ESIM", "SIM", "EU", "US", "UK", "FR", "DE", "JP", "AU", "CA", "IT", "PT", "ES", "RU", "CN", "IN", "KR", "TR",
  "DC", "AC", "KW", "KWH", "KVA", "KVAR", "MPPT", "PV", "BTU", "AH", "WH", "MAH", "HZ", "KHZ", "MHZ", "GHZ", "THZ", "EV", "NM", "CM", "MM", "KM", "ML", "MG", "KG", "LB", "LBS", "OZ", "MPH", "KPH", "MPG", "L", "M", "G", "S", "H", "W", "V", "A", "K", "C", "F", "R", "N", "J", "PA", "KPA", "BAR", "ATM", "DB", "MAR", "LOGMAR", "GPA", "CGPA", "ECTS", "WPM", "CPM", "PEMDAS", "BODMAS", "GCD", "LCM", "HCF", "MOD", "XOR", "NPR", "NCR", "SIN", "COS", "TAN", "CO2", "PH", "POH", "DNA", "RNA", "EPA", "DHA", "NA", "CA", "MG", "FE", "SO", "EN",
]);

export function translateCalcLabelToItalian(label: string): string {
  if (!label) return label;
  const trimmed = label.trim();
  if (!trimmed) return label;

  // 1. Exact native dictionary hit
  if (IT_CALC_EXACT[trimmed]) return IT_CALC_EXACT[trimmed];

  // 2. Skip pure numbers / symbols / codes
  if (/^[\d\s.,%+\-/:×÷=()<>°µΩ⁺⁻²³]+$/.test(trimmed)) return label;

  // 3. Structural pattern rules
  for (const [rx, repl] of PATTERN_RULES) {
    if (rx.test(trimmed)) {
      if (typeof repl === "string") {
        return trimmed.replace(rx, repl);
      }
      return trimmed.replace(rx, repl);
    }
  }

  let out = trimmed;

  // 4. Replace full English month names
  for (const [enM, itM] of Object.entries(MONTH_MAP)) {
    const rx = new RegExp(`\\b${enM}\\b`, "g");
    out = out.replace(rx, itM);
  }

  // 5. Longest-first multi-word phrases
  for (const [enPhrase, itPhrase] of SORTED_PHRASE_ENTRIES) {
    if (out.toLowerCase().includes(enPhrase.toLowerCase())) {
      const rx = new RegExp(`\\b${escapeRegExp(enPhrase)}\\b`, "gi");
      out = out.replace(rx, itPhrase);
    }
  }

  // 6. Word-level fallback for any remaining English words
  out = out.replace(/\b([A-Za-z][A-Za-z'-]*)\b/g, (word) => {
    const upper = word.toUpperCase();
    if (PRESERVE_UPPER.has(upper)) return word;
    const lower = word.toLowerCase();
    const mapped = IT_WORDS[lower];
    if (!mapped) return word;
    // Preserve leading capitalization
    if (word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
      return mapped.charAt(0).toUpperCase() + mapped.slice(1);
    }
    return mapped;
  });

  // Clean minor spacing artifacts
  out = out.replace(/\s+/g, " ").trim();
  return out;
}
