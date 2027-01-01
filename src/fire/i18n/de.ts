import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_DE: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "FIRE & Monte-Carlo-Simulator",
  shortDesc: "Erweiterter FIRE-Simulator mit Monte-Carlo-Pfaden und reinen SVG-Charts.",
  seoTitle: "FIRE & Monte-Carlo-Ruhestandssimulator",
  seoDescription: "Simuliere finanzielle Unabhängigkeit mit 1.000–10.000 Monte-Carlo-Pfaden, Coast/Barista FIRE, Guardrails und realen/nominalen Charts.",
  badge: "Flaggschiff · Monte-Carlo-Engine",
  heading: "Erweiterter FIRE- & Monte-Carlo-Ruhestandssimulator",
  subtitle: "Plane deinen Weg zur finanziellen Unabhängigkeit real oder nominal mit Monte-Carlo-Simulation, flexiblen Entnahmen und Stresstests.",
  disclaimer: "Nur Bildungs- und Planungstool — keine Finanz- oder Steuerberatung. Alle Annahmen sind editierbare Beispiele.",
  privacyNote: "100 % im Browser · keine Netzwerkaufrufe · kein Tracking",
  tabs: {"overview":"Übersicht","charts":"Diagramme","whatIf":"Was-wäre-wenn","compare":"A / B Vergleich","insights":"Erkenntnisse"},
  basis: {"real":"Real (heute)","nominal":"Nominal"},
};
