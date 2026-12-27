import { BN_CALC_EXACT } from "@/i18n/bn-calc-exact";
import { BN_PHRASES, BN_WORDS } from "@/i18n/bn-calc-glossary";

const SORTED_PHRASE_ENTRIES = Object.entries(BN_PHRASES).sort(
  (a, b) => b[0].length - a[0].length
);

const MONTH_MAP: Record<string, string> = {
  January: "জানুয়ারি",
  February: "ফেব্রুয়ারি",
  March: "মার্চ",
  April: "এপ্রিল",
  May: "মে",
  June: "জুন",
  July: "জুলাই",
  August: "আগস্ট",
  September: "সেপ্টেম্বর",
  October: "অক্টোবর",
  November: "নভেম্বর",
  December: "ডিসেম্বর",
  Jan: "জানু",
  Feb: "ফেব",
  Mar: "মার্চ",
  Apr: "এপ্রি",
  Jun: "জুন",
  Jul: "জুলা",
  Aug: "আগ",
  Sep: "সেপ্টে",
  Oct: "অক্টো",
  Nov: "নভে",
  Dec: "ডিসে",
};

const PATTERN_RULES: Array<[RegExp, string]> = [
  [/^Year\s+(\d+)$/i, "বছর $1"],
  [/^Month\s+(\d+)$/i, "মাস $1"],
  [/^Week\s+(\d+)$/i, "সপ্তাহ $1"],
  [/^Day\s+(\d+)$/i, "দিন $1"],
  [/^Hour\s+(\d+)$/i, "ঘণ্টা $1"],
  [/^Tier\s+(\d+)$/i, "স্তর $1"],
  [/^Batch\s+(\d+)$/i, "ব্যাচ $1"],
  [/^Debt\s+(\d+)$/i, "ঋণ $1"],
  [/^Option\s+([A-Z0-9]+)$/i, "বিকল্প $1"],
  [/^Variant\s+([A-Z0-9]+)$/i, "সংস্করণ $1"],
  [/^Item\s+(\d+)$/i, "আইটেম $1"],
  [/^Stage\s+(\d+)$/i, "পর্যায় $1"],
  [/^Level\s+(\d+)$/i, "স্তর $1"],
  [/^Phase\s+(\d+)$/i, "দশা $1"],
  [/^Round\s+(\d+)$/i, "রাউন্ড $1"],
  [/^(\d+)(?:st|nd|rd|th)\s+%ile(.*)$/i, "$1তম পার্সেন্টাইল$2"],
  [/^(\d+)(?:st|nd|rd|th)\s+percentile(.*)$/i, "$1তম পার্সেন্টাইল$2"],
  [/^(\d+)\s*[-–]\s*Min\s+Recovery/i, "$1 মিনিট পুনরুদ্ধার"],
  [/^(\d+)\s*%\s+of\s+/i, "$1% — "],
  [/^(\d+)\s+years?$/i, "$1 বছর"],
  [/^(\d+)\s+months?$/i, "$1 মাস"],
  [/^(\d+)\s+weeks?$/i, "$1 সপ্তাহ"],
  [/^(\d+)\s+days?$/i, "$1 দিন"],
  [/^(\d+)\s+hours?$/i, "$1 ঘণ্টা"],
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Keep known uppercase acronyms / SI symbols untouched
const PRESERVE_UPPER = new Set([
  "USD", "EUR", "GBP", "JPY", "CNY", "SAR", "AED", "CHF", "CAD", "AUD", "INR", "BRL", "TRY", "KRW", "RUB", "MXN", "PLN", "SEK", "NOK", "DKK", "ZAR", "SGD", "HKD", "EGP", "KWD", "QAR", "OMR", "BHD", "JOD", "MAD", "TND", "BDT",
  "ISO", "UTC", "GMT", "DST", "IEEE", "IEC", "NIST", "OSHA", "NIOSH", "EPA", "FDA", "EFSA", "USDA", "CDC", "WHO", "NIH", "ADA", "AHA", "ACC", "ESC", "KDIGO", "IOM", "AAP", "ACSM", "EWGSOP", "NOAA", "GAAP", "BISG", "KDP", "POD", "IATA", "OEM", "POSIX",
  "ROI", "ROAS", "CAGR", "IRR", "NPV", "DCF", "WACC", "NOI", "DTI", "APR", "APY", "LTV", "CAC", "ARPU", "MRR", "ARR", "AOV", "EPC", "CTR", "CPM", "CPC", "ECPM", "RPM", "KPI", "CPA", "VAT", "GST", "MSRP", "EOQ", "DSI", "LCL", "CBM", "FIRE", "DCA", "FX", "ETF", "YTM", "HODL", "AMM", "LP", "DEFI", "SLA",
  "BMI", "BMR", "RMR", "TDEE", "BRI", "BAI", "ABSI", "LBM", "FFMI", "BSA", "HRR", "MAP", "RPP", "FVC", "FEV1", "SPO2", "HBA1C", "IFCC", "EAG", "EGFR", "CKD", "UACR", "HOMA", "QUICKI", "BAC", "VO2", "MET", "METS", "REM", "IVF", "LMP", "EDD", "DRI", "RDA", "NRF", "GI", "GL", "ABO", "RH", "HDL", "LDL", "TG", "AIP", "APGAR", "IU", "MCG",
  "CPU", "GPU", "VCPU", "RAM", "VRAM", "SSD", "HDD", "RAID", "CCTV", "FPS", "BPS", "KBPS", "MBPS", "GBPS", "KB", "MB", "GB", "TB", "PB", "KIB", "MIB", "GIB", "TIB", "IPV4", "IPV6", "CIDR", "VLAN", "HEX", "RGB", "HSV", "WCAG", "HTML", "CSS", "API", "LLM", "AI", "FP16", "INT4", "KV", "LED", "LCD", "PPI", "HDMI", "USB", "MP", "HD", "FHD", "UHD", "LFO", "BPM", "SPL", "ISBN", "GSM", "BF", "CDW", "ESIM", "SIM", "EU", "US", "UK", "FR", "DE", "JP", "AU", "CA", "IT", "PT", "ES", "RU", "CN", "IN", "KR", "TR", "BN", "BD",
  "DC", "AC", "KW", "KWH", "KVA", "KVAR", "MPPT", "PV", "BTU", "AH", "WH", "MAH", "HZ", "KHZ", "MHZ", "GHZ", "THZ", "EV", "NM", "CM", "MM", "KM", "ML", "MG", "KG", "LB", "LBS", "OZ", "MPH", "KPH", "MPG", "L", "M", "G", "S", "H", "W", "V", "A", "K", "C", "F", "R", "N", "J", "PA", "KPA", "BAR", "ATM", "DB", "MAR", "LOGMAR", "GPA", "CGPA", "ECTS", "WPM", "PEMDAS", "BODMAS", "GCD", "LCM", "HCF", "MOD", "XOR", "NPR", "NCR", "SIN", "COS", "TAN", "CO2", "PH", "POH", "DNA", "RNA", "EPA", "DHA", "NA", "FE", "SO", "EN",
]);

export function translateCalcLabelToBengali(label: string): string {
  if (!label) return label;
  const trimmed = label.trim();
  if (!trimmed) return label;

  // 1. Exact native Bengali dictionary hit
  if (BN_CALC_EXACT[trimmed]) return BN_CALC_EXACT[trimmed];

  // 2. Skip pure numbers / symbols / codes
  if (/^[\d\s.,%+\-/:×÷=()<>°µΩ⁺⁻²³]+$/.test(trimmed)) return label;

  // 3. Structural pattern rules
  for (const [rx, repl] of PATTERN_RULES) {
    if (rx.test(trimmed)) {
      return trimmed.replace(rx, repl);
    }
  }

  let out = trimmed;

  // 4. Replace full English month names
  for (const [enM, bnM] of Object.entries(MONTH_MAP)) {
    const rx = new RegExp(`\\b${enM}\\b`, "g");
    out = out.replace(rx, bnM);
  }

  // 5. Longest-first multi-word phrases
  for (const [enPhrase, bnPhrase] of SORTED_PHRASE_ENTRIES) {
    if (out.toLowerCase().includes(enPhrase.toLowerCase())) {
      const rx = new RegExp(`\\b${escapeRegExp(enPhrase)}\\b`, "gi");
      out = out.replace(rx, bnPhrase);
    }
  }

  // 6. Word-level fallback for remaining English words (keeping standard scientific units/acronyms)
  out = out.replace(/\b([A-Za-z][A-Za-z'-]*)\b/g, (word) => {
    const upper = word.toUpperCase();
    if (PRESERVE_UPPER.has(upper)) return word;
    const lower = word.toLowerCase();
    const mapped = BN_WORDS[lower];
    if (!mapped) return word;
    return mapped;
  });

  // Clean minor spacing artifacts
  out = out.replace(/\s+/g, " ").trim();
  return out;
}
