import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_IT: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "Simulatore FIRE e Monte Carlo",
  shortDesc: "Simulatore FIRE avanzato con percorsi Monte Carlo e grafici SVG.",
  seoTitle: "Simulatore FIRE e Pensione Monte Carlo",
  seoDescription: "Simula l'indipendenza finanziaria con 1.000–10.000 percorsi Monte Carlo, Coast/Barista FIRE, guardrail e grafici reali o nominali.",
  badge: "Flagship · Motore Monte Carlo",
  heading: "Simulatore Avanzato FIRE e Pensione Monte Carlo",
  subtitle: "Modella il tuo percorso verso l'indipendenza finanziaria in termini reali o nominali con Monte Carlo, prelievi flessibili e stress test.",
  disclaimer: "Strumento educativo di pianificazione — non costituisce consulenza finanziaria o fiscale. Tutte le ipotesi sono modificabili.",
  privacyNote: "100% nel browser · nessuna chiamata di rete o tracciamento",
  tabs: {"overview":"Panoramica","charts":"Grafici","whatIf":"What-If & Solver","compare":"Confronta A / B","insights":"Analisi"},
  basis: {"real":"Reale (oggi)","nominal":"Nominale"},
};
