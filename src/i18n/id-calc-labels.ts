import { ID_CALC_EXACT } from "@/i18n/id-calc-exact";
import { ID_PHRASES, ID_WORDS } from "@/i18n/id-calc-glossary";

const SORTED_PHRASE_ENTRIES = Object.entries(ID_PHRASES).sort(
  (a, b) => b[0].length - a[0].length
);

const MONTH_MAP: Record<string, string> = {
  January: "Januari",
  February: "Februari",
  March: "Maret",
  April: "April",
  May: "Mei",
  June: "Juni",
  July: "Juli",
  August: "Agustus",
  September: "September",
  October: "Oktober",
  November: "November",
  December: "Desember",
  Jan: "Jan",
  Feb: "Feb",
  Mar: "Mar",
  Apr: "Apr",
  Jun: "Jun",
  Jul: "Jul",
  Aug: "Agu",
  Sep: "Sep",
  Oct: "Okt",
  Nov: "Nov",
  Dec: "Des",
};

const PATTERN_RULES: Array<[RegExp, string]> = [
  [/^Year\s+(\d+)$/i, "Tahun $1"],
  [/^Month\s+(\d+)$/i, "Bulan $1"],
  [/^Week\s+(\d+)$/i, "Minggu $1"],
  [/^Day\s+(\d+)$/i, "Hari $1"],
  [/^Hour\s+(\d+)$/i, "Jam $1"],
  [/^Tier\s+(\d+)$/i, "Tingkat $1"],
  [/^Batch\s+(\d+)$/i, "Batch $1"],
  [/^Debt\s+(\d+)$/i, "Utang $1"],
  [/^Option\s+([A-Z0-9]+)$/i, "Opsi $1"],
  [/^Variant\s+([A-Z0-9]+)$/i, "Varian $1"],
  [/^Item\s+(\d+)$/i, "Item $1"],
  [/^Stage\s+(\d+)$/i, "Tahap $1"],
  [/^Level\s+(\d+)$/i, "Level $1"],
  [/^Phase\s+(\d+)$/i, "Fase $1"],
  [/^Round\s+(\d+)$/i, "Ronde $1"],
  [/^(\d+)(?:st|nd|rd|th)\s+%ile(.*)$/i, "Persentil ke-$1$2"],
  [/^(\d+)(?:st|nd|rd|th)\s+percentile(.*)$/i, "Persentil ke-$1$2"],
  [/^(\d+)\s*[-–]\s*Min\s+Recovery/i, "Pemulihan $1 menit"],
  [/^(\d+)\s*%\s+of\s+/i, "$1% dari "],
  [/^(\d+)\s+years?$/i, "$1 tahun"],
  [/^(\d+)\s+months?$/i, "$1 bulan"],
  [/^(\d+)\s+weeks?$/i, "$1 minggu"],
  [/^(\d+)\s+days?$/i, "$1 hari"],
  [/^(\d+)\s+hours?$/i, "$1 jam"],
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Pertahankan singkatan ilmiah/satuan/mata uang standar internasional
const PRESERVE_UPPER = new Set([
  "USD", "EUR", "GBP", "JPY", "CNY", "SAR", "AED", "CHF", "CAD", "AUD", "INR", "BRL", "TRY", "KRW", "RUB", "MXN", "PLN", "SEK", "NOK", "DKK", "ZAR", "SGD", "HKD", "EGP", "KWD", "QAR", "OMR", "BHD", "JOD", "MAD", "TND", "BDT", "IDR",
  "ISO", "UTC", "GMT", "DST", "IEEE", "IEC", "NIST", "OSHA", "NIOSH", "EPA", "FDA", "EFSA", "USDA", "CDC", "WHO", "NIH", "ADA", "AHA", "ACC", "ESC", "KDIGO", "IOM", "AAP", "ACSM", "EWGSOP", "NOAA", "GAAP", "BISG", "KDP", "POD", "IATA", "OEM", "POSIX",
  "ROI", "ROAS", "CAGR", "IRR", "NPV", "DCF", "WACC", "NOI", "DTI", "APR", "APY", "LTV", "CAC", "ARPU", "MRR", "ARR", "AOV", "EPC", "CTR", "CPM", "CPC", "ECPM", "RPM", "KPI", "CPA", "VAT", "GST", "MSRP", "EOQ", "DSI", "LCL", "CBM", "FIRE", "DCA", "FX", "ETF", "YTM", "HODL", "AMM", "LP", "DEFI", "SLA",
  "BMI", "BMR", "RMR", "TDEE", "BRI", "BAI", "ABSI", "LBM", "FFMI", "BSA", "HRR", "MAP", "RPP", "FVC", "FEV1", "SPO2", "HBA1C", "IFCC", "EAG", "EGFR", "CKD", "UACR", "HOMA", "QUICKI", "BAC", "VO2", "MET", "METS", "REM", "IVF", "LMP", "EDD", "DRI", "RDA", "NRF", "GI", "GL", "ABO", "RH", "HDL", "LDL", "TG", "AIP", "APGAR", "IU", "MCG",
  "CPU", "GPU", "VCPU", "RAM", "VRAM", "SSD", "HDD", "RAID", "CCTV", "FPS", "BPS", "KBPS", "MBPS", "GBPS", "KB", "MB", "GB", "TB", "PB", "KIB", "MIB", "GIB", "TIB", "IPV4", "IPV6", "CIDR", "VLAN", "HEX", "RGB", "HSV", "WCAG", "HTML", "CSS", "API", "LLM", "AI", "FP16", "INT4", "KV", "LED", "LCD", "PPI", "HDMI", "USB", "MP", "HD", "FHD", "UHD", "LFO", "BPM", "SPL", "ISBN", "GSM", "BF", "CDW", "ESIM", "SIM", "EU", "US", "UK", "FR", "DE", "JP", "AU", "CA", "IT", "PT", "ES", "RU", "CN", "IN", "KR", "TR", "BN", "BD", "ID",
  "DC", "AC", "KW", "KWH", "KVA", "KVAR", "MPPT", "PV", "BTU", "AH", "WH", "MAH", "HZ", "KHZ", "MHZ", "GHZ", "THZ", "EV", "NM", "CM", "MM", "KM", "ML", "MG", "KG", "LB", "LBS", "OZ", "MPH", "KPH", "MPG", "L", "M", "G", "S", "H", "W", "V", "A", "K", "C", "F", "R", "N", "J", "PA", "KPA", "BAR", "ATM", "DB", "MAR", "LOGMAR", "GPA", "CGPA", "ECTS", "WPM", "PEMDAS", "BODMAS", "GCD", "LCM", "HCF", "MOD", "XOR", "NPR", "NCR", "SIN", "COS", "TAN", "CO2", "PH", "POH", "DNA", "RNA", "EPA", "DHA", "NA", "FE", "SO", "EN",
]);

export function translateCalcLabelToIndonesian(label: string): string {
  if (!label) return label;
  const trimmed = label.trim();
  if (!trimmed) return label;

  // 1. Kecocokan kamus tepat
  if (ID_CALC_EXACT[trimmed]) return ID_CALC_EXACT[trimmed];

  // 2. Lewati angka murni / simbol / kode
  if (/^[\d\s.,%+\-/:×÷=()<>°µΩ⁺⁻²³]+$/.test(trimmed)) return label;

  // 3. Pola struktural
  for (const [rx, repl] of PATTERN_RULES) {
    if (rx.test(trimmed)) {
      return trimmed.replace(rx, repl);
    }
  }

  let out = trimmed;

  // 4. Nama bulan bahasa Inggris
  for (const [enM, idM] of Object.entries(MONTH_MAP)) {
    const rx = new RegExp(`\\b${enM}\\b`, "g");
    out = out.replace(rx, idM);
  }

  // 5. Frasa multi-kata terpanjang lebih dulu
  for (const [enPhrase, idPhrase] of SORTED_PHRASE_ENTRIES) {
    if (out.toLowerCase().includes(enPhrase.toLowerCase())) {
      const rx = new RegExp(`\\b${escapeRegExp(enPhrase)}\\b`, "gi");
      out = out.replace(rx, idPhrase);
    }
  }

  // 6. Penggantian tingkat kata untuk sisa istilah Inggris
  out = out.replace(/\b([A-Za-z][A-Za-z'-]*)\b/g, (word) => {
    const upper = word.toUpperCase();
    if (PRESERVE_UPPER.has(upper)) return word;
    const lower = word.toLowerCase();
    const mapped = ID_WORDS[lower];
    if (!mapped) return word;
    if (word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
      return mapped.charAt(0).toUpperCase() + mapped.slice(1);
    }
    return mapped;
  });

  out = out.replace(/\s+/g, " ").trim();
  return out;
}
