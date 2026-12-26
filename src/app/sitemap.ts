import type { MetadataRoute } from "next";
import { LOCALE_CODES } from "@/i18n/translations";
import { GLOBAL_CALCULATORS } from "@/lib/calculators";
import { ARCADE_CATALOG, PUZZLES_CATALOG } from "@/lib/games-and-puzzles";
import { getPublicOrigin } from "@/lib/seo";

function buildAlternates(origin: string, pathWithoutLocale: string) {
  const languages: Record<string, string> = {};
  for (const loc of LOCALE_CODES) {
    languages[loc] = `${origin}/${loc}${pathWithoutLocale}`;
  }
  languages["x-default"] = `${origin}/en${pathWithoutLocale}`;
  return { languages };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getPublicOrigin() || "https://functivo.app";
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const coreSections: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/calculators", changeFrequency: "daily", priority: 0.9 },
    { path: "/games", changeFrequency: "weekly", priority: 0.8 },
    { path: "/puzzles", changeFrequency: "weekly", priority: 0.8 },
    { path: "/saved", changeFrequency: "weekly", priority: 0.6 },
    { path: "/about", changeFrequency: "monthly", priority: 0.4 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
  ];

  // Precompute alternates once per unique path for speed and lower allocations.
  const sectionAlternates = coreSections.map((s) => ({
    ...s,
    alternates: buildAlternates(origin, s.path),
  }));

  const calcItems = GLOBAL_CALCULATORS.map((calc) => ({
    path: `/calculators/${calc.slug}`,
    alternates: buildAlternates(origin, `/calculators/${calc.slug}`),
    examples: calc.examples.map((ex) => ({
      path: `/calculators/${calc.slug}/examples/${ex.slug}`,
      alternates: buildAlternates(origin, `/calculators/${calc.slug}/examples/${ex.slug}`),
    })),
  }));

  const gameItems = ARCADE_CATALOG.map((game) => ({
    path: `/games/${game.slug}`,
    alternates: buildAlternates(origin, `/games/${game.slug}`),
  }));

  const puzzleItems = PUZZLES_CATALOG.map((puzzle) => ({
    path: `/puzzles/${puzzle.slug}`,
    alternates: buildAlternates(origin, `/puzzles/${puzzle.slug}`),
  }));

  for (const locale of LOCALE_CODES) {
    for (const section of sectionAlternates) {
      entries.push({
        url: `${origin}/${locale}${section.path}`,
        lastModified: now,
        changeFrequency: section.changeFrequency,
        priority: section.priority,
        alternates: section.alternates,
      });
    }

    for (const calc of calcItems) {
      entries.push({
        url: `${origin}/${locale}${calc.path}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.9,
        alternates: calc.alternates,
      });
      for (const ex of calc.examples) {
        entries.push({
          url: `${origin}/${locale}${ex.path}`,
          lastModified: now,
          changeFrequency: "monthly",
          priority: 0.7,
          alternates: ex.alternates,
        });
      }
    }

    for (const game of gameItems) {
      entries.push({
        url: `${origin}/${locale}${game.path}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: game.alternates,
      });
    }

    for (const puzzle of puzzleItems) {
      entries.push({
        url: `${origin}/${locale}${puzzle.path}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: puzzle.alternates,
      });
    }
  }

  return entries;
}
