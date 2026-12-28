import { UR_CALC_EXACT } from "@/i18n/ur-calc-exact";
import { UR_PHRASES, UR_WORDS } from "@/i18n/ur-calc-glossary";

const SORTED_PHRASE_ENTRIES = Object.entries(UR_PHRASES).sort(
  (a, b) => b[0].length - a[0].length
);

const MONTH_MAP: Record<string, string> = {
  January: "جنوری",
  February: "فروری",
  March: "مارچ",
  April: "اپریل",
  May: "مئی",
  June: "جون",
  July: "جولائی",
  August: "اگست",
  September: "ستمبر",
  October: "اکتوبر",
  November: "نومبر",
  December: "دسمبر",
  Jan: "جنوری",
  Feb: "فروری",
  Mar: "مارچ",
  Apr: "اپریل",
  Jun: "جون",
  Jul: "جولائی",
  Aug: "اگست",
  Sep: "ستمبر",
  Oct: "اکتوبر",
  Nov: "نومبر",
  Dec: "دسمبر",
};

const PATTERN_RULES: Array<[RegExp, string]> = [
  [/^Year\s+(\d+)$/i, "سال $1"],
  [/^Month\s+(\d+)$/i, "مہینہ $1"],
  [/^Week\s+(\d+)$/i, "ہفتہ $1"],
  [/^Day\s+(\d+)$/i, "دن $1"],
  [/^Hour\s+(\d+)$/i, "گھنٹہ $1"],
  [/^Tier\s+(\d+)$/i, "درجہ $1"],
  [/^Batch\s+(\d+)$/i, "بیچ $1"],
  [/^Debt\s+(\d+)$/i, "قرض $1"],
  [/^Option\s+([A-Z0-9]+)$/i, "آپشن $1"],
  [/^Variant\s+([A-Z0-9]+)$/i, "ورژن $1"],
  [/^Item\s+(\d+)$/i, "شے $1"],
  [/^Stage\s+(\d+)$/i, "مرحلہ $1"],
  [/^Level\s+(\d+)$/i, "لیول $1"],
  [/^Phase\s+(\d+)$/i, "فیز $1"],
  [/^Round\s+(\d+)$/i, "راؤنڈ $1"],
  [/^(\d+)(?:st|nd|rd|th)\s+%ile(.*)$/i, "$1 واں پرسنٹائل$2"],
  [/^(\d+)(?:st|nd|rd|th)\s+percentile(.*)$/i, "$1 واں پرسنٹائل$2"],
  [/^(\d+)\s*[-–]\s*Min\s+Recovery/i, "$1 منٹ بحالی"],
  [/^(\d+)\s*%\s+of\s+/i, "$1% از "],
  [/^(\d+)\s+years?$/i, "$1 سال"],
  [/^(\d+)\s+months?$/i, "$1 ماہ"],
  [/^(\d+)\s+weeks?$/i, "$1 ہفتے"],
  [/^(\d+)\s+days?$/i, "$1 دن"],
  [/^(\d+)\s+hours?$/i, "$1 گھنٹے"],
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// بین الاقوامی سائنسی، مالیاتی اور اکائی مخففات محفوظ رکھیں
const PRESERVE_UPPER = new Set([
  "USD", "EUR", "GBP", "JPY", "CNY", "SAR", "AED", "CHF", "CAD", "AUD", "INR", "BRL", "TRY", "KRW", "RUB", "MXN", "PLN", "SEK", "NOK", "DKK", "ZAR", "SGD", "HKD", "EGP", "KWD", "QAR", "OMR", "BHD", "JOD", "MAD", "TND", "BDT", "IDR", "PKR",
  "ISO", "UTC", "GMT", "DST", "IEEE", "IEC", "NIST", "OSHA", "NIOSH", "EPA", "FDA", "EFSA", "USDA", "CDC", "WHO", "NIH", "ADA", "AHA", "ACC", "ESC", "KDIGO", "IOM", "AAP", "ACSM", "EWGSOP", "NOAA", "GAAP", "BISG", "KDP", "POD", "IATA", "OEM", "POSIX",
  "ROI", "ROAS", "CAGR", "IRR", "NPV", "DCF", "WACC", "NOI", "DTI", "APR", "APY", "LTV", "CAC", "ARPU", "MRR", "ARR", "AOV", "EPC", "CTR", "CPM", "CPC", "ECPM", "RPM", "KPI", "CPA", "VAT", "GST", "MSRP", "EOQ", "DSI", "LCL", "CBM", "FIRE", "DCA", "FX", "ETF", "YTM", "HODL", "AMM", "LP", "DEFI", "SLA",
  "BMI", "BMR", "RMR", "TDEE", "BRI", "BAI", "ABSI", "LBM", "FFMI", "BSA", "HRR", "MAP", "RPP", "FVC", "FEV1", "SPO2", "HBA1C", "IFCC", "EAG", "EGFR", "CKD", "UACR", "HOMA", "QUICKI", "BAC", "VO2", "MET", "METS", "REM", "IVF", "LMP", "EDD", "DRI", "RDA", "NRF", "GI", "GL", "ABO", "RH", "HDL", "LDL", "TG", "AIP", "APGAR", "IU", "MCG",
  "CPU", "GPU", "VCPU", "RAM", "VRAM", "SSD", "HDD", "RAID", "CCTV", "FPS", "BPS", "KBPS", "MBPS", "GBPS", "KB", "MB", "GB", "TB", "PB", "KIB", "MIB", "GIB", "TIB", "IPV4", "IPV6", "CIDR", "VLAN", "HEX", "RGB", "HSV", "WCAG", "HTML", "CSS", "API", "LLM", "AI", "FP16", "INT4", "KV", "LED", "LCD", "PPI", "HDMI", "USB", "MP", "HD", "FHD", "UHD", "LFO", "BPM", "SPL", "ISBN", "GSM", "BF", "CDW", "ESIM", "SIM", "EU", "US", "UK", "FR", "DE", "JP", "AU", "CA", "IT", "PT", "ES", "RU", "CN", "IN", "KR", "TR", "BN", "BD", "ID", "UR", "PK",
  "DC", "AC", "KW", "KWH", "KVA", "KVAR", "MPPT", "PV", "BTU", "AH", "WH", "MAH", "HZ", "KHZ", "MHZ", "GHZ", "THZ", "EV", "NM", "CM", "MM", "KM", "ML", "MG", "KG", "LB", "LBS", "OZ", "MPH", "KPH", "MPG", "L", "M", "G", "S", "H", "W", "V", "A", "K", "C", "F", "R", "N", "J", "PA", "KPA", "BAR", "ATM", "DB", "MAR", "LOGMAR", "GPA", "CGPA", "ECTS", "WPM", "PEMDAS", "BODMAS", "GCD", "LCM", "HCF", "MOD", "XOR", "NPR", "NCR", "SIN", "COS", "TAN", "CO2", "PH", "POH", "DNA", "RNA", "EPA", "DHA", "NA", "FE", "SO", "EN",
]);

export function translateCalcLabelToUrdu(label: string): string {
  if (!label) return label;
  const trimmed = label.trim();
  if (!trimmed) return label;

  // 1. درست لغت مطابقت
  if (UR_CALC_EXACT[trimmed]) return UR_CALC_EXACT[trimmed];

  // 2. خالص اعداد / علامات / کوڈ چھوڑ دیں
  if (/^[\d\s.,%+\-/:×÷=()<>°µΩ⁺⁻²³]+$/.test(trimmed)) return label;

  // 3. ساختی نمونے
  for (const [rx, repl] of PATTERN_RULES) {
    if (rx.test(trimmed)) {
      return trimmed.replace(rx, repl);
    }
  }

  let out = trimmed;

  // 4. انگریزی مہینوں کے نام
  for (const [enM, urM] of Object.entries(MONTH_MAP)) {
    const rx = new RegExp(`\\b${enM}\\b`, "g");
    out = out.replace(rx, urM);
  }

  // 5. طویل ترین کثیر لفظی جملے پہلے
  for (const [enPhrase, urPhrase] of SORTED_PHRASE_ENTRIES) {
    if (out.toLowerCase().includes(enPhrase.toLowerCase())) {
      const rx = new RegExp(`\\b${escapeRegExp(enPhrase)}\\b`, "gi");
      out = out.replace(rx, urPhrase);
    }
  }

  // 6. باقی انگریزی اصطلاحات کے لیے لفظی ترجمہ (بشمول ہائفن والے مرکب الفاظ)
  out = out.replace(/\b([A-Za-z][A-Za-z'-]*)\b/g, (word) => {
    const upper = word.toUpperCase();
    if (PRESERVE_UPPER.has(upper)) return word;
    const lower = word.toLowerCase();
    const mapped = UR_WORDS[lower];
    if (mapped) return mapped;
    if (word.includes("-")) {
      const parts = word.split("-");
      const translated = parts.map((p) => {
        const pu = p.toUpperCase();
        if (PRESERVE_UPPER.has(pu)) return p;
        return UR_WORDS[p.toLowerCase()] || p;
      });
      if (translated.some((t, idx) => t !== parts[idx])) {
        return translated.join(" ");
      }
    }
    return word;
  });

  out = out.replace(/\s+/g, " ").trim();
  return out;
}

// نتیجے کی قدروں اور جدول کے خانوں کے لیے محفوظ مترجم (اعداد، کرنسی اور تاریخ کو نہیں چھیڑتا)
export function translateCalcValueToUrdu(val: string): string {
  if (!val) return val;
  const trimmed = val.trim();
  if (!trimmed) return val;
  if (/[\u0600-\u06FF]/.test(trimmed)) return val;
  if (UR_CALC_EXACT[trimmed]) return UR_CALC_EXACT[trimmed];
  // خالص اعداد، علامات، کرنسی رقم (Rs / $ / € / £)، ISO تاریخ یا فیصد چھوڑ دیں
  if (/^[−+\-–—$€£¥₹৳₨\d.,:/%\s()×÷=°µΩ]+$/.test(trimmed)) return val;
  if (/^(?:Rs|PKR|USD|EUR|GBP|SAR|AED|TRY|INR|BDT|IDR|JPY|KRW|CNY|RUB|BRL)\s*[−+\-–—\d.,:/%\s]+$/i.test(trimmed)) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return val;
  // مختصر اکائیوں والی قدریں جیسے "85g Au" یا "24k" یا "32.5%" چھوڑ دیں
  if (/^[−+\-]?\d+(?:[.,]\d+)?\s*(?:%|°C|°F|°|g|kg|mg|mcg|ml|L|m|cm|mm|km|ft|in|yd|lb|lbs|oz|h|hr|hrs|m|min|s|sec|w|W|kW|kWh|MWh|mAh|Ah|Wh|V|A|Hz|kHz|MHz|GHz|dB|kcal|cal|Mbps|Gbps|KB|MB|GB|TB|ppm|ppb|psi|bar|kPa|Pa|Au|k)(?:\s+[A-Za-z]{1,2})?$/i.test(trimmed)) {
    return val;
  }
  // کم از کم 3 حروف والے انگریزی الفاظ موجود ہونے پر ترجمہ کریں
  if (!/[A-Za-z]{3,}/.test(trimmed)) return val;
  return translateCalcLabelToUrdu(trimmed);
}

