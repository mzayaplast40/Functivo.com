import { RU_CALC_EXACT, RU_PHRASES, RU_WORDS } from "@/i18n/ru-calc-exact";

const SORTED_PHRASE_ENTRIES = Object.entries(RU_PHRASES).sort(
  (a, b) => b[0].length - a[0].length
);

const MONTH_MAP: Record<string, string> = {
  January: "января",
  February: "февраля",
  March: "марта",
  April: "апреля",
  May: "мая",
  June: "июня",
  July: "июля",
  August: "августа",
  September: "сентября",
  October: "октября",
  November: "ноября",
  December: "декабря",
  Jan: "янв.",
  Feb: "фев.",
  Mar: "мар.",
  Apr: "апр.",
  Jun: "июн.",
  Jul: "июл.",
  Aug: "авг.",
  Sep: "сен.",
  Oct: "окт.",
  Nov: "ноя.",
  Dec: "дек.",
};

const PATTERN_RULES: Array<[RegExp, string]> = [
  [/^Year\s+(\d+)$/i, "Год $1"],
  [/^Month\s+(\d+)$/i, "Месяц $1"],
  [/^Week\s+(\d+)$/i, "Неделя $1"],
  [/^Day\s+(\d+)$/i, "День $1"],
  [/^Hour\s+(\d+)$/i, "Час $1"],
  [/^Tier\s+(\d+)$/i, "Уровень $1"],
  [/^Batch\s+(\d+)$/i, "Партия $1"],
  [/^Debt\s+(\d+)$/i, "Долг $1"],
  [/^Option\s+([A-Z0-9]+)$/i, "Вариант $1"],
  [/^Item\s+(\d+)$/i, "Позиция $1"],
  [/^Stage\s+(\d+)$/i, "Этап $1"],
  [/^Level\s+(\d+)$/i, "Уровень $1"],
  [/^Phase\s+(\d+)$/i, "Фаза $1"],
  [/^(\d+)\s+years?$/i, "$1 лет"],
  [/^(\d+)\s+months?$/i, "$1 мес."],
  [/^(\d+)\s+weeks?$/i, "$1 нед."],
  [/^(\d+)\s+days?$/i, "$1 дн."],
  [/^(\d+)\s+hours?$/i, "$1 ч"],
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const PRESERVE_UPPER = new Set([
  "USD", "EUR", "GBP", "JPY", "CNY", "SAR", "AED", "CHF", "CAD", "AUD", "INR", "BRL", "TRY", "KRW", "RUB", "MXN", "PLN", "SEK", "NOK", "DKK", "ZAR", "SGD", "HKD", "EGP", "BDT", "IDR", "PKR",
  "ISO", "UTC", "GMT", "DST", "IEEE", "IEC", "NIST", "OSHA", "NIOSH", "EPA", "FDA", "USDA", "CDC", "WHO", "NIH", "ADA", "AHA", "ACC", "ESC", "KDIGO", "IOM", "GAAP", "KDP", "POD", "IATA", "SI",
  "ROI", "ROAS", "CAGR", "IRR", "NPV", "DCF", "WACC", "NOI", "DTI", "APR", "APY", "LTV", "CAC", "ARPU", "MRR", "ARR", "AOV", "CTR", "CPM", "CPC", "RPM", "KPI", "CPA", "VAT", "GST", "FIRE", "DCA", "FX", "ETF", "YTM",
  "BMI", "BMR", "RMR", "TDEE", "BRI", "BAI", "LBM", "FFMI", "BSA", "HRR", "MAP", "SPO2", "HBA1C", "IFCC", "EAG", "EGFR", "CKD", "BAC", "VO2", "MET", "REM", "IVF", "LMP", "EDD", "HDL", "LDL", "IU", "MCG",
  "CPU", "GPU", "VCPU", "RAM", "VRAM", "SSD", "HDD", "RAID", "CCTV", "FPS", "KBPS", "MBPS", "GBPS", "KB", "MB", "GB", "TB", "PB", "IPV4", "IPV6", "CIDR", "HEX", "RGB", "HSV", "WCAG", "HTML", "CSS", "API", "LLM", "AI", "LED", "LCD", "PPI", "HDMI", "USB", "HD", "FHD", "UHD", "BPM", "SPL", "ISBN", "GSM",
  "DC", "AC", "KW", "KWH", "KVA", "MPPT", "PV", "BTU", "AH", "WH", "MAH", "HZ", "KHZ", "MHZ", "GHZ", "EV", "CM", "MM", "KM", "ML", "MG", "KG", "LB", "LBS", "OZ", "MPH", "KPH", "MPG", "DB", "LOGMAR", "GPA", "CGPA", "WPM", "PEMDAS", "GCD", "LCM", "MOD", "NPR", "NCR", "SIN", "COS", "TAN", "CO2", "PH", "POH", "DNA", "RNA", "CSV", "PNG", "PDF", "QR", "URL", "SEO",
]);

export function translateCalcLabelToRussian(label: string): string {
  if (!label) return label;
  const trimmed = label.trim();
  if (!trimmed) return label;
  if (RU_CALC_EXACT[trimmed]) return RU_CALC_EXACT[trimmed];
  if (/^[\d\s.,%+\-/:×÷=()<>°µΩ⁺⁻²³]+$/.test(trimmed)) return label;
  for (const [rx, repl] of PATTERN_RULES) {
    if (rx.test(trimmed)) return trimmed.replace(rx, repl);
  }
  let out = trimmed;
  for (const [enM, ruM] of Object.entries(MONTH_MAP)) {
    out = out.replace(new RegExp(`\\b${enM}\\b`, "g"), ruM);
  }
  for (const [enPhrase, ruPhrase] of SORTED_PHRASE_ENTRIES) {
    if (out.toLowerCase().includes(enPhrase.toLowerCase())) {
      out = out.replace(new RegExp(`\\b${escapeRegExp(enPhrase)}\\b`, "gi"), ruPhrase);
    }
  }
  out = out.replace(/\b([A-Za-z][A-Za-z'-]*)\b/g, (word) => {
    const upper = word.toUpperCase();
    if (PRESERVE_UPPER.has(upper)) return word;
    const mapped = RU_WORDS[word.toLowerCase()];
    if (mapped) return mapped;
    if (word.includes("-")) {
      const parts = word.split("-");
      const translated = parts.map((p) =>
        PRESERVE_UPPER.has(p.toUpperCase()) ? p : RU_WORDS[p.toLowerCase()] || p
      );
      if (translated.some((t, idx) => t !== parts[idx])) return translated.join(" ");
    }
    return word;
  });
  return out.replace(/\s+/g, " ").trim();
}

export function translateCalcValueToRussian(val: string): string {
  if (!val) return val;
  const trimmed = val.trim();
  if (!trimmed) return val;
  if (/[\u0400-\u04FF]/.test(trimmed)) return val;
  if (RU_CALC_EXACT[trimmed]) return RU_CALC_EXACT[trimmed];
  if (/^[−+\-–—$€£¥₹৳₨₽\d.,:/%\s()×÷=°µΩ]+$/.test(trimmed)) return val;
  if (/^(?:₽|Rs|PKR|USD|EUR|GBP|SAR|AED|TRY|INR|BDT|IDR|JPY|KRW|CNY|RUB|BRL)\s*[−+\-–—\d.,:/%\s]+$/i.test(trimmed)) return val;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return val;
  if (/^[−+\-]?\d+(?:[.,]\d+)?\s*(?:%|°C|°F|°|g|kg|mg|mcg|ml|L|m|cm|mm|km|ft|in|yd|lb|lbs|oz|h|hr|hrs|min|s|sec|W|kW|kWh|MWh|mAh|Ah|Wh|V|A|Hz|kHz|MHz|GHz|dB|kcal|cal|Mbps|Gbps|KB|MB|GB|TB|ppm|psi|bar|kPa|Pa|Au|k)(?:\s+[A-Za-z]{1,2})?$/i.test(trimmed)) {
    return val;
  }
  if (!/[A-Za-z]{3,}/.test(trimmed)) return val;
  return translateCalcLabelToRussian(trimmed);
}
