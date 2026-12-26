import { fmt, num, pick, type CalculatorDefinition } from "./types";

function calcWindChillC(tempC: number, windKmh: number): number {
  if (tempC > 10 || windKmh < 4.8) return tempC;
  const vPow = Math.pow(windKmh, 0.16);
  return 13.12 + 0.6215 * tempC - 11.37 * vPow + 0.3965 * tempC * vPow;
}

function windChillRisk(wcC: number): { en: string; ar: string; frostEn: string; frostAr: string } {
  if (wcC <= -48) return { en: "Extreme Danger", ar: "خطر شديد جدًا", frostEn: "Under 5 min", frostAr: "أقل من 5 دقائق" };
  if (wcC <= -40) return { en: "Very High Risk", ar: "خطر مرتفع جدًا", frostEn: "5–10 min", frostAr: "5–10 دقائق" };
  if (wcC <= -28) return { en: "High Frostbite Risk", ar: "خطر قضمة الصقيع", frostEn: "10–30 min", frostAr: "10–30 دقيقة" };
  if (wcC <= -18) return { en: "Moderate Risk", ar: "خطر متوسط", frostEn: "30+ min", frostAr: "أكثر من 30 دقيقة" };
  if (wcC <= -10) return { en: "Cold / Caution", ar: "بارد / يُنصح بالحذر", frostEn: "Low risk", frostAr: "خطر منخفض" };
  return { en: "Low Risk", ar: "خطر ضئيل", frostEn: "Negligible", frostAr: "لا يُذكر" };
}

function compassLabel(deg: number): string {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
}

function panAreaCm2(shape: string, dimA: number, dimB: number): number {
  if (shape === "round") return Math.PI * Math.pow(dimA / 2, 2);
  if (shape === "square") return dimA * dimA;
  return dimA * dimB;
}

function shapeLabel(shape: string, locale: string): string {
  if (shape === "round") return pick(locale as "ar" | "en", "دائري", "Round");
  if (shape === "square") return pick(locale as "ar" | "en", "مربع", "Square");
  return pick(locale as "ar" | "en", "مستطيل", "Rectangular");
}

