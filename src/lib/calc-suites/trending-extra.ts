import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatPace(secondsPerUnit: number): string {
  if (!Number.isFinite(secondsPerUnit) || secondsPerUnit <= 0) return "0:00";
  const totalSec = Math.round(secondsPerUnit);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatDurationHm(totalMinutes: number, locale: string): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (locale === "ar") return `${h} س ${m} د`;
  return `${h}h ${m}m`;
}

export const TRENDING_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "air-fryer-converter",
    category: "trending",
    name: "Air Fryer Temp & Time Converter",
    nameAr: "محول حرارة ووقت القلاية الهوائية",
    description:
      "Convert any conventional oven temperature and cooking time into accurate air fryer settings with shake checkpoint and energy savings.",
    descriptionAr:
      "حوّل درجة حرارة ووقت الفرن التقليدي إلى إعدادات دقيقة للقلاية الهوائية مع تنبيه منتصف الوقت وتقدير توفير الكهرباء.",
    formula: "AF Temp ≈ Oven Temp − 15°C (25°F) | AF Time ≈ Oven Time × 0.80",
    fields: [
      { key: "ovenTempC", label: "Oven Temperature (°C)", labelAr: "حرارة الفرن (°م)", defaultValue: 200, min: 80, max: 260, step: "5" },
      { key: "ovenTimeMin", label: "Oven Cook Time (min)", labelAr: "وقت الطهي في الفرن (دقيقة)", defaultValue: 30, min: 2, max: 240, step: "1" },
      { key: "foodType", label: "Food Thickness", labelAr: "نوع وسماكة الطعام", type: "select", defaultValue: "standard", options: [
        { value: "thin", label: "Frozen / Crispy / Thin", labelAr: "مجمد / مقرمش / رفيع" },
        { value: "standard", label: "Standard (Chicken / Veg)", labelAr: "عادي (دجاج / خضار)" },
        { value: "dense", label: "Dense / Thick Roast", labelAr: "كثيف / مشوي سميك" },
      ] },
      { key: "kwhRate", label: "Electricity Rate (/kWh)", labelAr: "سعر الكهرباء (لكل kWh)", defaultValue: 0.16, min: 0, max: 2, step: "0.01" },
    ],
    examples: [
      {
        slug: "oven-200c-30m",
        title: "200°C / 30 min Oven Recipe",
        titleAr: "وصفة فرن 200°م لمدة 30 دقيقة",
        summary: "Converts a standard roast chicken or potato recipe to crisp air fryer timing.",
        summaryAr: "تحويل وصفة شواء قياسية إلى توقيت مثالي في القلاية الهوائية.",
        inputs: { ovenTempC: 200, ovenTimeMin: 30, foodType: "standard", kwhRate: 0.16 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const tempC = Math.min(260, Math.max(80, num(v.ovenTempC, 200)));
      const timeMin = Math.max(2, num(v.ovenTimeMin, 30));
      const food = String(v.foodType || "standard");
      const rate = Math.max(0, num(v.kwhRate, 0.16));

      const tempDropC = food === "thin" ? 20 : food === "dense" ? 10 : 15;
      const timeMult = food === "thin" ? 0.72 : food === "dense" ? 0.85 : 0.8;

      const afTempC = Math.max(80, Math.round((tempC - tempDropC) / 5) * 5);
      const afTempF = Math.round((afTempC * 9) / 5 + 32);
      const ovenTempF = Math.round((tempC * 9) / 5 + 32);
      const afTimeMin = Math.max(2, Math.round(timeMin * timeMult));
      const shakeAt = Math.max(1, Math.round(afTimeMin / 2));
      const timeSaved = Math.max(0, timeMin - afTimeMin);

      // Typical oven ~2.2 kW + 10 min preheat vs air fryer ~1.5 kW + 2 min preheat
      const ovenKwh = ((timeMin + 10) / 60) * 2.2;
      const afKwh = ((afTimeMin + 2) / 60) * 1.5;
      const energySavedPct = safeDiv(Math.max(0, ovenKwh - afKwh), ovenKwh, 0) * 100;
      const costSaved = Math.max(0, ovenKwh - afKwh) * rate;

      return {
        metrics: [
          { label: "Air Fryer Temp (°C / °F)", value: `${afTempC}°C / ${afTempF}°F`, highlight: true },
          { label: "Air Fryer Cook Time", value: `${afTimeMin} ${locale === "ar" ? "د" : "min"}`, highlight: true },
          { label: "Shake / Flip Checkpoint", value: `${shakeAt} ${locale === "ar" ? "د" : "min"}` },
          { label: "Time Saved", value: `${timeSaved} ${locale === "ar" ? "د" : "min"}` },
          { label: "Energy Savings", value: `${pct(energySavedPct, locale, 0)} (${cur(costSaved, locale, pref)})` },
        ],
        breakdown: [
          { label: "Air Fryer Energy", value: Number(afKwh.toFixed(2)), color: "#10b981" },
          { label: "Energy Saved", value: Number(Math.max(0, ovenKwh - afKwh).toFixed(2)), color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Method", "Temp", "Time", "Energy"],
          rows: [
            ["Oven", `${tempC}°C / ${ovenTempF}°F`, `${timeMin} min`, `${fmt(ovenKwh, locale, 2)} kWh`],
            ["Air Fryer", `${afTempC}°C / ${afTempF}°F`, `${afTimeMin} min`, `${fmt(afKwh, locale, 2)} kWh`],
            ["Difference", `-${tempDropC}°C`, `-${timeSaved} min`, `-${pct(energySavedPct, locale, 0)}`],
          ],
        },
      };
    },
  },
  {
    slug: "running-pace-calculator",
    category: "trending",
    name: "Running Pace & Race Predictor",
    nameAr: "حاسبة سرعة الجري وتوقيت السباقات",
    description:
      "Compute running pace per kilometer and mile, average speed, and projected split times for 5K, 10K, half marathon, and marathon races.",
    descriptionAr:
      "احسب معدل وتيرة الجري لكل كيلومتر وميل، والسرعة المتوسطة، وأوقات المرور المتوقعة لسباقات 5 كم و10 كم ونصف الماراثون والماراثون.",
    formula: "Pace = Total Time ÷ Distance | Speed = Distance ÷ Hours",
    fields: [
      { key: "distanceKm", label: "Race Distance (km)", labelAr: "مسافة الجري (كم)", defaultValue: 10, min: 0.4, max: 200, step: "0.1" },
      { key: "runHours", label: "Target Hours", labelAr: "الساعات", defaultValue: 0, min: 0, max: 24, step: "1" },
      { key: "runMinutes", label: "Target Minutes", labelAr: "الدقائق", defaultValue: 50, min: 0, max: 59, step: "1" },
      { key: "runSeconds", label: "Target Seconds", labelAr: "الثواني", defaultValue: 0, min: 0, max: 59, step: "1" },
    ],
    examples: [
      {
        slug: "sub-50-10k",
        title: "50-Minute 10K Pace",
        titleAr: "سباق 10 كم في 50 دقيقة",
        summary: "Exact 5:00/km split target with projected 5K, half, and full marathon times.",
        summaryAr: "وتيرة 5:00 لكل كم مع توقع أزمنة 5 كم ونصف الماراثون والماراثون.",
        inputs: { distanceKm: 10, runHours: 0, runMinutes: 50, runSeconds: 0 },
      },
    ],
    compute: (v, locale) => {
      const distKm = Math.max(0.1, num(v.distanceKm, 10));
      const hours = Math.max(0, Math.floor(num(v.runHours, 0)));
      const mins = Math.max(0, Math.floor(num(v.runMinutes, 50)));
      const secs = Math.max(0, Math.floor(num(v.runSeconds, 0)));
      const totalSec = Math.max(1, hours * 3600 + mins * 60 + secs);

      const paceKm = totalSec / distKm;
      const distMi = distKm / 1.609344;
      const paceMi = totalSec / distMi;
      const speedKmh = distKm / (totalSec / 3600);
      const speedMph = speedKmh / 1.609344;

      // Riegel formula for realistic race projections (exponent 1.06)
      const predict = (targetKm: number) => totalSec * Math.pow(targetKm / distKm, 1.06);
      const fmtClock = (s: number) => {
        const r = Math.round(s);
        const h = Math.floor(r / 3600);
        const m = Math.floor((r % 3600) / 60);
        const sec = r % 60;
        return h > 0
          ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
          : `${m}:${String(sec).padStart(2, "0")}`;
      };

      return {
        metrics: [
          { label: "Pace per Kilometer", value: `${formatPace(paceKm)} /km`, highlight: true },
          { label: "Pace per Mile", value: `${formatPace(paceMi)} /mi` },
          { label: "Speed (km/h)", value: `${fmt(speedKmh, locale, 2)} km/h` },
          { label: "Speed (mph)", value: `${fmt(speedMph, locale, 2)} mph` },
          { label: "Estimated 400m Lap", value: formatPace(paceKm * 0.4) },
        ],
        breakdown: [
          { label: "5K Projection (min)", value: Number((predict(5) / 60).toFixed(1)), color: "#10b981" },
          { label: "10K Projection (min)", value: Number((predict(10) / 60).toFixed(1)), color: "#0ea5e9" },
          { label: "Half Marathon (min)", value: Number((predict(21.0975) / 60).toFixed(1)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Milestone", "Time", "Pace/km"],
          rows: [
            ["1 km", fmtClock(paceKm), formatPace(paceKm)],
            ["5 km", fmtClock(predict(5)), formatPace(predict(5) / 5)],
            ["10 km", fmtClock(predict(10)), formatPace(predict(10) / 10)],
            ["21.1 km (Half)", fmtClock(predict(21.0975)), formatPace(predict(21.0975) / 21.0975)],
            ["42.2 km (Marathon)", fmtClock(predict(42.195)), formatPace(predict(42.195) / 42.195)],
          ],
        },
      };
    },
  },
  {
    slug: "hydration-water-intake",
    category: "trending",
    name: "Daily Water & Hydration Intake",
    nameAr: "حاسبة احتياج الماء اليومي والترطيب",
    description:
      "Calculate recommended daily water intake from body weight, workout duration, climate warmth, and caffeine consumption.",
    descriptionAr:
      "احسب احتياجك اليومي من الماء بدقة بناءً على الوزن، مدة التمرين، حرارة الطقس، واستهلاك القهوة أو الكافيين.",
    formula: "Daily ml = Weight(kg) × 35 + Exercise(min) × 12 + Climate + Caffeine Offset",
    fields: [
      { key: "weightKg", label: "Body Weight (kg)", labelAr: "وزن الجسم (كجم)", defaultValue: 75, min: 20, max: 250, step: "1" },
      { key: "workoutMin", label: "Daily Exercise (min)", labelAr: "مدة التمرين اليومي (دقيقة)", defaultValue: 45, min: 0, max: 300, step: "5" },
      { key: "climate", label: "Climate Condition", labelAr: "طبيعة المناخ", type: "select", defaultValue: "temperate", options: [
        { value: "cool", label: "Cool / Mild", labelAr: "بارد / معتدل" },
        { value: "temperate", label: "Normal Room / Warm", labelAr: "دافئ / عادي" },
        { value: "hot", label: "Hot / Humid / Summer", labelAr: "حار / رطب / صيف" },
      ] },
      { key: "caffeineCups", label: "Coffee / Tea Cups", labelAr: "أكواب القهوة / الكافيين", defaultValue: 2, min: 0, max: 12, step: "1" },
    ],
    examples: [
      {
        slug: "active-75kg-adult",
        title: "75 kg Active Adult, 45 min Workout",
        titleAr: "شخص نشط بوزن 75 كجم وتمرين 45 دقيقة",
        summary: "Baseline hydration plus workout sweat replenishment and mild coffee offset.",
        summaryAr: "الاحتياج الأساسي مع تعويض سوائل التمرين وتأثير الكافيين.",
        inputs: { weightKg: 75, workoutMin: 45, climate: "temperate", caffeineCups: 2 },
      },
    ],
    compute: (v, locale) => {
      const weight = Math.max(20, num(v.weightKg, 75));
      const workout = Math.max(0, num(v.workoutMin, 45));
      const climate = String(v.climate || "temperate");
      const cups = Math.max(0, Math.floor(num(v.caffeineCups, 2)));

      const baseMl = weight * 35;
      const exerciseMl = workout * 12;
      const climateMl = climate === "hot" ? 600 : climate === "temperate" ? 200 : 0;
      const caffeineMl = cups * 120;
      const totalMl = baseMl + exerciseMl + climateMl + caffeineMl;
      const liters = totalMl / 1000;
      const oz = totalMl / 29.5735;
      const glasses = Math.ceil(totalMl / 250);
      const bottles500 = Math.ceil(totalMl / 500);

      return {
        metrics: [
          { label: "Daily Water Target", value: `${fmt(liters, locale, 2)} L`, highlight: true },
          { label: "Fluid Ounces", value: `${fmt(oz, locale, 0)} fl oz` },
          { label: "Glasses (250 ml)", value: `${glasses}` },
          { label: "Bottles (500 ml)", value: `${bottles500}` },
          { label: "Hourly Pace (16h awake)", value: `${Math.round(totalMl / 16)} ml/h` },
        ],
        breakdown: [
          { label: "Baseline Weight", value: Math.round(baseMl), color: "#0ea5e9" },
          { label: "Workout Recovery", value: Math.round(exerciseMl), color: "#10b981" },
          { label: "Climate & Caffeine", value: Math.round(climateMl + caffeineMl), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Time Block", "Target", "Glasses"],
          rows: [
            ["Morning (07:00–11:00)", `${Math.round(totalMl * 0.25)} ml`, `${(totalMl * 0.25 / 250).toFixed(1)}`],
            ["Midday (11:00–15:00)", `${Math.round(totalMl * 0.30)} ml`, `${(totalMl * 0.30 / 250).toFixed(1)}`],
            ["Afternoon (15:00–19:00)", `${Math.round(totalMl * 0.30)} ml`, `${(totalMl * 0.30 / 250).toFixed(1)}`],
            ["Evening (19:00–22:00)", `${Math.round(totalMl * 0.15)} ml`, `${(totalMl * 0.15 / 250).toFixed(1)}`],
          ],
        },
      };
    },
  },
  {
    slug: "coffee-brew-ratio",
    category: "trending",
    name: "Coffee Brew Ratio & Caffeine",
    nameAr: "حاسبة نسبة تحضير القهوة والكافيين",
    description:
      "Measure exact coffee beans weight, water volume, bloom pour amount, and estimated caffeine across Pour Over, Espresso, French Press, and Cold Brew.",
    descriptionAr:
      "احسب وزن البن والماء بدقة مع ماء الترطيب الأولي ومحتوى الكافيين المقدر لطرق V60، الإسبريسو، الفرنش برس، والكولد برو.",
    formula: "Coffee (g) = Water (ml) ÷ Brew Ratio | Bloom = Coffee × 2.5",
    fields: [
      { key: "brewMethod", label: "Brewing Method", labelAr: "طريقة التحضير", type: "select", defaultValue: "pourover", options: [
        { value: "pourover", label: "Pour Over / V60 (1:16)", labelAr: "قهوة مقطرة V60 (1:16)" },
        { value: "french", label: "French Press (1:15)", labelAr: "فرنش برس (1:15)" },
        { value: "aeropress", label: "AeroPress (1:14)", labelAr: "أيروبريس (1:14)" },
        { value: "espresso", label: "Espresso (1:2)", labelAr: "إسبريسو (1:2)" },
        { value: "coldbrew", label: "Cold Brew Concentrate (1:8)", labelAr: "كولد برو مركز (1:8)" },
      ] },
      { key: "waterMl", label: "Target Water / Yield (ml)", labelAr: "كمية الماء المطلوبة (مل)", defaultValue: 320, min: 30, max: 3000, step: "10" },
      { key: "cupsCount", label: "Servings / Cups", labelAr: "عدد الأكواب", defaultValue: 2, min: 1, max: 20, step: "1" },
      { key: "roastType", label: "Bean Type", labelAr: "نوع حبوب القهوة", type: "select", defaultValue: "arabica", options: [
        { value: "arabica", label: "100% Arabica (~1.2% caffeine)", labelAr: "أرابيكا صافية (~1.2% كافيين)" },
        { value: "blend", label: "Blend (~1.7% caffeine)", labelAr: "مزيج متوازن (~1.7% كافيين)" },
        { value: "robusta", label: "Robusta (~2.2% caffeine)", labelAr: "روبوستا (~2.2% كافيين)" },
      ] },
    ],
    examples: [
      {
        slug: "v60-two-cups",
        title: "Two-Cup V60 Pour Over (320 ml)",
        titleAr: "كوبان قهوة مقطرة V60 (320 مل)",
        summary: "Classic 1:16 golden ratio yielding 20 g coffee and 50 ml bloom water.",
        summaryAr: "النسبة الذهبية 1:16 بمقدار 20 جم بن و50 مل ماء ترطيب.",
        inputs: { brewMethod: "pourover", waterMl: 320, cupsCount: 2, roastType: "arabica" },
      },
    ],
    compute: (v, locale) => {
      const method = String(v.brewMethod || "pourover");
      const waterMl = Math.max(30, num(v.waterMl, 320));
      const cups = Math.max(1, Math.floor(num(v.cupsCount, 2)));
      const roast = String(v.roastType || "arabica");

      const ratios: Record<string, number> = {
        pourover: 16,
        french: 15,
        aeropress: 14,
        espresso: 2,
        coldbrew: 8,
      };
      const ratio = ratios[method] ?? 16;
      const coffeeGrams = waterMl / ratio;
      const bloomMl = method === "espresso" || method === "coldbrew" ? 0 : coffeeGrams * 2.5;
      const caffPct = roast === "robusta" ? 0.022 : roast === "blend" ? 0.017 : 0.012;
      const extractionEff = method === "espresso" ? 0.65 : method === "coldbrew" ? 0.72 : 0.80;
      const totalCaffeineMg = coffeeGrams * 1000 * caffPct * extractionEff;
      const caffPerCup = totalCaffeineMg / cups;
      const tablesp = coffeeGrams / 5.5;

      return {
        metrics: [
          { label: "Coffee Beans Needed", value: `${fmt(coffeeGrams, locale, 1)} g`, highlight: true },
          { label: "Brew Ratio", value: `1 : ${ratio}` },
          { label: "Bloom Water (30s)", value: bloomMl > 0 ? `${Math.round(bloomMl)} ml` : "—" },
          { label: "Total Caffeine", value: `${Math.round(totalCaffeineMg)} mg` },
          { label: "Caffeine per Cup", value: `${Math.round(caffPerCup)} mg` },
        ],
        breakdown: [
          { label: "Coffee Dose (g)", value: Number(coffeeGrams.toFixed(1)), color: "#92400e" },
          { label: "Bloom Water (ml)", value: Math.round(bloomMl), color: "#f59e0b" },
          { label: "Remaining Water (ml)", value: Math.round(Math.max(0, waterMl - bloomMl)), color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Strength", "Ratio", "Coffee (g)", "Caffeine"],
          rows: [
            ["Mild", `1:${ratio + 2}`, `${fmt(waterMl / (ratio + 2), locale, 1)} g`, `${Math.round((waterMl / (ratio + 2)) * 1000 * caffPct * extractionEff)} mg`],
            ["Standard", `1:${ratio}`, `${fmt(coffeeGrams, locale, 1)} g`, `${Math.round(totalCaffeineMg)} mg`],
            ["Strong", `1:${Math.max(1.5, ratio - 2)}`, `${fmt(waterMl / Math.max(1.5, ratio - 2), locale, 1)} g`, `${Math.round((waterMl / Math.max(1.5, ratio - 2)) * 1000 * caffPct * extractionEff)} mg`],
            ["Per Serving", `~${fmt(tablesp, locale, 1)} tbsp`, `${fmt(coffeeGrams / cups, locale, 1)} g`, `${Math.round(caffPerCup)} mg`],
          ],
        },
      };
    },
  },
  {
    slug: "ideal-body-weight",
    category: "trending",
    name: "Ideal Body Weight & Frame",
    nameAr: "حاسبة الوزن المثالي حسب الطول والبنية",
    description:
      "Compare your ideal weight range across four medical formulas (Devine, Robinson, Miller, Hamwi) adjusted for body frame size and healthy BMI.",
    descriptionAr:
      "قارن وزنك المثالي عبر 4 معادلات طبية عالمية (ديفاين، روبنسون، ميلر، هاموي) مع نطاق مؤشر كتلة الجسم وحجم البنية الجسدية.",
    formula: "Devine (M): 50 + 2.3 × (in − 60) | Devine (F): 45.5 + 2.3 × (in − 60)",
    fields: [
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 130, max: 230, step: "1" },
      { key: "sex", label: "Biological Sex", labelAr: "الجنس", type: "select", defaultValue: "male", options: [
        { value: "male", label: "Male", labelAr: "ذكر" },
        { value: "female", label: "Female", labelAr: "أنثى" },
      ] },
      { key: "frame", label: "Body Frame Size", labelAr: "حجم بنية الجسم", type: "select", defaultValue: "medium", options: [
        { value: "small", label: "Small Frame (-10%)", labelAr: "بنية نحيفة (-10%)" },
        { value: "medium", label: "Medium Frame (Standard)", labelAr: "بنية متوسطة (قياسي)" },
        { value: "large", label: "Large Frame (+10%)", labelAr: "بنية عريضة (+10%)" },
      ] },
    ],
    examples: [
      {
        slug: "height-175-male",
        title: "175 cm Male, Medium Frame",
        titleAr: "رجل بطول 175 سم وبنية متوسطة",
        summary: "Medical formula average plus healthy BMI range (18.5–24.9).",
        summaryAr: "متوسط المعادلات الطبية مع نطاق الوزن الصحي لمؤشر كتلة الجسم.",
        inputs: { heightCm: 175, sex: "male", frame: "medium" },
      },
    ],
    compute: (v, locale) => {
      const cm = Math.min(230, Math.max(130, num(v.heightCm, 175)));
      const sex = String(v.sex || "male");
      const frame = String(v.frame || "medium");
      const inchesOver5ft = Math.max(0, cm / 2.54 - 60);
      const adj = frame === "small" ? 0.9 : frame === "large" ? 1.1 : 1;

      const devine = (sex === "male" ? 50 + 2.3 * inchesOver5ft : 45.5 + 2.3 * inchesOver5ft) * adj;
      const robinson = (sex === "male" ? 52 + 1.9 * inchesOver5ft : 49 + 1.7 * inchesOver5ft) * adj;
      const miller = (sex === "male" ? 56.2 + 1.41 * inchesOver5ft : 53.1 + 1.36 * inchesOver5ft) * adj;
      const hamwi = (sex === "male" ? 48 + 2.7 * inchesOver5ft : 45.5 + 2.2 * inchesOver5ft) * adj;
      const average = (devine + robinson + miller + hamwi) / 4;

      const hM = cm / 100;
      const bmiLow = 18.5 * hM * hM;
      const bmiHigh = 24.9 * hM * hM;
      const bmiMid = 21.7 * hM * hM;
      const gaugeTone: "info" | "safe" | "warn" =
        average < bmiLow ? "info" : average > bmiHigh ? "warn" : "safe";
      const gaugeStatus =
        average < bmiLow
          ? pick(locale, "أقل من نطاق BMI الصحي", "Below healthy BMI band")
          : average > bmiHigh
            ? pick(locale, "أعلى من نطاق BMI الصحي", "Above healthy BMI band")
            : pick(locale, "ضمن نطاق BMI الصحي", "Within healthy BMI band");

      return {
        metrics: [
          { label: "Average Ideal Weight", value: `${fmt(average, locale, 1)} kg`, highlight: true },
          { label: "Healthy BMI Range", value: `${fmt(bmiLow, locale, 1)} – ${fmt(bmiHigh, locale, 1)} kg` },
          { label: "Devine Formula", value: `${fmt(devine, locale, 1)} kg` },
          { label: "Robinson Formula", value: `${fmt(robinson, locale, 1)} kg` },
          { label: "Miller / Hamwi", value: `${fmt(miller, locale, 1)} / ${fmt(hamwi, locale, 1)} kg` },
          { label: "BMI Midpoint (21.7)", value: `${fmt(bmiMid, locale, 1)} kg` },
          { label: "Ideal Weight (lb)", value: `${fmt(average * 2.20462, locale, 1)} lb` },
        ],
        breakdown: [
          { label: "Devine", value: Number(devine.toFixed(1)), color: "#0ea5e9" },
          { label: "Robinson", value: Number(robinson.toFixed(1)), color: "#10b981" },
          { label: "Miller", value: Number(miller.toFixed(1)), color: "#f59e0b" },
          { label: "Hamwi", value: Number(hamwi.toFixed(1)), color: "#8b5cf6" },
        ],
        gauge: {
          value: Number(average.toFixed(1)),
          min: Number((bmiLow * 0.85).toFixed(1)),
          max: Number((bmiHigh * 1.15).toFixed(1)),
          unit: "kg",
          statusLabel: gaugeStatus,
          statusTone: gaugeTone,
          zones: [
            { label: pick(locale, "نحافة", "Under"), end: Number(bmiLow.toFixed(1)), tone: "info" },
            { label: pick(locale, "صحي", "Healthy"), end: Number(bmiHigh.toFixed(1)), tone: "safe" },
            { label: pick(locale, "زيادة", "Over"), end: Number((bmiHigh * 1.15).toFixed(1)), tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Formula", "Weight (kg)", "Weight (lb)"],
          rows: [
            ["Devine (1974)", `${fmt(devine, locale, 1)} kg`, `${fmt(devine * 2.20462, locale, 1)} lb`],
            ["Robinson (1983)", `${fmt(robinson, locale, 1)} kg`, `${fmt(robinson * 2.20462, locale, 1)} lb`],
            ["Miller (1983)", `${fmt(miller, locale, 1)} kg`, `${fmt(miller * 2.20462, locale, 1)} lb`],
            ["Hamwi (1964)", `${fmt(hamwi, locale, 1)} kg`, `${fmt(hamwi * 2.20462, locale, 1)} lb`],
            ["Healthy BMI", `${fmt(bmiLow, locale, 1)}–${fmt(bmiHigh, locale, 1)} kg`, `${fmt(bmiLow * 2.20462, locale, 0)}–${fmt(bmiHigh * 2.20462, locale, 0)} lb`],
          ],
        },
      };
    },
  },
  {
    slug: "carbon-footprint-estimator",
    category: "trending",
    name: "Personal Carbon Footprint Estimator",
    nameAr: "حاسبة البصمة الكربونية السنوية",
    description:
      "Estimate annual CO₂ emissions from driving, home electricity, flights, and diet, and see how many trees are needed to offset your footprint.",
    descriptionAr:
      "قدّر انبعاثات ثاني أكسيد الكربون السنوية من القيادة والكهرباء والطيران والغذاء مع عدد الأشجار المطلوب لتعويض بصمتك.",
    formula: "CO₂ = Driving×0.192 + kWh×12×0.42 + Flights×350 + Diet Factor",
    fields: [
      { key: "annualKm", label: "Annual Driving (km)", labelAr: "مسافة القيادة السنوية (كم)", defaultValue: 12000, min: 0, max: 200000, step: "500" },
      { key: "monthlyKwh", label: "Monthly Electricity (kWh)", labelAr: "استهلاك الكهرباء الشهري (kWh)", defaultValue: 450, min: 0, max: 10000, step: "25" },
      { key: "flightsYr", label: "Round-Trip Flights / Year", labelAr: "رحلات الطيران ذهاباً وإياباً/سنة", defaultValue: 2, min: 0, max: 50, step: "1" },
      { key: "dietType", label: "Primary Diet", labelAr: "النظام الغذائي السائد", type: "select", defaultValue: "mixed", options: [
        { value: "vegan", label: "Plant-Based / Vegan", labelAr: "نباتي صرف" },
        { value: "vegetarian", label: "Vegetarian", labelAr: "نباتي" },
        { value: "mixed", label: "Average Mixed Diet", labelAr: "غذاء متنوع متوسط" },
        { value: "meat", label: "High Meat Diet", labelAr: "غني باللحوم" },
      ] },
    ],
    examples: [
      {
        slug: "typical-city-adult",
        title: "12,000 km Driving + 450 kWh/mo",
        titleAr: "قيادة 12,000 كم + كهرباء 450 kWh شهرياً",
        summary: "Standard urban footprint compared to the ~4.7 t/yr global average.",
        summaryAr: "مقارنة البصمة الكربونية السنوية بالمتوسط العالمي البالغ 4.7 طن.",
        inputs: { annualKm: 12000, monthlyKwh: 450, flightsYr: 2, dietType: "mixed" },
      },
    ],
    compute: (v, locale) => {
      const km = Math.max(0, num(v.annualKm, 12000));
      const kwh = Math.max(0, num(v.monthlyKwh, 450));
      const flights = Math.max(0, num(v.flightsYr, 2));
      const diet = String(v.dietType || "mixed");

      const dietMap: Record<string, number> = {
        vegan: 1050,
        vegetarian: 1400,
        mixed: 2100,
        meat: 3100,
      };
      const drivingKg = km * 0.192;
      const elecKg = kwh * 12 * 0.42;
      const flightKg = flights * 350;
      const dietKg = dietMap[diet] ?? 2100;

      const totalKg = drivingKg + elecKg + flightKg + dietKg;
      const totalTons = totalKg / 1000;
      const treesNeeded = Math.ceil(totalKg / 21.7);
      const globalDiffPct = ((totalTons - 4.7) / 4.7) * 100;

      return {
        metrics: [
          { label: "Annual Footprint", value: `${fmt(totalTons, locale, 2)} t CO₂`, highlight: true },
          { label: "Trees to Offset", value: `${treesNeeded}` },
          { label: "Monthly Average", value: `${fmt(totalKg / 12, locale, 0)} kg` },
          { label: "vs Global Avg (4.7 t)", value: `${globalDiffPct >= 0 ? "+" : ""}${pct(globalDiffPct, locale, 0)}` },
          { label: "Driving Share", value: pct(safeDiv(drivingKg, totalKg, 0) * 100, locale, 1) },
        ],
        breakdown: [
          { label: "Driving", value: Math.round(drivingKg), color: "#f59e0b" },
          { label: "Electricity", value: Math.round(elecKg), color: "#0ea5e9" },
          { label: "Flights", value: Math.round(flightKg), color: "#ef4444" },
          { label: "Diet", value: Math.round(dietKg), color: "#10b981" },
        ],
        schedule: {
          headers: ["Category", "Annual CO₂", "Share"],
          rows: [
            ["Driving", `${fmt(drivingKg, locale, 0)} kg`, pct(safeDiv(drivingKg, totalKg, 0) * 100, locale, 1)],
            ["Electricity", `${fmt(elecKg, locale, 0)} kg`, pct(safeDiv(elecKg, totalKg, 0) * 100, locale, 1)],
            ["Flights", `${fmt(flightKg, locale, 0)} kg`, pct(safeDiv(flightKg, totalKg, 0) * 100, locale, 1)],
            ["Diet", `${fmt(dietKg, locale, 0)} kg`, pct(safeDiv(dietKg, totalKg, 0) * 100, locale, 1)],
          ],
        },
      };
    },
  },
  {
    slug: "streaming-watch-time",
    category: "trending",
    name: "Binge-Watch & Series Duration",
    nameAr: "حاسبة مدة مشاهدة المسلسلات والكورسات",
    description:
      "Calculate total runtime for any TV series, anime, or video course, factoring in skipped intros, playback speed (1×–2×), and daily watch hours.",
    descriptionAr:
      "احسب المدة الإجمالية لإنهاء أي مسلسل أو أنمي أو دورة فيديو مع تخطي المقدمات وتغيير سرعة التشغيل وعدد ساعات المشاهدة يومياً.",
    formula: "Effective Time = [Episodes × (Length − Intro Skip)] ÷ Speed",
    fields: [
      { key: "episodes", label: "Number of Episodes", labelAr: "عدد الحلقات أو الدروس", defaultValue: 24, min: 1, max: 5000, step: "1" },
      { key: "episodeMin", label: "Episode Length (min)", labelAr: "مدة الحلقة (دقيقة)", defaultValue: 45, min: 1, max: 300, step: "1" },
      { key: "skipMin", label: "Skip Intro / Outro (min)", labelAr: "تخطي المقدمة والنهاية (دقيقة)", defaultValue: 3, min: 0, max: 20, step: "0.5" },
      { key: "speed", label: "Playback Speed (×)", labelAr: "سرعة التشغيل (×)", type: "select", defaultValue: "1.25", options: [
        { value: "1", label: "1.0× (Normal)", labelAr: "1.0× (عادي)" },
        { value: "1.25", label: "1.25×", labelAr: "1.25×" },
        { value: "1.5", label: "1.5×", labelAr: "1.5×" },
        { value: "1.75", label: "1.75×", labelAr: "1.75×" },
        { value: "2", label: "2.0× (Double)", labelAr: "2.0× (مضاعف)" },
      ] },
      { key: "dailyHours", label: "Watch Hours / Day", labelAr: "ساعات المشاهدة يومياً", defaultValue: 2, min: 0.25, max: 24, step: "0.25" },
    ],
    examples: [
      {
        slug: "series-24-ep-125x",
        title: "24 Episodes × 45 min at 1.25×",
        titleAr: "24 حلقة × 45 دقيقة بسرعة 1.25×",
        summary: "Skipping 3 min of intro/outro and watching 2 hours daily.",
        summaryAr: "تخطي 3 دقائق مقدمة ونهاية مع مشاهدة ساعتين يومياً.",
        inputs: { episodes: 24, episodeMin: 45, skipMin: 3, speed: "1.25", dailyHours: 2 },
      },
    ],
    compute: (v, locale) => {
      const eps = Math.max(1, Math.floor(num(v.episodes, 24)));
      const len = Math.max(1, num(v.episodeMin, 45));
      const skip = Math.min(len - 0.5, Math.max(0, num(v.skipMin, 3)));
      const speed = Math.max(0.5, num(v.speed, 1.25));
      const dailyHrs = Math.max(0.25, num(v.dailyHours, 2));

      const rawMin = eps * len;
      const afterSkipMin = eps * (len - skip);
      const effectiveMin = afterSkipMin / speed;
      const savedMin = rawMin - effectiveMin;
      const days = safeDiv(effectiveMin / 60, dailyHrs, 0);

      return {
        metrics: [
          { label: "Total Watch Time", value: formatDurationHm(effectiveMin, locale), highlight: true },
          { label: "Days to Finish", value: `${fmt(days, locale, 1)}` },
          { label: "Time Saved", value: formatDurationHm(savedMin, locale) },
          { label: "Effective Episode", value: `${fmt((len - skip) / speed, locale, 1)} ${locale === "ar" ? "د" : "min"}` },
          { label: "Original Runtime", value: formatDurationHm(rawMin, locale) },
        ],
        breakdown: [
          { label: "Active Viewing (min)", value: Math.round(effectiveMin), color: "#0ea5e9" },
          { label: "Time Saved (min)", value: Math.round(savedMin), color: "#10b981" },
        ],
        schedule: {
          headers: ["Speed", "Total Time", "Days"],
          rows: [
            ["1.0×", formatDurationHm(afterSkipMin / 1, locale), fmt(afterSkipMin / 60 / dailyHrs, locale, 1)],
            ["1.25×", formatDurationHm(afterSkipMin / 1.25, locale), fmt(afterSkipMin / 1.25 / 60 / dailyHrs, locale, 1)],
            ["1.5×", formatDurationHm(afterSkipMin / 1.5, locale), fmt(afterSkipMin / 1.5 / 60 / dailyHrs, locale, 1)],
            ["2.0×", formatDurationHm(afterSkipMin / 2, locale), fmt(afterSkipMin / 2 / 60 / dailyHrs, locale, 1)],
          ],
        },
      };
    },
  },
  {
    slug: "home-internet-speed-needs",
    category: "trending",
    name: "Home Internet Speed Recommender",
    nameAr: "حاسبة سرعة الإنترنت المطلوبة للمنزل",
    description:
      "Determine the exact download and upload Mbps plan your household needs based on 4K streaming, HD TVs, video calls, gaming, and connected devices.",
    descriptionAr:
      "حدد باقة سرعة الإنترنت المناسبة لمنزلك (التحميل والرفع بالميجابت) بناءً على البث بجودة 4K وHD ومكالمات الفيديو والألعاب والأجهزة المتصلة.",
    formula: "Mbps = (4K×25 + HD×8 + Calls×6 + Gaming×15 + Smart×2) × 1.3 Headroom",
    fields: [
      { key: "streams4k", label: "Simultaneous 4K Streams", labelAr: "بث فيديو 4K متزامن", defaultValue: 2, min: 0, max: 15, step: "1" },
      { key: "streamsHd", label: "HD Streams / Browsing", labelAr: "بث HD أو تصفح متزامن", defaultValue: 2, min: 0, max: 20, step: "1" },
      { key: "videoCalls", label: "Work Video Calls", labelAr: "مكالمات فيديو للعمل/الدراسة", defaultValue: 2, min: 0, max: 15, step: "1" },
      { key: "gamers", label: "Online Gamers / Consoles", labelAr: "أجهزة ألعاب أونلاين", defaultValue: 1, min: 0, max: 10, step: "1" },
      { key: "smartDevices", label: "Smart Home / Cameras", labelAr: "أجهزة ذكية وكاميرات", defaultValue: 6, min: 0, max: 100, step: "1" },
    ],
    examples: [
      {
        slug: "family-home-office",
        title: "Family + 2 Remote Workers",
        titleAr: "عائلة مع شخصين يعملان عن بُعد",
        summary: "2 4K TVs, 2 HD screens, 2 Zoom calls, 1 console, and 6 smart devices.",
        summaryAr: "شاشتا 4K، شاشتا HD، مكالمتا عمل، جهاز ألعاب، و6 أجهزة ذكية.",
        inputs: { streams4k: 2, streamsHd: 2, videoCalls: 2, gamers: 1, smartDevices: 6 },
      },
    ],
    compute: (v, locale) => {
      const s4k = Math.max(0, Math.floor(num(v.streams4k, 2)));
      const sHd = Math.max(0, Math.floor(num(v.streamsHd, 2)));
      const calls = Math.max(0, Math.floor(num(v.videoCalls, 2)));
      const gamers = Math.max(0, Math.floor(num(v.gamers, 1)));
      const smart = Math.max(0, Math.floor(num(v.smartDevices, 6)));

      const dl4k = s4k * 25;
      const dlHd = sHd * 8;
      const dlCalls = calls * 6;
      const dlGaming = gamers * 15;
      const dlSmart = smart * 2;
      const rawDl = dl4k + dlHd + dlCalls + dlGaming + dlSmart;
      const recDl = Math.max(25, Math.ceil((rawDl * 1.3) / 10) * 10);
      const recUl = Math.max(10, Math.ceil(((calls * 6 + smart * 2.5 + gamers * 5) * 1.3) / 5) * 5);

      const estPlan =
        recDl <= 50 ? 50 : recDl <= 100 ? 100 : recDl <= 200 ? 200 : recDl <= 300 ? 300 : recDl <= 500 ? 500 : 1000;
      const monthlyGb = (s4k * 7 + sHd * 2.5 + calls * 1.2 + gamers * 1.5 + smart * 0.4) * 3 * 30;

      return {
        metrics: [
          { label: "Recommended Plan", value: `${estPlan} Mbps`, highlight: true },
          { label: "Minimum Download", value: `${recDl} Mbps` },
          { label: "Minimum Upload", value: `${recUl} Mbps` },
          { label: "Est. Monthly Data", value: `${fmt(monthlyGb, locale, 0)} GB` },
          { label: "Headroom Buffer", value: "30%" },
        ],
        breakdown: [
          { label: "4K Streaming", value: dl4k, color: "#8b5cf6" },
          { label: "HD & Browsing", value: dlHd, color: "#0ea5e9" },
          { label: "Calls & Gaming", value: dlCalls + dlGaming, color: "#10b981" },
          { label: "Smart Devices", value: dlSmart, color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Category", "Down Mbps", "Up Mbps"],
          rows: [
            ["4K Streams", `${dl4k}`, `${s4k * 1}`],
            ["HD Streams", `${dlHd}`, `${sHd * 1}`],
            ["Video Calls", `${dlCalls}`, `${calls * 6}`],
            ["Gaming", `${dlGaming}`, `${gamers * 5}`],
            ["Smart Devices", `${dlSmart}`, `${Math.round(smart * 2.5)}`],
          ],
        },
      };
    },
  },
  {
    slug: "screen-ppi-resolution",
    category: "trending",
    name: "Screen Size, PPI & Viewing Distance",
    nameAr: "حاسبة كثافة الشاشة (PPI) ومسافة المشاهدة",
    description:
      "Calculate pixel density (PPI), dot pitch, physical width/height in cm, exact aspect ratio, and optimal Retina viewing distance for any display.",
    descriptionAr:
      "احسب كثافة البكسلات (PPI) وحجم النقطة والأبعاد الفعلية بالسنتيمتر ونسبة العرض إلى الارتفاع ومسافة المشاهدة المثالية لأي شاشة.",
    formula: "PPI = √(W² + H²) ÷ Diagonal (in) | Retina Distance ≈ 3438 ÷ PPI (in)",
    fields: [
      { key: "widthPx", label: "Horizontal Pixels (W)", labelAr: "العرض بالبكسل", defaultValue: 3840, min: 100, max: 16000, step: "1" },
      { key: "heightPx", label: "Vertical Pixels (H)", labelAr: "الارتفاع بالبكسل", defaultValue: 2160, min: 100, max: 16000, step: "1" },
      { key: "diagonalIn", label: "Screen Diagonal (inches)", labelAr: "قطر الشاشة (بوصة)", defaultValue: 27, min: 1, max: 200, step: "0.1" },
    ],
    examples: [
      {
        slug: "27in-4k-monitor",
        title: "27\" 4K Monitor (3840×2160)",
        titleAr: "شاشة 27 بوصة بدقة 4K",
        summary: "163 PPI sharp desktop monitor with 53 cm Retina viewing distance.",
        summaryAr: "كثافة عالية 163 PPI ومسافة مشاهدة مثالية تبلغ 53 سم.",
        inputs: { widthPx: 3840, heightPx: 2160, diagonalIn: 27 },
      },
    ],
    compute: (v, locale) => {
      const wPx = Math.max(100, Math.round(num(v.widthPx, 3840)));
      const hPx = Math.max(100, Math.round(num(v.heightPx, 2160)));
      const diagIn = Math.max(1, num(v.diagonalIn, 27));

      const diagPx = Math.hypot(wPx, hPx);
      const ppi = diagPx / diagIn;
      const dotPitchMm = 25.4 / ppi;
      const totalMp = (wPx * hPx) / 1_000_000;

      const widthIn = diagIn * (wPx / diagPx);
      const heightIn = diagIn * (hPx / diagPx);
      const widthCm = widthIn * 2.54;
      const heightCm = heightIn * 2.54;
      const areaCm2 = widthCm * heightCm;
      const div = gcdInt(wPx, hPx);
      const aspect = `${wPx / div}:${hPx / div}`;
      const retinaIn = 3438 / ppi;
      const retinaCm = retinaIn * 2.54;

      return {
        metrics: [
          { label: "Pixel Density (PPI)", value: `${fmt(ppi, locale, 1)} PPI`, highlight: true },
          { label: "Physical Size (W×H)", value: `${fmt(widthCm, locale, 1)} × ${fmt(heightCm, locale, 1)} cm` },
          { label: "Retina Viewing Distance", value: `${fmt(retinaCm, locale, 0)} cm (${fmt(retinaIn, locale, 1)} in)` },
          { label: "Aspect Ratio", value: aspect },
          { label: "Dot Pitch / Megapixels", value: `${fmt(dotPitchMm, locale, 3)} mm · ${fmt(totalMp, locale, 2)} MP` },
        ],
        breakdown: [
          { label: "Width (cm)", value: Number(widthCm.toFixed(1)), color: "#0ea5e9" },
          { label: "Height (cm)", value: Number(heightCm.toFixed(1)), color: "#10b981" },
          { label: "Diagonal (cm)", value: Number((diagIn * 2.54).toFixed(1)), color: "#8b5cf6" },
        ],
        schedule: {
          headers: ["Property", "Metric", "Imperial"],
          rows: [
            ["Width", `${fmt(widthCm, locale, 1)} cm`, `${fmt(widthIn, locale, 2)} in`],
            ["Height", `${fmt(heightCm, locale, 1)} cm`, `${fmt(heightIn, locale, 2)} in`],
            ["Screen Area", `${fmt(areaCm2, locale, 0)} cm²`, `${fmt(widthIn * heightIn, locale, 1)} in²`],
            ["Retina Distance", `${fmt(retinaCm, locale, 0)} cm`, `${fmt(retinaIn, locale, 1)} in`],
          ],
        },
      };
    },
  },
  {
    slug: "shoe-size-converter",
    category: "trending",
    name: "International Shoe Size Converter",
    nameAr: "محول مقاسات الأحذية العالمي",
    description:
      "Convert shoe sizes accurately across EU, US Men, US Women, UK, and foot length in centimeters (JP/Mondopoint) with a full reference chart.",
    descriptionAr:
      "حوّل مقاسات الأحذية بدقة بين المقاسات الأوروبية والأمريكية (رجال ونساء) والبريطانية وطول القدم بالسنتيمتر مع جدول مرجعي كامل.",
    formula: "Foot Length (cm) = Standard Last Reference → EU / US / UK / JP",
    fields: [
      { key: "system", label: "Input Size System", labelAr: "نظام المقاس المُدخل", type: "select", defaultValue: "eu", options: [
        { value: "eu", label: "EU (European)", labelAr: "أوروبي (EU)" },
        { value: "usm", label: "US Men", labelAr: "أمريكي رجالي (US M)" },
        { value: "usw", label: "US Women", labelAr: "أمريكي نسائي (US W)" },
        { value: "uk", label: "UK (British)", labelAr: "بريطاني (UK)" },
        { value: "cm", label: "Foot Length (cm / JP)", labelAr: "طول القدم (سم / ياباني)" },
      ] },
      { key: "sizeVal", label: "Shoe Size Value", labelAr: "قيمة المقاس", defaultValue: 42, min: 3, max: 52, step: "0.5" },
    ],
    examples: [
      {
        slug: "eu-42-mens",
        title: "EU 42 to US / UK / CM",
        titleAr: "تحويل مقاس 42 أوروبي إلى أمريكي وبريطاني",
        summary: "Instant global sizing across international retail brands.",
        summaryAr: "تحويل فوري دقيق لتسوق الأحذية من المتاجر العالمية.",
        inputs: { system: "eu", sizeVal: 42 },
      },
    ],
    compute: (v, locale) => {
      const sys = String(v.system || "eu");
      const val = Math.max(3, num(v.sizeVal, 42));

      // Standard Brannock/ISO approximate foot-length anchor in cm
      let cm = 26.5;
      if (sys === "eu") cm = (val - 1.5) * 0.6667;
      else if (sys === "usm") cm = (val + 22) * 0.8467;
      else if (sys === "usw") cm = (val + 20.5) * 0.8467;
      else if (sys === "uk") cm = (val + 23) * 0.8467;
      else cm = val;

      cm = Math.min(34, Math.max(18, cm));
      const roundHalf = (n: number) => Math.round(n * 2) / 2;

      const eu = roundHalf(cm / 0.6667 + 1.5);
      const usm = roundHalf(cm / 0.8467 - 22);
      const usw = roundHalf(cm / 0.8467 - 20.5);
      const uk = roundHalf(cm / 0.8467 - 23);
      const footIn = cm / 2.54;

      const chartCm = [cm - 1.0, cm - 0.5, cm, cm + 0.5, cm + 1.0];

      return {
        metrics: [
          { label: "Foot Length (CM / JP)", value: `${fmt(cm, locale, 1)} cm`, highlight: true },
          { label: "EU (European)", value: `${eu}` },
          { label: "US Men", value: `${usm}` },
          { label: "US Women", value: `${usw}` },
          { label: "UK (British)", value: `${uk}` },
        ],
        breakdown: [
          { label: "Foot Length (cm)", value: Number(cm.toFixed(1)), color: "#0ea5e9" },
          { label: "Foot Length (in)", value: Number(footIn.toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          headers: ["CM", "EU", "US Men", "US Women", "UK"],
          rows: chartCm.map((c) => [
            `${fmt(c, locale, 1)}`,
            `${roundHalf(c / 0.6667 + 1.5)}`,
            `${roundHalf(c / 0.8467 - 22)}`,
            `${roundHalf(c / 0.8467 - 20.5)}`,
            `${roundHalf(c / 0.8467 - 23)}`,
          ]),
        },
      };
    },
  },
  {
    slug: "engagement-rate-calculator",
    category: "trending",
    name: "Social Media Engagement Rate Calculator",
    nameAr: "حاسبة معدل التفاعل على السوشيال ميديا",
    description:
      "Measure your true TikTok, Instagram, YouTube, or X engagement rate, weighted virality score, total interactions, and benchmark tier.",
    descriptionAr:
      "احسب معدل التفاعل الحقيقي على تيك توك وإنستغرام ويوتيوب وإكس مع التفاعل المرجح وتقييم الأداء مقارنة بالمعايير العالمية.",
    formula: "ER (%) = ((Likes + Comments + Shares + Saves) ÷ Followers) × 100",
    fields: [
      { key: "followers", label: "Followers / Subscribers", labelAr: "عدد المتابعين / المشتركين", defaultValue: 25000, min: 1 },
      { key: "likes", label: "Average Likes", labelAr: "متوسط الإعجابات (Likes)", defaultValue: 950, min: 0 },
      { key: "comments", label: "Average Comments", labelAr: "متوسط التعليقات (Comments)", defaultValue: 65, min: 0 },
      { key: "shares", label: "Average Shares / Reposts", labelAr: "متوسط المشاركات (Shares)", defaultValue: 48, min: 0 },
      { key: "saves", label: "Average Saves / Bookmarks", labelAr: "متوسط الحفظ (Saves)", defaultValue: 112, min: 0 },
      {
        key: "platform",
        label: "Platform",
        labelAr: "المنصة",
        type: "select",
        defaultValue: "instagram",
        options: [
          { value: "instagram", label: "Instagram", labelAr: "إنستغرام (Instagram)" },
          { value: "tiktok", label: "TikTok", labelAr: "تيك توك (TikTok)" },
          { value: "youtube", label: "YouTube", labelAr: "يوتيوب (YouTube)" },
          { value: "x", label: "X / Twitter", labelAr: "إكس / تويتر (X)" },
        ],
      },
    ],
    examples: [
      {
        slug: "creator-25k-ig",
        title: "25K Instagram Creator Post",
        titleAr: "منشور صانع محتوى إنستغرام (25 ألف متابع)",
        summary: "950 likes, 65 comments, 48 shares, and 112 saves produce a strong 4.70% engagement rate.",
        summaryAr: "950 إعجاب و65 تعليق و48 مشاركة و112 حفظ تعطي معدل تفاعل قوي 4.70%.",
        inputs: { followers: 25000, likes: 950, comments: 65, shares: 48, saves: 112, platform: "instagram" },
      },
    ],
    compute: (v, locale) => {
      const followers = Math.max(1, num(v.followers, 25000));
      const likes = Math.max(0, num(v.likes, 950));
      const comments = Math.max(0, num(v.comments, 65));
      const shares = Math.max(0, num(v.shares, 48));
      const saves = Math.max(0, num(v.saves, 112));
      const platform = String(v.platform || "instagram");

      const totalEng = likes + comments + shares + saves;
      const erPct = safeDiv(totalEng, followers, 0) * 100;
      const weightedEng = likes + comments * 2 + shares * 3 + saves * 3;
      const weightedPct = safeDiv(weightedEng, followers, 0) * 100;

      const benchmarks: Record<string, [number, number, number]> = {
        instagram: [1, 3, 6],
        tiktok: [3, 6, 10],
        youtube: [2, 4, 7],
        x: [0.5, 1.5, 3],
      };
      const [lowT, goodT, viralT] = benchmarks[platform] || benchmarks.instagram;

      const tier =
        erPct >= viralT
          ? locale === "ar"
            ? "فيروسي (استثنائي)"
            : "Viral"
          : erPct >= goodT
            ? locale === "ar"
              ? "مرتفع / جيد جداً"
              : "Strong"
            : erPct >= lowT
              ? locale === "ar"
                ? "متوسط"
                : "Average"
              : locale === "ar"
                ? "منخفض"
                : "Below Avg";

      const saveSharePct = safeDiv(saves, Math.max(1, totalEng), 0) * 100;

      return {
        metrics: [
          { label: "Engagement Rate", value: pct(erPct, locale, 2), highlight: true },
          { label: "Performance Tier", value: tier },
          { label: "Total Interactions", value: fmt(totalEng, locale, 0) },
          { label: "Weighted Virality Rate", value: pct(weightedPct, locale, 2) },
          { label: "Save Ratio", value: pct(saveSharePct, locale, 1) },
        ],
        breakdown: [
          { label: "Likes", value: likes, color: "#f43f5e" },
          { label: "Comments", value: comments, color: "#0ea5e9" },
          { label: "Shares", value: shares, color: "#10b981" },
          { label: "Saves", value: saves, color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Platform", "Average ER", "Good ER", "Viral ER"],
          rows: [
            ["Instagram", "1.0%–3.0%", "3.0%–6.0%", "6.0%+"],
            ["TikTok", "3.0%–6.0%", "6.0%–10.0%", "10.0%+"],
            ["YouTube", "2.0%–4.0%", "4.0%–7.0%", "7.0%+"],
            ["X / Twitter", "0.5%–1.5%", "1.5%–3.0%", "3.0%+"],
          ],
        },
      };
    },
  },
  {
    slug: "screen-time-life-cost",
    category: "trending",
    name: "Phone Screen Time & Lifetime Cost",
    nameAr: "حاسبة وقت الشاشة وسنوات العمر المفقودة",
    description:
      "See how many days per year, full years of your remaining life, and equivalent books you spend scrolling your phone.",
    descriptionAr:
      "اكتشف عدد الأيام سنوياً وسنوات العمر الكاملة التي تقضيها أمام شاشة الهاتف وما يعادلها من قراءة الكتب والوقت المسترد.",
    formula: "Lifetime Years = (Daily Hours × 365.25 × Remaining Years) ÷ 8,766",
    fields: [
      { key: "phoneHoursDay", label: "Daily Phone Time (hours)", labelAr: "استخدام الهاتف يومياً (ساعات)", defaultValue: 4.5, min: 0.25, max: 18, step: "0.25" },
      { key: "currentAge", label: "Current Age (years)", labelAr: "العمر الحالي (سنة)", defaultValue: 26, min: 10, max: 90 },
      { key: "lifeExpectancy", label: "Target Age (years)", labelAr: "العمر المستهدف (سنة)", defaultValue: 80, min: 40, max: 110 },
      { key: "sleepHours", label: "Daily Sleep (hours)", labelAr: "ساعات النوم يومياً", defaultValue: 8, min: 4, max: 12, step: "0.5" },
    ],
    examples: [
      {
        slug: "avg-4h30-age26",
        title: "4.5h/day at Age 26",
        titleAr: "4.5 ساعات يومياً بعمر 26 سنة",
        summary: "Estimates ~10.1 full years of remaining life and ~68.5 days every single year.",
        summaryAr: "تقدير نحو 10.1 سنوات من بقية العمر و68.5 يوماً كل سنة كاملة.",
        inputs: { phoneHoursDay: 4.5, currentAge: 26, lifeExpectancy: 80, sleepHours: 8 },
      },
    ],
    compute: (v, locale) => {
      const daily = Math.min(20, Math.max(0.25, num(v.phoneHoursDay, 4.5)));
      const age = Math.min(95, Math.max(5, num(v.currentAge, 26)));
      const targetAge = Math.max(age + 1, Math.min(115, num(v.lifeExpectancy, 80)));
      const sleep = Math.min(14, Math.max(3, num(v.sleepHours, 8)));

      const remainingYears = targetAge - age;
      const hoursPerYear = daily * 365.25;
      const daysPerYear = hoursPerYear / 24;
      const lifetimeHours = hoursPerYear * remainingYears;
      const lifetimeYears = lifetimeHours / (365.25 * 24);
      const wakingDay = Math.max(1, 24 - sleep);
      const wakingSharePct = Math.min(100, (daily / wakingDay) * 100);
      const booksPerYear = Math.round(hoursPerYear / 6);
      const otherWaking = Math.max(0, wakingDay - daily);

      const scenarios = [
        { label: locale === "ar" ? "الوضع الحالي" : "Current", h: daily },
        { label: "−1 h/day", h: Math.max(0.25, daily - 1) },
        { label: "−2 h/day", h: Math.max(0.25, daily - 2) },
        { label: "1.0 h/day", h: 1.0 },
        { label: "0.5 h/day", h: 0.5 },
      ];

      return {
        metrics: [
          { label: "Lifetime Screen Years", value: `${fmt(lifetimeYears, locale, 1)} ${locale === "ar" ? "سنة" : "yrs"}`, highlight: true },
          { label: "Full Days per Year", value: `${fmt(daysPerYear, locale, 1)} ${locale === "ar" ? "يوم" : "days"}` },
          { label: "Share of Waking Life", value: pct(wakingSharePct, locale, 1) },
          { label: "Total Remaining Hours", value: `${fmt(lifetimeHours, locale, 0)} h` },
          { label: "Books Equivalent / Year", value: `${fmt(booksPerYear, locale, 0)}` },
        ],
        breakdown: [
          { label: "Screen Time", value: Number(daily.toFixed(2)), color: "#f43f5e" },
          { label: "Sleep", value: Number(sleep.toFixed(2)), color: "#6366f1" },
          { label: "Other Waking Hours", value: Number(otherWaking.toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Scenario", "Daily Hours", "Days / Year", "Lifetime Years", "Books / Year"],
          rows: scenarios.map((s) => {
            const hy = s.h * 365.25;
            return [
              s.label,
              `${fmt(s.h, locale, 2)} h`,
              `${fmt(hy / 24, locale, 1)}`,
              `${fmt((hy * remainingYears) / (365.25 * 24), locale, 1)}`,
              `${fmt(Math.round(hy / 6), locale, 0)}`,
            ];
          }),
        },
      };
    },
  },
];
