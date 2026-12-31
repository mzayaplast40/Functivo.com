import fs from "fs";
import path from "path";
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en";
import type { ExpansionPhase5Bundle } from "../src/i18n/expansion/phase5/types";

function writeBundle(code: string, bundle: ExpansionPhase5Bundle) {
  const codeUpper = code.toUpperCase();
  const filePath = path.join(process.cwd(), `src/i18n/expansion/phase5/${code}.ts`);
  const content = `import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";

export const EXPANSION_PHASE5_${codeUpper}: ExpansionPhase5Bundle = ${JSON.stringify(bundle, null, 2)};
`;
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`Saved ${code}.ts`);
}

// Helper to clone from EN with localized overrides
function createLocaleBundle(overrides: any): ExpansionPhase5Bundle {
  return {
    emergencyFund: {
      ...EXPANSION_PHASE5_EN.emergencyFund,
      ...overrides.emergencyFund,
      tabs: { ...EXPANSION_PHASE5_EN.emergencyFund.tabs, ...overrides.emergencyFund?.tabs },
      presets: { ...EXPANSION_PHASE5_EN.emergencyFund.presets, ...overrides.emergencyFund?.presets },
      stabilityOptions: { ...EXPANSION_PHASE5_EN.emergencyFund.stabilityOptions, ...overrides.emergencyFund?.stabilityOptions },
      housingOptions: { ...EXPANSION_PHASE5_EN.emergencyFund.housingOptions, ...overrides.emergencyFund?.housingOptions },
      dependentOptions: { ...EXPANSION_PHASE5_EN.emergencyFund.dependentOptions, ...overrides.emergencyFund?.dependentOptions },
      labels: { ...EXPANSION_PHASE5_EN.emergencyFund.labels, ...overrides.emergencyFund?.labels },
      results: { ...EXPANSION_PHASE5_EN.emergencyFund.results, ...overrides.emergencyFund?.results },
      statuses: { ...EXPANSION_PHASE5_EN.emergencyFund.statuses, ...overrides.emergencyFund?.statuses },
      subroutes: {
        runway: { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes.runway, ...overrides.emergencyFund?.subroutes?.runway },
        "target-months": { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes["target-months"], ...overrides.emergencyFund?.subroutes?.["target-months"] },
        "hysa-growth": { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes["hysa-growth"], ...overrides.emergencyFund?.subroutes?.["hysa-growth"] },
        "tiered-strategy": { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes["tiered-strategy"], ...overrides.emergencyFund?.subroutes?.["tiered-strategy"] },
      },
      faqs: overrides.emergencyFund?.faqs ?? EXPANSION_PHASE5_EN.emergencyFund.faqs,
    },
    retirementFire: {
      ...EXPANSION_PHASE5_EN.retirementFire,
      ...overrides.retirementFire,
      tabs: { ...EXPANSION_PHASE5_EN.retirementFire.tabs, ...overrides.retirementFire?.tabs },
      presets: { ...EXPANSION_PHASE5_EN.retirementFire.presets, ...overrides.retirementFire?.presets },
      labels: { ...EXPANSION_PHASE5_EN.retirementFire.labels, ...overrides.retirementFire?.labels },
      results: { ...EXPANSION_PHASE5_EN.retirementFire.results, ...overrides.retirementFire?.results },
      subroutes: {
        "fire-number": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["fire-number"], ...overrides.retirementFire?.subroutes?.["fire-number"] },
        "coast-fire": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["coast-fire"], ...overrides.retirementFire?.subroutes?.["coast-fire"] },
        "lean-vs-fat": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["lean-vs-fat"], ...overrides.retirementFire?.subroutes?.["lean-vs-fat"] },
        "withdrawal-strategy": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["withdrawal-strategy"], ...overrides.retirementFire?.subroutes?.["withdrawal-strategy"] },
      },
      faqs: overrides.retirementFire?.faqs ?? EXPANSION_PHASE5_EN.retirementFire.faqs,
    },
    highYieldSavings: {
      ...EXPANSION_PHASE5_EN.highYieldSavings,
      ...overrides.highYieldSavings,
    },
    downPaymentGoal: {
      ...EXPANSION_PHASE5_EN.downPaymentGoal,
      ...overrides.downPaymentGoal,
    },
  };
}

export { writeBundle, createLocaleBundle };
