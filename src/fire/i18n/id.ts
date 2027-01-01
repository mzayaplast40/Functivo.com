import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_ID: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "Simulator FIRE & Monte Carlo",
  shortDesc: "Simulator pensiun FIRE lanjutan dengan jalur Monte Carlo dan grafik SVG.",
  seoTitle: "Simulator Pensiun FIRE & Monte Carlo",
  seoDescription: "Simulasikan kebebasan finansial dengan 1.000–10.000 jalur Monte Carlo, Coast/Barista FIRE, guardrails, dan grafik riil/nominal.",
  badge: "Unggulan · Mesin Monte Carlo",
  heading: "Simulator Pensiun FIRE & Monte Carlo Lanjutan",
  subtitle: "Modelkan perjalanan kebebasan finansial Anda secara riil atau nominal dengan simulasi Monte Carlo, penarikan fleksibel, dan uji stres.",
  disclaimer: "Alat simulasi edukasi semata — bukan nasihat keuangan atau pajak. Semua asumsi dapat diedit.",
  privacyNote: "100% di browser · tanpa panggilan jaringan atau pelacakan",
  tabs: {"overview":"Ringkasan","charts":"Grafik","whatIf":"What-If & Solver","compare":"Banding A / B","insights":"Wawasan"},
  basis: {"real":"Riil (hari ini)","nominal":"Nominal"},
};
