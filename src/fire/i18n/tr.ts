import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_TR: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "FIRE ve Monte Carlo Simülatörü",
  shortDesc: "Monte Carlo yolları ve SVG grafiklerle gelişmiş FIRE emeklilik simülatörü.",
  seoTitle: "FIRE ve Monte Carlo Emeklilik Simülatörü",
  seoDescription: "1.000–10.000 Monte Carlo yolu, Coast/Barista FIRE, esnek çekim kuralları ve reel/nominal grafiklerle finansal bağımsızlığı simüle edin.",
  badge: "Amiral Gemisi · Monte Carlo Motoru",
  heading: "Gelişmiş FIRE ve Monte Carlo Emeklilik Simülatörü",
  subtitle: "Finansal bağımsızlık yolculuğunuzu reel veya nominal olarak Monte Carlo simülasyonları, esnek çekim stratejileri ve stres testleriyle modelleyin.",
  disclaimer: "Yalnızca eğitim amaçlı planlama aracıdır; finansal veya vergi tavsiyesi değildir. Tüm varsayımlar düzenlenebilir örneklerdir.",
  privacyNote: "%100 tarayıcı içi · ağ çağrısı ve izleme yok",
  tabs: {"overview":"Genel Bakış","charts":"Grafikler","whatIf":"Senaryolar","compare":"A / B Karşılaştır","insights":"İçgörüler"},
  basis: {"real":"Reel (bugün)","nominal":"Nominal"},
};
