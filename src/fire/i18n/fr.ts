import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_FR: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "Simulateur FIRE et Monte Carlo",
  shortDesc: "Simulateur avancé FIRE avec simulations Monte Carlo et graphiques SVG.",
  seoTitle: "Simulateur FIRE & Retraite Monte Carlo",
  seoDescription: "Simulez l'indépendance financière avec 1 000 à 10 000 scénarios Monte Carlo, Coast/Barista FIRE, garde-fous et graphiques réels ou nominaux.",
  badge: "Phare · Moteur Monte Carlo",
  heading: "Simulateur Avancé FIRE & Retraite Monte Carlo",
  subtitle: "Modélisez votre indépendance financière en termes réels ou nominaux avec Monte Carlo, retraits flexibles, Coast/Barista et tests de stress.",
  disclaimer: "Outil pédagogique uniquement — pas un conseil financier ou fiscal. Les hypothèses sont modifiables et les performances passées ne préjugent pas des résultats futurs.",
  privacyNote: "100 % navigateur · aucun appel réseau ni suivi",
  tabs: {"overview":"Aperçu","charts":"Graphiques","whatIf":"Scénarios What-If","compare":"Comparer A / B","insights":"Analyses"},
  basis: {"real":"Réel (aujourd'hui)","nominal":"Nominal"},
};
