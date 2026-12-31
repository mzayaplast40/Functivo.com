import fs from "fs";
import path from "path";

// Helper to create locale files
function writeLocaleFile(code, bundle) {
  const codeUpper = code.toUpperCase();
  const fileContent = `import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";

export const EXPANSION_PHASE5_${codeUpper}: ExpansionPhase5Bundle = ${JSON.stringify(bundle, null, 2)};
`;
  const target = path.join(process.cwd(), `src/i18n/expansion/phase5/${code}.ts`);
  fs.writeFileSync(target, fileContent, "utf8");
  console.log(`Wrote ${target}`);
}

// Load English as template
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en.js";

console.log("English template loaded.");
