import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";
import { BN_GUIDE_HEADINGS, BN_MATH_GUIDES_A } from "@/i18n/bn-math-games-guides-a";
import { BN_MATH_GUIDES_B } from "@/i18n/bn-math-games-guides-b";

const ALL_BN_GUIDES = {
  ...BN_MATH_GUIDES_A,
  ...BN_MATH_GUIDES_B,
};

export function getBengaliMathGameGuide(
  slug: string,
  relatedCalcs: string[],
  relatedGames: string[]
): MathGameGuideContent | null {
  const entry = ALL_BN_GUIDES[slug];
  if (!entry) return null;
  return {
    conceptHeading: BN_GUIDE_HEADINGS.c,
    conceptBody: entry.concept,
    howToHeading: BN_GUIDE_HEADINGS.h,
    howToSteps: entry.steps,
    examplesHeading: BN_GUIDE_HEADINGS.e,
    examples: entry.examples.map((detail, idx) => ({
      label: `উদাহরণ ${idx + 1}`,
      detail,
    })),
    faqHeading: BN_GUIDE_HEADINGS.f,
    faqs: entry.faqs,
    relatedCalcs,
    relatedGames,
  };
}
