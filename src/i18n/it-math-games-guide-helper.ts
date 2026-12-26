import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";
import { IT_GUIDE_HEADINGS, IT_MATH_GUIDES_A } from "@/i18n/it-math-games-guides-a";
import { IT_MATH_GUIDES_B } from "@/i18n/it-math-games-guides-b";

const ALL_IT_GUIDES = {
  ...IT_MATH_GUIDES_A,
  ...IT_MATH_GUIDES_B,
};

export function getItalianMathGameGuide(
  slug: string,
  relatedCalcs: string[],
  relatedGames: string[]
): MathGameGuideContent | null {
  const entry = ALL_IT_GUIDES[slug];
  if (!entry) return null;
  return {
    conceptHeading: IT_GUIDE_HEADINGS.c,
    conceptBody: entry.concept,
    howToHeading: IT_GUIDE_HEADINGS.h,
    howToSteps: entry.steps,
    examplesHeading: IT_GUIDE_HEADINGS.e,
    examples: entry.examples.map((detail, idx) => ({
      label: `Esempio ${idx + 1}`,
      detail,
    })),
    faqHeading: IT_GUIDE_HEADINGS.f,
    faqs: entry.faqs,
    relatedCalcs,
    relatedGames,
  };
}