export const TOP_DEMAND_BATCH11_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Wind Chill & Frostbite Risk Calculator (practical)                    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "wind-chill-calculator",
    category: "practical",
    name: "Wind Chill & Frostbite Risk Calculator",
    nameAr: "حاسبة برودة الرياح وخطر قضمة الصقيع",
    description:
      "Calculate official NOAA/Environment Canada wind chill temperature in °C and °F, frostbite exposure window, risk classification, and wind-speed sensitivity.",
    descriptionAr:
      "احسب درجة الحرارة المحسوسة بسبب الرياح (Wind Chill) بالدرجة المئوية والفهرنهايت وفق معادلة NOAA الرسمية، مع زمن خطر قضمة الصقيع وجدول مقارنة سرعات الرياح.",
    formula: "WC (°C) = 13.12 + 0.6215T − 11.37V^0.16 + 0.3965TV^0.16",
    fields: [
      { key: "wcTempC", label: "Air Temperature (°C)", labelAr: "درجة حرارة الهواء (°C)", defaultValue: -10, min: -60, max: 15, step: "1" },
      { key: "wcWindKmh", label: "Wind Speed (km/h)", labelAr: "سرعة الرياح (كم/س)", defaultValue: 30, min: 0, max: 150, step: "1" },
    ],
    examples: [
      {
        slug: "winter-storm-minus10c-30kmh",
        title: "Winter Storm — −10 °C at 30 km/h Wind",
        titleAr: "عاصفة شتوية — −10°م مع رياح 30 كم/س",
        summary: "Air at −10 °C feels like −19.5 °C (−3.1 °F), placing exposed skin at moderate frostbite risk.",
        summaryAr: "الحرارة −10°م تُحس فعليًا كأنها −19.5°م مع خطر متوسط للتعرض المباشر.",
        inputs: { wcTempC: -10, wcWindKmh: 30 },
      },
      {
        slug: "extreme-arctic-minus25c-45kmh",
        title: "Arctic Blast — −25 °C at 45 km/h Wind",
        titleAr: "موجة قطبية — −25°م مع رياح 45 كم/س",
        summary: "Wind chill plunges to −41.6 °C (−42.8 °F), where exposed skin can suffer frostbite in 5–10 minutes.",
        summaryAr: "تهبط الحرارة المحسوسة إلى −41.6°م مع خطر قضمة الصقيع خلال 5–10 دقائق.",
        inputs: { wcTempC: -25, wcWindKmh: 45 },
      },
    ],
    compute: (v, locale) => {
      const tempC = Math.max(-60, Math.min(15, num(v.wcTempC, -10)));
      const windKmh = Math.max(0, Math.min(150, num(v.wcWindKmh, 30)));
      const wcC = calcWindChillC(tempC, windKmh);
      const wcF = (wcC * 9) / 5 + 32;
      const tempDrop = tempC - wcC;
      const risk = windChillRisk(wcC);
      const windMs = windKmh / 3.6;

      const speeds = [5, 10, 20, 30, 45, 60, 80];
      const rows = speeds.map((sp) => {
        const sc = calcWindChillC(tempC, sp);
        const sr = windChillRisk(sc);
        return [
          `${fmt(sp, locale, 0)} km/h`,
          `${fmt(sc, locale, 1)} °C`,
          `${fmt((sc * 9) / 5 + 32, locale, 1)} °F`,
          pick(locale, sr.frostAr, sr.frostEn),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "درجة الحرارة المحسوسة (°C)", "Feels-Like Wind Chill (°C)"),
            value: `${fmt(wcC, locale, 1)} °C`,
            highlight: true,
          },
          {
            label: pick(locale, "درجة الحرارة المحسوسة (°F)", "Wind Chill (°F)"),
            value: `${fmt(wcF, locale, 1)} °F`,
          },
          {
            label: pick(locale, "مستوى الخطر", "Exposure Risk"),
            value: pick(locale, risk.ar, risk.en),
          },
          {
            label: pick(locale, "زمن قضمة الصقيع المحتمل", "Frostbite Window"),
            value: pick(locale, risk.frostAr, risk.frostEn),
          },
          {
            label: pick(locale, "انخفاض التبريد بفعل الرياح", "Wind Cooling Drop"),
            value: `−${fmt(Math.max(0, tempDrop), locale, 1)} °C`,
          },
          {
            label: pick(locale, "سرعة الرياح (م/ث)", "Wind Speed (m/s)"),
            value: `${fmt(windMs, locale, 1)} m/s`,
          },
        ],
        breakdown: [
          { label: "Actual Air Chill Below 10°C", value: Number(Math.max(0, 10 - tempC).toFixed(1)), color: "#0ea5e9" },
          { label: "Extra Drop From Wind", value: Number(Math.max(0, tempDrop).toFixed(1)), color: "#6366f1" },
        ],
        schedule: {
          title: pick(locale, "تأثير سرعة الرياح عند نفس درجة الحرارة", "Wind Speed Sensitivity Matrix"),
          headers: ["Wind Speed", "Wind Chill (°C)", "Wind Chill (°F)", "Frostbite Time"],
          rows,
        },
        note: pick(
          locale,
          "تُطبق معادلة برودة الرياح الرسمية فقط عندما تكون الحرارة ≤ 10°م وسرعة الرياح ≥ 4.8 كم/س.",
          "The official NOAA/Environment Canada wind chill formula applies when air temperature ≤ 10 °C and wind speed ≥ 4.8 km/h."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Flight Distance & Great-Circle Bearing Calculator (travel)            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "great-circle-flight-distance",
    category: "travel",
    name: "Flight Distance & Great-Circle Bearing Calculator",
    nameAr: "حاسبة المسافة الجوية والاتجاه الجغرافي (Haversine)",
    description:
      "Compute exact shortest great-circle distance (km, miles, nautical miles), initial compass bearing, estimated cruise flight time, and approximate CO₂ per passenger between any two coordinates.",
    descriptionAr:
      "احسب أقصر مسافة جوية على الكرة الأرضية بالكيلومتر والميل والميل البحري مع زاوية الاتجاه الجغرافي وزمن الرحلة التقديري وبصمة الكربون بين أي نقطتين.",
    formula: "d = 2R · arcsin(√[sin²(Δφ/2) + cos φ₁·cos φ₂·sin²(Δλ/2)])",
    fields: [
      { key: "gcLat1", label: "Origin Latitude (°)", labelAr: "خط عرض المغادرة (°)", defaultValue: 51.47, min: -90, max: 90, step: "0.01" },
      { key: "gcLon1", label: "Origin Longitude (°)", labelAr: "خط طول المغادرة (°)", defaultValue: -0.454, min: -180, max: 180, step: "0.01" },
      { key: "gcLat2", label: "Destination Latitude (°)", labelAr: "خط عرض الوصول (°)", defaultValue: 40.641, min: -90, max: 90, step: "0.01" },
      { key: "gcLon2", label: "Destination Longitude (°)", labelAr: "خط طول الوصول (°)", defaultValue: -73.778, min: -180, max: 180, step: "0.01" },
      { key: "gcCruiseKmh", label: "Cruise Speed (km/h)", labelAr: "سرعة الطيران (كم/س)", defaultValue: 850, min: 100, max: 1200, step: "10" },
    ],
    examples: [
      {
        slug: "london-to-newyork",
        title: "London Heathrow (LHR) → New York (JFK)",
        titleAr: "لندن هيثرو (LHR) ← نيويورك (JFK)",
        summary: "Approx. 5,540 km (3,442 mi / 2,991 NM) on an initial heading of 288° WNW (~7.0 h total block time).",
        summaryAr: "مسافة ~5,540 كم (2,991 ميل بحري) بزاوية اتجاه 288° وزمن طيران يقارب 7 ساعات.",
        inputs: { gcLat1: 51.47, gcLon1: -0.454, gcLat2: 40.641, gcLon2: -73.778, gcCruiseKmh: 850 },
      },
      {
        slug: "dubai-to-tokyo",
        title: "Dubai (DXB) → Tokyo Haneda (HND)",
        titleAr: "دبي (DXB) ← طوكيو هانيدا (HND)",
        summary: "Long-haul great-circle route of ~7,933 km (4,929 mi / 4,284 NM) taking roughly 9.8 hours.",
        summaryAr: "مسار جوي طويل يبلغ ~7,933 كم (4,284 ميل بحري) بزمن يقارب 9.8 ساعات.",
        inputs: { gcLat1: 25.253, gcLon1: 55.365, gcLat2: 35.549, gcLon2: 139.78, gcCruiseKmh: 850 },
      },
    ],
    compute: (v, locale) => {
      const lat1 = Math.max(-90, Math.min(90, num(v.gcLat1, 51.47)));
      const lon1 = Math.max(-180, Math.min(180, num(v.gcLon1, -0.454)));
      const lat2 = Math.max(-90, Math.min(90, num(v.gcLat2, 40.641)));
      const lon2 = Math.max(-180, Math.min(180, num(v.gcLon2, -73.778)));
      const speed = Math.max(100, Math.min(1200, num(v.gcCruiseKmh, 850)));

      const toRad = (d: number) => (d * Math.PI) / 180;
      const toDeg = (r: number) => (r * 180) / Math.PI;
      const phi1 = toRad(lat1);
      const phi2 = toRad(lat2);
      const dPhi = toRad(lat2 - lat1);
      const dLam = toRad(lon2 - lon1);

      const a = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLam / 2) ** 2;
      const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)));
      const distKm = 6371 * c;
      const distMi = distKm * 0.621371;
      const distNm = distKm / 1.852;

      const y = Math.sin(dLam) * Math.cos(phi2);
      const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
      const bearing = ((toDeg(Math.atan2(y, x)) % 360) + 360) % 360;
      const cardinal = compassLabel(bearing);

      const cruiseHours = distKm / speed;
      const blockHours = cruiseHours + (distKm > 10 ? 0.5 : 0);
      const bh = Math.floor(blockHours);
      const bm = Math.round((blockHours - bh) * 60);
      const co2Kg = distKm * 0.115; // Economy average kg CO2/pax-km

      const rows = [
        [pick(locale, "طيران تجاري (850 كم/س)", "Airliner (850 km/h)"), `${fmt(distKm / 850 + 0.5, locale, 1)} h`, "Jet"],
        [pick(locale, "طائرة توربينية (500 كم/س)", "Turboprop (500 km/h)"), `${fmt(distKm / 500 + 0.4, locale, 1)} h`, "Regional"],
        [pick(locale, "قطار سريع (250 كم/س)", "High-Speed Rail (250 km/h)"), `${fmt(distKm / 250, locale, 1)} h`, "Ground"],
        [pick(locale, "سيارة (100 كم/س)", "Car Direct (100 km/h)"), `${fmt(distKm / 100, locale, 1)} h`, "Road"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "المسافة الجوية (كم)", "Great-Circle Distance"),
            value: `${fmt(distKm, locale, 0)} km`,
            highlight: true,
          },
          {
            label: pick(locale, "بالميل / الميل البحري", "Miles / Nautical Miles"),
            value: `${fmt(distMi, locale, 0)} mi / ${fmt(distNm, locale, 0)} NM`,
          },
          {
            label: pick(locale, "زمن الرحلة التقريبي", "Est. Block Flight Time"),
            value: `${bh}h ${String(bm).padStart(2, "0")}m`,
          },
          {
            label: pick(locale, "الاتجاه الجغرافي الأولي", "Initial Compass Bearing"),
            value: `${fmt(bearing, locale, 0)}° (${cardinal})`,
          },
          {
            label: pick(locale, "انبعاثات الكربون التقريبية", "Est. CO₂ / Passenger"),
            value: `${fmt(co2Kg, locale, 0)} kg`,
          },
          {
            label: pick(locale, "زمن التحليق الصافي", "Pure Cruise Time"),
            value: `${fmt(cruiseHours, locale, 2)} h`,
          },
        ],
        breakdown: [
          { label: "Pure Cruise Time (min)", value: Number((cruiseHours * 60).toFixed(0)), color: "#0ea5e9" },
          { label: "Taxi / Climb Overhead (min)", value: distKm > 10 ? 30 : 0, color: "#94a3b8" },
        ],
        schedule: {
          title: pick(locale, "مقارنة زمن السفر حسب الوسيلة", "Travel Mode Time Comparison"),
          headers: ["Transport Mode", "Est. Duration", "Category"],
          rows,
        },
        note: pick(
          locale,
          "تُحسب المسافة بأقصر قوس على سطح الأرض (معادلة هافرساين) وتختلف الرحلة الفعلية قليلًا حسب الرياح النفاثة والممرات الجوية.",
          "Uses the spherical Haversine formula (mean Earth radius 6,371 km); real flight tracks vary with jet streams and air traffic routing."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Video File Size & Bitrate Calculator (publishing)                     */
  /* ------------------------------------------------------------------------ */
  {
    slug: "video-file-size-bitrate",
    category: "publishing",
    name: "Video File Size & Bitrate Calculator",
    nameAr: "حاسبة حجم ملف الفيديو ومعدل البت (Bitrate)",
    description:
      "Calculate exact video storage size (MB, GB, GiB), hourly disk usage, estimated upload time, and compare 720p, 1080p, 1440p, and 4K streaming presets.",
    descriptionAr:
      "احسب الحجم الدقيق لملف الفيديو (MB / GB / GiB) ومعدل استهلاك التخزين في الساعة وزمن الرفع المتوقع مع مقارنة جاهزة لدقات 720p و1080p و4K.",
    formula: "Size (MB) = [(Video Mbps + Audio Mbps) × Seconds] ÷ 8",
    fields: [
      { key: "vbDurationMin", label: "Video Duration (minutes)", labelAr: "مدة الفيديو (دقائق)", defaultValue: 10, min: 0.1, max: 10000, step: "1" },
      { key: "vbVideoMbps", label: "Video Bitrate (Mbps)", labelAr: "معدل بت الفيديو (Mbps)", defaultValue: 12, min: 0.2, max: 500, step: "0.5" },
      { key: "vbAudioKbps", label: "Audio Bitrate (kbps)", labelAr: "معدل بت الصوت (kbps)", defaultValue: 192, min: 32, max: 1536, step: "16" },
      { key: "vbUploadMbps", label: "Upload Speed (Mbps)", labelAr: "سرعة الرفع (Mbps)", defaultValue: 25, min: 0.5, max: 2000, step: "1" },
    ],
    examples: [
      {
        slug: "youtube-1080p-10min",
        title: "YouTube 1080p (12 Mbps) — 10 Min",
        titleAr: "يوتيوب 1080p (12 Mbps) — 10 دقائق",
        summary: "Produces a 914.4 MB (0.91 GB) file with 192 kbps audio — uploads in ~4 min 53 s at 25 Mbps.",
        summaryAr: "ينتج ملفًا بحجم 914.4 ميجابايت يُرفع خلال نحو 4 دقائق و53 ثانية بسرعة 25 Mbps.",
        inputs: { vbDurationMin: 10, vbVideoMbps: 12, vbAudioKbps: 192, vbUploadMbps: 25 },
      },
      {
        slug: "4k-production-60min",
        title: "4K Master Export (45 Mbps) — 60 Min",
        titleAr: "تصدير 4K احترافي (45 Mbps) — 60 دقيقة",
        summary: "A full hour of 4K footage consumes ~20.39 GB (18.99 GiB) including 320 kbps stereo audio.",
        summaryAr: "ساعة كاملة بدقة 4K تستهلك حوالي 20.39 جيجابايت شاملة الصوت عالي الجودة.",
        inputs: { vbDurationMin: 60, vbVideoMbps: 45, vbAudioKbps: 320, vbUploadMbps: 50 },
      },
    ],
    compute: (v, locale) => {
      const durMin = Math.max(0.1, num(v.vbDurationMin, 10));
      const vMbps = Math.max(0.2, num(v.vbVideoMbps, 12));
      const aKbps = Math.max(32, num(v.vbAudioKbps, 192));
      const upMbps = Math.max(0.5, num(v.vbUploadMbps, 25));

      const durSec = durMin * 60;
      const aMbps = aKbps / 1000;
      const totalMbps = vMbps + aMbps;
      const totalMb = (totalMbps * durSec) / 8; // decimal MB (10^6 bytes)
      const totalGb = totalMb / 1000;
      const totalGib = (totalMb * 1e6) / (1024 ** 3);
      const gbPerHour = (totalMbps * 3600) / 8000;

      const uploadSec = (totalMbps * durSec) / upMbps;
      const uMin = Math.floor(uploadSec / 60);
      const uSec = Math.round(uploadSec % 60);

      const presets = [
        { name: "720p 30fps (YouTube)", mbps: 5 },
        { name: "1080p 30fps (Standard)", mbps: 8 },
        { name: "1080p 60fps (Creator)", mbps: 12 },
        { name: "1440p 60fps (QHD)", mbps: 24 },
        { name: "4K 30fps (UHD)", mbps: 40 },
        { name: "4K 60fps (High)", mbps: 60 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "حجم الملف التقديري", "Estimated File Size"),
            value: totalGb >= 1 ? `${fmt(totalGb, locale, 2)} GB` : `${fmt(totalMb, locale, 1)} MB`,
            highlight: true,
          },
          {
            label: pick(locale, "الحجم الثنائي (GiB)", "Binary Size (GiB)"),
            value: `${fmt(totalGib, locale, 2)} GiB`,
          },
          {
            label: pick(locale, "معدل البت الإجمالي", "Combined Bitrate"),
            value: `${fmt(totalMbps, locale, 2)} Mbps`,
          },
          {
            label: pick(locale, "التخزين لكل ساعة", "Storage per Hour"),
            value: `${fmt(gbPerHour, locale, 2)} GB/h`,
          },
          {
            label: pick(locale, "زمن الرفع التقريبي", "Est. Upload Time"),
            value: `${uMin}m ${String(uSec).padStart(2, "0")}s`,
          },
          {
            label: pick(locale, "حصة الصوت من الملف", "Audio Share"),
            value: `${fmt((aMbps / totalMbps) * 100, locale, 1)}%`,
          },
        ],
        breakdown: [
          { label: "Video Track (MB)", value: Number(((vMbps * durSec) / 8).toFixed(1)), color: "#8b5cf6" },
          { label: "Audio Track (MB)", value: Number(((aMbps * durSec) / 8).toFixed(1)), color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "مقارنة الأحجام لنفس المدة الزمنية", "Quality Preset Size Comparison"),
          headers: ["Preset", "Video Bitrate", "File Size", "Per Hour"],
          rows: presets.map((p) => {
            const pMb = ((p.mbps + aMbps) * durSec) / 8;
            return [
              p.name,
              `${p.mbps} Mbps`,
              pMb >= 1000 ? `${fmt(pMb / 1000, locale, 2)} GB` : `${fmt(pMb, locale, 0)} MB`,
              `${fmt(((p.mbps + aMbps) * 3600) / 8000, locale, 2)} GB/h`,
            ];
          }),
        },
        note: pick(
          locale,
          "مع الترميز المتغير (VBR) قد يختلف الحجم الفعلي بمقدار ±15% حسب حركة المشاهد وكثافة التفاصيل.",
          "Variable bitrate (VBR) exports fluctuate roughly ±15% depending on scene motion and visual complexity."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Baking Pan Size & Recipe Scaling Converter (trending)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "cooking-pan-size-converter",
    category: "trending",
    name: "Baking Pan Size & Recipe Scaling Converter",
    nameAr: "حاسبة تحويل مقاس صواني الخبز ومضاعفة الوصفة",
    description:
      "Convert any cake, brownie, or casserole recipe between round, square, and rectangular baking pans using exact surface area ratios.",
    descriptionAr:
      "حوّل مقادير أي وصفة كيك أو براونيز أو صينية فرن بين القوالب الدائرية والمربعة والمستطيلة بناءً على نسبة المساحة الدقيقة.",
    formula: "Scale Factor = Target Pan Area ÷ Original Pan Area",
    fields: [
      {
        key: "cpOrigShape",
        label: "Original Pan Shape",
        labelAr: "شكل الصينية الأصلية",
        type: "select",
        defaultValue: "round",
        options: [
          { value: "round", label: "Round (Diameter)", labelAr: "دائرية (القطر)" },
          { value: "square", label: "Square (Side)", labelAr: "مربعة (طول الضلع)" },
          { value: "rect", label: "Rectangular (L × W)", labelAr: "مستطيلة (الطول × العرض)" },
        ],
      },
      { key: "cpOrigA", label: "Original Diameter / Length (cm)", labelAr: "قطر أو طول الأصلية (سم)", defaultValue: 20, min: 5, max: 100, step: "0.5" },
      { key: "cpOrigB", label: "Original Width (cm, rect only)", labelAr: "عرض الأصلية (سم للمستطيل)", defaultValue: 20, min: 5, max: 100, step: "0.5" },
      {
        key: "cpNewShape",
        label: "Target Pan Shape",
        labelAr: "شكل الصينية الجديدة",
        type: "select",
        defaultValue: "round",
        options: [
          { value: "round", label: "Round (Diameter)", labelAr: "دائرية (القطر)" },
          { value: "square", label: "Square (Side)", labelAr: "مربعة (طول الضلع)" },
          { value: "rect", label: "Rectangular (L × W)", labelAr: "مستطيلة (الطول × العرض)" },
        ],
      },
      { key: "cpNewA", label: "Target Diameter / Length (cm)", labelAr: "قطر أو طول الجديدة (سم)", defaultValue: 26, min: 5, max: 100, step: "0.5" },
      { key: "cpNewB", label: "Target Width (cm, rect only)", labelAr: "عرض الجديدة (سم للمستطيل)", defaultValue: 23, min: 5, max: 100, step: "0.5" },
    ],
    examples: [
      {
        slug: "round-20cm-to-26cm",
        title: "20 cm Round → 26 cm Round Cake Pan",
        titleAr: "قالب دائري 20 سم ← قالب دائري 26 سم",
        summary: "Area grows from 314 cm² to 531 cm² — multiply every recipe ingredient by 1.69×.",
        summaryAr: "تزداد المساحة من 314 إلى 531 سم²، لذلك اضرب جميع مقادير الوصفة في 1.69×.",
        inputs: { cpOrigShape: "round", cpOrigA: 20, cpOrigB: 20, cpNewShape: "round", cpNewA: 26, cpNewB: 23 },
      },
      {
        slug: "square-20cm-to-rect-33x23",
        title: "20×20 cm Square → 33×23 cm Rectangular",
        titleAr: "صينية مربعة 20×20 سم ← مستطيلة 33×23 سم",
        summary: "Classic brownie pan upgrade (400 cm² → 759 cm²) requiring a 1.90× recipe multiplier.",
        summaryAr: "تحويل شائع للبراونيز (400 ← 759 سم²) يحتاج لمضاعفة المقادير بمقدار 1.90×.",
        inputs: { cpOrigShape: "square", cpOrigA: 20, cpOrigB: 20, cpNewShape: "rect", cpNewA: 33, cpNewB: 23 },
      },
    ],
    compute: (v, locale) => {
      const s1 = String(v.cpOrigShape || "round");
      const a1 = Math.max(5, num(v.cpOrigA, 20));
      const b1 = Math.max(5, num(v.cpOrigB, 20));
      const s2 = String(v.cpNewShape || "round");
      const a2 = Math.max(5, num(v.cpNewA, 26));
      const b2 = Math.max(5, num(v.cpNewB, 23));

      const area1 = panAreaCm2(s1, a1, b1);
      const area2 = panAreaCm2(s2, a2, b2);
      const factor = area2 / area1;
      const pctChange = (factor - 1) * 100;
      const batterDepthIfUnscaled = (area1 / area2) * 100; // % of original height

      const commonPans = [
        { name: "Round 20 cm (8 in)", area: Math.PI * 100 },
        { name: "Round 23 cm (9 in)", area: Math.PI * 11.5 * 11.5 },
        { name: "Round 26 cm (10 in)", area: Math.PI * 13 * 13 },
        { name: "Square 20×20 cm (8×8 in)", area: 400 },
        { name: "Square 23×23 cm (9×9 in)", area: 529 },
        { name: "Rect 33×23 cm (13×9 in)", area: 759 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "معامل تعديل المقادير", "Recipe Scale Factor"),
            value: `${fmt(factor, locale, 2)}×`,
            highlight: true,
          },
          {
            label: pick(locale, "نسبة التغير في المساحة", "Size Change (%)"),
            value: `${pctChange >= 0 ? "+" : ""}${fmt(pctChange, locale, 1)}%`,
          },
          {
            label: pick(locale, "مساحة الصينية الأصلية", "Original Pan Area"),
            value: `${fmt(area1, locale, 0)} cm²`,
          },
          {
            label: pick(locale, "مساحة الصينية الجديدة", "Target Pan Area"),
            value: `${fmt(area2, locale, 0)} cm²`,
          },
          {
            label: pick(locale, "ارتفاع الخليط بدون مضاعفة", "Height if Unscaled"),
            value: `${fmt(batterDepthIfUnscaled, locale, 0)}%`,
          },
          {
            label: pick(locale, "التحويل", "Pan Transition"),
            value: `${shapeLabel(s1, locale)} → ${shapeLabel(s2, locale)}`,
          },
        ],
        breakdown: [
          { label: "Original Pan Area (cm²)", value: Number(area1.toFixed(0)), color: "#f59e0b" },
          { label: "Target Pan Area (cm²)", value: Number(area2.toFixed(0)), color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "جدول مقارنة مقاسات الصواني القياسية", "Standard Baking Pan Area Chart"),
          headers: ["Pan Size", "Area (cm²)", "Scale vs Original"],
          rows: commonPans.map((p) => [
            p.name,
            `${fmt(p.area, locale, 0)} cm²`,
            `${fmt(p.area / area1, locale, 2)}×`,
          ]),
        },
        note: pick(
          locale,
          factor > 1.2
            ? "إذا خبزت نفس الخليط دون مضاعفة في صينية أكبر فسيكون أقل سُمكًا وقد يحتاج وقت خبز أقصر قليلًا."
            : "إذا نقلت الخليط إلى صينية أصغر فاملأها حتى الثلثين فقط لتجنب فيضان الخليط أثناء الخبز.",
          factor > 1.2
            ? "If you keep original ingredient amounts in a larger pan, the batter layer will be thinner — start checking for doneness earlier."
            : "When downsizing pans, fill only about 2/3 full to avoid overflowing and bake slightly longer at 10 °C lower if deeper."
        ),
      };
    },
  },
];
