import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";
import { UR_GUIDE_HEADINGS, UR_MATH_GUIDES_A } from "@/i18n/ur-math-games-guides-a";
import { UR_MATH_GUIDES_B } from "@/i18n/ur-math-games-guides-b";

const ALL_UR_GUIDES = {
  ...UR_MATH_GUIDES_A,
  ...UR_MATH_GUIDES_B,
};

export function getUrduMathGameGuide(
  slug: string,
  relatedCalcs: string[],
  relatedGames: string[]
): MathGameGuideContent | null {
  const entry = ALL_UR_GUIDES[slug];
  if (!entry) return null;
  return {
    conceptHeading: UR_GUIDE_HEADINGS.c,
    conceptBody: entry.concept,
    howToHeading: UR_GUIDE_HEADINGS.h,
    howToSteps: entry.steps,
    examplesHeading: UR_GUIDE_HEADINGS.e,
    examples: entry.examples.map((detail, idx) => ({
      label: `مثال ${idx + 1}`,
      detail,
    })),
    faqHeading: UR_GUIDE_HEADINGS.f,
    faqs: entry.faqs,
    relatedCalcs,
    relatedGames,
  };
}
