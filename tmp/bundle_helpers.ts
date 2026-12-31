import fs from "fs";
import path from "path";
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en";
import type { ExpansionPhase5Bundle } from "../src/i18n/expansion/phase5/types";

// Base generator helper
function createBundle(localeCode: string, data: any): ExpansionPhase5Bundle {
  return {
    emergencyFund: {
      navName: data.efNav,
      shortDesc: data.efDesc,
      seoTitle: data.efSeoTitle,
      seoDescription: data.efSeoDesc,
      badge: data.efBadge,
      heading: data.efHeading,
      subtitle: data.efSubtitle,
      lastUpdatedLabel: data.updated,
      privacyNote: data.privacy,
      saveLocalLabel: data.save,
      shareLabel: data.share,
      copiedLabel: data.copied,
      resetLabel: data.reset,
      exportCsvLabel: data.csv,
      tabs: data.efTabs,
      presets: data.efPresets,
      stabilityOptions: data.efStability,
      housingOptions: data.efHousing,
      dependentOptions: data.efDependents,
      labels: data.efLabels,
      results: data.efResults,
      statuses: data.efStatuses,
      subroutes: data.efSub,
      howToTitle: data.howToTitleEf,
      howToSteps: data.howToStepsEf,
      faqTitle: data.faqTitleEf,
      faqs: data.efFaq,
    },
    retirementFire: {
      navName: data.rfNav,
      shortDesc: data.rfDesc,
      seoTitle: data.rfSeoTitle,
      seoDescription: data.rfSeoDesc,
      badge: data.rfBadge,
      heading: data.rfHeading,
      subtitle: data.rfSubtitle,
      lastUpdatedLabel: data.updated,
      privacyNote: data.privacy,
      saveLocalLabel: data.save,
      shareLabel: data.share,
      copiedLabel: data.copied,
      resetLabel: data.reset,
      exportCsvLabel: data.csv,
      tabs: data.rfTabs,
      presets: data.rfPresets,
      labels: data.rfLabels,
      results: data.rfResults,
      subroutes: data.rfSub,
      howToTitle: data.howToTitleRf,
      howToSteps: data.howToStepsRf,
      faqTitle: data.faqTitleRf,
      faqs: data.rfFaq,
    },
    highYieldSavings: {
      navName: data.hysaNav,
      shortDesc: data.hysaDesc,
    },
    downPaymentGoal: {
      navName: data.dpNav,
      shortDesc: data.dpDesc,
    },
  };
}

export function saveLocale(code: string, bundle: ExpansionPhase5Bundle) {
  const codeUpper = code.toUpperCase();
  const filePath = path.join(process.cwd(), `src/i18n/expansion/phase5/${code}.ts`);
  const content = `import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";

export const EXPANSION_PHASE5_${codeUpper}: ExpansionPhase5Bundle = ${JSON.stringify(bundle, null, 2)};
`;
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`Saved ${code}.ts`);
}
