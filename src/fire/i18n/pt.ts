import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_PT: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "Simulador FIRE e Monte Carlo",
  shortDesc: "Simulador avançado FIRE com rotas Monte Carlo e gráficos SVG.",
  seoTitle: "Simulador FIRE e Aposentadoria Monte Carlo",
  seoDescription: "Simule sua independência financeira com 1.000–10.000 caminhos Monte Carlo, Coast/Barista FIRE, guardrails e gráficos reais/nominais.",
  badge: "Destaque · Motor Monte Carlo",
  heading: "Simulador Avançado FIRE e Aposentadoria Monte Carlo",
  subtitle: "Modele sua independência financeira em termos reais ou nominais com Monte Carlo, estratégias flexíveis de saque e testes de estresse.",
  disclaimer: "Ferramenta educacional de planejamento — não é consultoria financeira ou tributária. Todas as premissas são editáveis.",
  privacyNote: "100% no navegador · zero chamadas de rede ou rastreamento",
  tabs: {"overview":"Visão geral","charts":"Gráficos","whatIf":"E se & Solvers","compare":"Comparar A / B","insights":"Insights"},
  basis: {"real":"Real (hoje)","nominal":"Nominal"},
};
