import type { CategoryId } from "@/lib/calc-suites/types";
import type { LocaleCode } from "@/i18n/translations";
import { METHODOLOGY_KO_BY_CATEGORY } from "@/i18n/methodology-ko";
import { METHODOLOGY_IT_BY_CATEGORY } from "@/i18n/methodology-it";

export interface MethodologyReference {
  source: string;
  standard: string;
  url?: string;
}

export interface CalcMethodology {
  basis: string;
  verificationNote: string;
  references: MethodologyReference[];
}

const DEFAULT_REFS: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "Time Value of Money & Amortization Standards" }],
  currency: [{ source: "ISO 4217", standard: "International Currency Codes & ECB Reference Rates" }],
  ecommerce: [{ source: "GAAP / Retail KPIs", standard: "Margin, Markup, ROAS & Break-Even Formulas" }],
  publishing: [{ source: "BISG / KDP", standard: "Print Spine, Bleed & Royalty Specifications" }],
  health: [{ source: "WHO / NIH", standard: "Evidence-Based Clinical & Nutritional Equations" }],
  construction: [{ source: "SI / Imperial", standard: "Area, Volume & Material Waste Estimation" }],
  energy: [{ source: "IEA / EIA", standard: "Power Consumption, Solar Output & Efficiency" }],
  tech: [{ source: "IEEE / IEC", standard: "Binary/Decimal Units & Networking Standards" }],
  scientific: [{ source: "NIST / SI", standard: "Standard Mathematical & Physical Constants" }],
  education: [{ source: "Academic Standards", standard: "Weighted GPA & Grading Scale Calculations" }],
  practical: [{ source: "Everyday Math", standard: "Percentage, Ratio & Unit Conversions" }],
  datetime: [{ source: "ISO 8601", standard: "Gregorian Calendar & Elapsed Time Arithmetic" }],
  travel: [{ source: "IATA / Great-Circle", standard: "Distance, Fuel, Pace & Trip Budgeting" }],
  trending: [{ source: "Standard Formulas", standard: "Verified Client-Side Mathematical Models" }],
};

const DEFAULT_REFS_IT: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "Standard per valore temporale del denaro e ammortamento" }],
  currency: [{ source: "ISO 4217", standard: "Codici valutari internazionali e tassi di riferimento BCE" }],
  ecommerce: [{ source: "GAAP / KPI retail", standard: "Formule per margine, ricarico, ROAS e punto di pareggio" }],
  publishing: [{ source: "BISG / KDP", standard: "Specifiche di dorso, abbondanza (bleed) e royalty di stampa" }],
  health: [{ source: "OMS / NIH", standard: "Equazioni cliniche e nutrizionali basate su evidenze" }],
  construction: [{ source: "SI / Imperiale", standard: "Stima di aree, volumi e percentuali di sfrido materiali" }],
  energy: [{ source: "IEA / EIA", standard: "Consumi elettrici, resa fotovoltaica ed efficienza" }],
  tech: [{ source: "IEEE / IEC", standard: "Unità binarie/decimali e standard di rete" }],
  scientific: [{ source: "NIST / SI", standard: "Costanti matematiche e fisiche standard" }],
  education: [{ source: "Standard accademici", standard: "Calcoli per medie ponderate e scale di valutazione" }],
  practical: [{ source: "Matematica pratica", standard: "Percentuali, rapporti e conversioni di unità" }],
  datetime: [{ source: "ISO 8601", standard: "Calendario gregoriano e aritmetica degli intervalli di tempo" }],
  travel: [{ source: "IATA / Ortodromica", standard: "Distanze, consumi carburante, ritmi e budget di viaggio" }],
  trending: [{ source: "Formule standard", standard: "Modelli matematici verificati lato client" }],
};

export function getCalcMethodology(
  _slug: string,
  category: CategoryId,
  locale: LocaleCode
): CalcMethodology {
  if (locale === "ko" && METHODOLOGY_KO_BY_CATEGORY[category]) {
    const ko = METHODOLOGY_KO_BY_CATEGORY[category];
    return {
      basis: ko.basis,
      verificationNote: ko.verificationNote,
      references: DEFAULT_REFS[category] || DEFAULT_REFS.practical,
    };
  }

  if (locale === "it" && METHODOLOGY_IT_BY_CATEGORY[category]) {
    const it = METHODOLOGY_IT_BY_CATEGORY[category];
    return {
      basis: it.basis,
      verificationNote: it.verificationNote,
      references: DEFAULT_REFS_IT[category] || DEFAULT_REFS_IT.practical,
    };
  }

  if (locale === "ar") {
    return {
      basis:
        "تعتمد هذه الحاسبة على معادلات قياسية وحتمية يتم تنفيذها محلياً بدقة الفاصلة العائمة دون تقريب مسبق.",
      verificationNote:
        "النتائج استرشادية لأغراض التخطيط والتعليم فقط. راجع المختص قبل القرارات المالية أو الطبية الحاسمة.",
      references: DEFAULT_REFS[category] || DEFAULT_REFS.practical,
    };
  }

  return {
    basis:
      "This calculator uses deterministic, standard mathematical formulas evaluated directly in your browser using full IEEE-754 floating-point precision.",
    verificationNote:
      "Results are informational estimates. Always verify critical financial, medical, tax, or engineering figures with a qualified professional.",
    references: DEFAULT_REFS[category] || DEFAULT_REFS.practical,
  };
}

export function getSchemaApplicationCategory(category: CategoryId): string {
  switch (category) {
    case "finance":
    case "currency":
    case "ecommerce":
      return "FinanceApplication";
    case "health":
      return "HealthApplication";
    case "education":
      return "EducationalApplication";
    case "tech":
      return "DeveloperApplication";
    case "travel":
      return "TravelApplication";
    default:
      return "UtilitiesApplication";
  }
}
