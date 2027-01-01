import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_ES: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "Simulador FIRE y Monte Carlo",
  shortDesc: "Simulador avanzado de jubilación FIRE con rutas Monte Carlo y gráficos SVG.",
  seoTitle: "Simulador FIRE y Jubilación Monte Carlo",
  seoDescription: "Simula tu Independencia Financiera con 1.000–10.000 rutas Monte Carlo, Coast/Barista FIRE, reglas dinámicas y gráficos reales o nominales.",
  badge: "Insignia · Motor Monte Carlo",
  heading: "Simulador Avanzado FIRE y Jubilación Monte Carlo",
  subtitle: "Modela tu camino hacia la Independencia Financiera en términos reales o nominales con simulaciones Monte Carlo, estrategias de retiro flexibles y pruebas de estrés.",
  disclaimer: "Herramienta educativa de planificación, no asesoría financiera ni fiscal. Los supuestos son ejemplos editables; rendimientos pasados no garantizan resultados futuros.",
  privacyNote: "100% en tu navegador · sin llamadas de red ni rastreo",
  tabs: {"overview":"Resumen","charts":"Gráficos","whatIf":"Qué pasaría si","compare":"Comparar A / B","insights":"Ideas"},
  basis: {"real":"Real (hoy)","nominal":"Nominal"},
};
