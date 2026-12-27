import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";
import { ID_GUIDE_HEADINGS, ID_MATH_GUIDES_A } from "@/i18n/id-math-games-guides-a";
import { ID_MATH_GUIDES_B } from "@/i18n/id-math-games-guides-b";

const ALL_ID_GUIDES = {
  ...ID_MATH_GUIDES_A,
  ...ID_MATH_GUIDES_B,
};

export function getIndonesianMathGameGuide(
  slug: string,
  relatedCalcs: string[],
  relatedGames: string[]
): MathGameGuideContent | null {
  const entry = ALL_ID_GUIDES[slug];
  if (!entry) return null;
  return {
    conceptHeading: ID_GUIDE_HEADINGS.c,
    conceptBody: entry.concept,
    howToHeading: ID_GUIDE_HEADINGS.h,
    howToSteps: entry.steps,
    examplesHeading: ID_GUIDE_HEADINGS.e,
    examples: entry.examples.map((detail, idx) => ({
      label: `Contoh ${idx + 1}`,
      detail,
    })),
    faqHeading: ID_GUIDE_HEADINGS.f,
    faqs: entry.faqs,
    relatedCalcs,
    relatedGames,
  };
}
