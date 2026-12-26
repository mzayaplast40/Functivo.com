import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE9_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Lung Capacity (FVC / FEV1) & SpO2 Oxygen Evaluator                    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "lung-capacity-spo2",
    category: "health",
    name: "Lung Capacity (FVC / FEV1) & SpO2 Evaluator",
    nameAr: "حاسبة السعة الرئوية وتقييم تأكسج الدم (SpO2)",
    description:
      "Estimate predicted lung Vital Capacity (FVC) and FEV1 based on age, sex, and height, compare an optional spirometry reading, and interpret pulse-oximeter SpO2 (%) oxygen saturation levels.",
    descriptionAr:
      "قدّر السعة الحيوية للرئة (FVC) وحجم الزفير القسري (FEV1) حسب العمر والجنس والطول، مع مقارنة فحص التنفس وتفسير قراءة تشبع الأكسجين في الدم (SpO2) وتنبيه طبي واضح.",
    formula: "Male FVC ≈ 0.0576·H − 0.026·A − 4.34 | Female FVC ≈ 0.0443·H − 0.026·A − 2.89",
    fields: [
      {
        key: "bioSex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      { key: "ageYears", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 35, min: 18, max: 95, step: "1" },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 135, max: 220, step: "0.5" },
      { key: "spo2Pct", label: "Blood Oxygen SpO2 (%)", labelAr: "نسبة تأكسج الدم SpO2 (%)", defaultValue: 98, min: 70, max: 100, step: "1" },
      { key: "measuredFvcL", label: "Measured FVC (L · 0 = skip)", labelAr: "السعة المقاسة بالسبايرومتر (لتر · 0 للتخطي)", defaultValue: 0, min: 0, max: 9, step: "0.1" },
    ],
    examples: [
      {
        slug: "healthy-adult-98-spo2",
        title: "Healthy Adult · 98% SpO2",
        titleAr: "بالغ سليم · أكسجة 98%",
        summary: "Predicted FVC ≈ 4.83 L, FEV1 ≈ 3.86 L, and healthy 98% oxygen saturation.",
        summaryAr: "سعة حيوية متوقعة ≈ 4.83 لتر ونسبة أكسجة طبيعية 98%.",
        inputs: { bioSex: "male", ageYears: 35, heightCm: 175, spo2Pct: 98, measuredFvcL: 0 },
      },
      {
        slug: "borderline-93-spo2",
        title: "Borderline SpO2 · 93%",
        titleAr: "أكسجة حدية · 93%",
        summary: "Triggers a yellow monitoring warning recommending medical advice if persistent.",
        summaryAr: "يعطي تنبيهاً بالمتابعة الطبية عند استمرار القراءة بين 92% و94%.",
        inputs: { bioSex: "female", ageYears: 52, heightCm: 162, spo2Pct: 93, measuredFvcL: 2.6 },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.bioSex || "male") === "female";
      const age = Math.max(18, Math.min(95, num(v.ageYears, 35)));
      const hCm = Math.max(135, Math.min(220, num(v.heightCm, 175)));
      const spo2 = Math.max(70, Math.min(100, Math.round(num(v.spo2Pct, 98))));
      const measFvc = Math.max(0, num(v.measuredFvcL, 0));

      // Classical ECCS / Quanjer adult predicted equations (L)
      const predFvc = Math.max(
        1.5,
        isFemale
          ? 0.0443 * hCm - 0.026 * age - 2.89
          : 0.0576 * hCm - 0.026 * age - 4.34
      );
      const predFev1 = Math.max(
        1.1,
        isFemale
          ? 0.0395 * hCm - 0.025 * age - 2.6
          : 0.043 * hCm - 0.029 * age - 2.49
      );
      const predRatio = (predFev1 / predFvc) * 100;
      const tlcEst = predFvc * 1.28; // Approximate Total Lung Capacity (FVC + residual volume)

      let spo2Status: string;
      let spo2Tone: "safe" | "warn" | "danger";
      if (spo2 >= 95) {
        spo2Status = pick(locale, "تأكسج طبيعي وممتاز (95–100%) ✓", "Normal Healthy Saturation (95–100%) ✓");
        spo2Tone = "safe";
      } else if (spo2 >= 92) {
        spo2Status = pick(locale, "نطاق حدي (92–94%) — راجع الطبيب عند الاستمرار", "Borderline (92–94%) — Monitor & Consult MD");
        spo2Tone = "warn";
      } else {
        spo2Status = pick(locale, "⛔ نقص أكسجة (<92%) — استشارة طبية عاجلة!", "⛔ Low Oxygen (<92%) — Seek Urgent Care!");
        spo2Tone = "danger";
      }

      const fvcPctText =
        measFvc > 0
          ? `${pct((measFvc / predFvc) * 100, locale, 0)} (${measFvc >= predFvc * 0.8 ? pick(locale, "ضمن الطبيعي", "Normal") : pick(locale, "أقل من المتوقع", "Below Norm")})`
          : pick(locale, "أدخل قراءة الفحص للمقارنة", "Enter scan reading to compare");

      return {
        metrics: [
          { label: "Predicted Vital Capacity (FVC)", value: `${fmt(predFvc, locale, 2)} L`, highlight: true },
          { label: "Predicted FEV1 (1-Sec)", value: `${fmt(predFev1, locale, 2)} L` },
          { label: "SpO2 Reading Status", value: `${spo2}% · ${spo2Status}` },
          { label: "Estimated Total Capacity (TLC)", value: `~${fmt(tlcEst, locale, 2)} L` },
          { label: "Expected FEV1/FVC Ratio", value: `${fmt(predRatio, locale, 0)}%` },
          { label: "Measured vs. Predicted FVC", value: fvcPctText },
        ],
        gauge: {
          value: spo2,
          min: 80,
          max: 100,
          unit: "% SpO2",
          statusLabel: spo2Status,
          statusTone: spo2Tone,
          zones: [
            { label: pick(locale, "خطر", "<92%"), end: 92, tone: "danger" },
            { label: pick(locale, "حدي", "92–94%"), end: 95, tone: "warn" },
            { label: pick(locale, "طبيعي", "95–100%"), end: 100, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["SpO2 Range", "Clinical Interpretation", "Recommended Action"],
          rows: [
            ["95% – 100%", pick(locale, "طبيعي وسليم", "Normal saturation"), pick(locale, "لا إجراء لازم", "No action needed")],
            ["92% – 94%", pick(locale, "انخفاض خفيف / حدي", "Mild / Borderline"), pick(locale, "إعادة القياس ومراجعة الطبيب", "Recheck & consult doctor")],
            ["88% – 91%", pick(locale, "نقص أكسجة متوسط", "Moderate hypoxemia"), pick(locale, "تقييم طبي عاجل", "Prompt medical care")],
            ["< 88%", pick(locale, "نقص أكسجة حاد", "Severe hypoxemia"), pick(locale, "طوارئ فورية", "Emergency care immediately")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Cholesterol Ratios & Heart Risk Screener                              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "cardiovascular-risk-cholesterol",
    category: "health",
    name: "Cholesterol Ratios & Heart Risk Screener",
    nameAr: "حاسبة نسب الكوليسترول وتقييم خطر القلب",
    description:
      "Analyze Castelli I (Total/HDL), Castelli II (LDL/HDL), TG/HDL, Non-HDL, Remnant Cholesterol, and Atherogenic Index of Plasma (AIP) in mg/dL or mmol/L against AHA/ESC preventive targets.",
    descriptionAr:
      "حلّل نسب الكوليسترول الكلي إلى النافع (Castelli I)، والضار إلى النافع (Castelli II)، والدهون الثلاثية، والكوليسترول غير النافع (Non-HDL)، والكوليسترول المتبقي (Remnant)، ومؤشر AIP بوحدة mg/dL أو mmol/L وفق معايير AHA/ESC.",
    formula: "TC/HDL = Total ÷ HDL | Non-HDL = Total − HDL | Remnant = Total − HDL − LDL | AIP = log₁₀(TG mmol ÷ HDL mmol)",
    fields: [
      {
        key: "lipidUnit",
        label: "Lab Unit",
        labelAr: "وحدة التحليل المخبري",
        type: "select",
        defaultValue: "mgdl",
        options: [
          { value: "mgdl", label: "mg/dL (US / MENA Standard)", labelAr: "mg/dL (المعيار الشائع)" },
          { value: "mmol", label: "mmol/L (EU / UK / Canada)", labelAr: "mmol/L (الأوروبي / الكندي)" },
        ],
      },
      { key: "totalChol", label: "Total Cholesterol", labelAr: "الكوليسترول الكلي (Total)", defaultValue: 185, min: 1, max: 600, step: "0.1" },
      { key: "hdlChol", label: "HDL (Good Cholesterol)", labelAr: "الكوليسترول النافع (HDL)", defaultValue: 55, min: 0.5, max: 150, step: "0.1" },
      { key: "ldlChol", label: "LDL (Bad Cholesterol)", labelAr: "الكوليسترول الضار (LDL)", defaultValue: 105, min: 0.5, max: 400, step: "0.1" },
      { key: "triglycerides", label: "Triglycerides (TG)", labelAr: "الدهون الثلاثية (TG)", defaultValue: 110, min: 0.5, max: 1500, step: "0.1" },
    ],
    examples: [
      {
        slug: "optimal-lipid-panel",
        title: "Optimal Panel (185 / HDL 55 / LDL 105)",
        titleAr: "تحليل دهون متوازن (185 / HDL 55)",
        summary: "TC/HDL ratio 3.4, TG/HDL 2.0, Non-HDL 130 mg/dL, Remnant 25 mg/dL — healthy low-risk lipid ratios.",
        summaryAr: "نسبة TC/HDL = 3.4 وNon-HDL = 130 والمتبقي 25 ضمن النطاق الوقائي الجيد.",
        inputs: { lipidUnit: "mgdl", totalChol: 185, hdlChol: 55, ldlChol: 105, triglycerides: 110 },
      },
    ],
    compute: (v, locale) => {
      const isMmol = String(v.lipidUnit || "mgdl") === "mmol";
      const tcRaw = Math.max(1, num(v.totalChol, 185));
      const hdlRaw = Math.max(0.5, num(v.hdlChol, 55));
      const ldlRaw = Math.max(0.5, num(v.ldlChol, 105));
      const tgRaw = Math.max(0.5, num(v.triglycerides, 110));

      // Convert mmol/L -> mg/dL internally for uniform AHA target evaluation
      const tc = isMmol ? tcRaw * 38.67 : tcRaw;
      const hdl = isMmol ? hdlRaw * 38.67 : hdlRaw;
      const ldl = isMmol ? ldlRaw * 38.67 : ldlRaw;
      const tg = isMmol ? tgRaw * 88.57 : tgRaw;

      const hdlMmol = hdl / 38.67;
      const tgMmol = tg / 88.57;

      const nonHdl = Math.max(0, tc - hdl);
      const remnant = Math.max(0, tc - hdl - ldl);
      const tcHdl = tc / Math.max(1, hdl);
      const ldlHdl = ldl / Math.max(1, hdl);
      const tgHdl = tg / Math.max(1, hdl);
      const aip = Math.log10(Math.max(0.01, tgMmol / Math.max(0.05, hdlMmol)));
      const friedewaldLdl = tg < 400 ? Math.max(0, tc - hdl - tg / 5) : null;

      let riskLabel: string;
      let riskTone: "safe" | "warn" | "danger";
      if (tcHdl < 3.5 && nonHdl < 130 && ldl < 100 && aip < 0.11) {
        riskLabel = pick(locale, "مخاطر دهون منخفضة / مثالية ✓", "Optimal Low Lipid Risk ✓");
        riskTone = "safe";
      } else if (tcHdl <= 5.0 && nonHdl <= 160 && aip <= 0.21) {
        riskLabel = pick(locale, "مخاطر متوسطة — راقب النظام الغذائي", "Moderate — Lifestyle Review");
        riskTone = "warn";
      } else {
        riskLabel = pick(locale, "مخاطر مرتفعة — استشر الطبيب", "Elevated — Consult Physician");
        riskTone = "danger";
      }

      const fmtChol = (mgVal: number) =>
        isMmol ? `${fmt(mgVal / 38.67, locale, 2)} mmol/L` : `${fmt(mgVal, locale, 0)} mg/dL`;
      const nonHdlDisplay = fmtChol(nonHdl);
      const remnantDisplay = fmtChol(remnant);
      const aipLabel =
        aip < 0.11
          ? pick(locale, "منخفض", "Low")
          : aip <= 0.21
            ? pick(locale, "متوسط", "Intermediate")
            : pick(locale, "مرتفع", "High");

      return {
        metrics: [
          { label: "Total / HDL Ratio", value: `${fmt(tcHdl, locale, 2)} (${tcHdl < 3.5 ? pick(locale, "مثالي", "Optimal") : tcHdl <= 5 ? pick(locale, "متوسط", "Borderline") : pick(locale, "مرتفع", "High")})`, highlight: true },
          { label: "Non-HDL Cholesterol", value: nonHdlDisplay },
          { label: "LDL / HDL Ratio", value: `${fmt(ldlHdl, locale, 2)}` },
          { label: "TG / HDL Ratio (Metabolic)", value: `${fmt(tgHdl, locale, 2)}` },
          { label: "Remnant Cholesterol", value: remnantDisplay },
          { label: "Atherogenic Index (AIP)", value: `${fmt(aip, locale, 2)} (${aipLabel})` },
          { label: "Lipid Risk Screening", value: riskLabel },
        ],
        gauge: {
          value: Number(Math.min(8, tcHdl).toFixed(2)),
          min: 1.5,
          max: 8,
          unit: "TC/HDL",
          statusLabel: riskLabel,
          statusTone: riskTone,
          zones: [
            { label: pick(locale, "مثالي", "<3.5"), end: 3.5, tone: "safe" },
            { label: pick(locale, "حدي", "3.5–5"), end: 5, tone: "warn" },
            { label: pick(locale, "مرتفع", ">5"), end: 8, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "HDL (Good)", value: Math.round(hdl), color: "#10b981" },
          { label: "LDL (Bad)", value: Math.round(ldl), color: "#f43f5e" },
          { label: "Remnant (TG-Rich)", value: Math.round(remnant), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Lipid Metric", "Your Result", "Optimal Target"],
          rows: [
            ["Total / HDL (Castelli I)", fmt(tcHdl, locale, 2), "< 3.5 (max < 5.0)"],
            ["LDL / HDL (Castelli II)", fmt(ldlHdl, locale, 2), "< 2.5"],
            ["TG / HDL (mg/dL)", fmt(tgHdl, locale, 2), "< 2.0"],
            ["Non-HDL Cholesterol", nonHdlDisplay, isMmol ? "< 3.4 mmol/L" : "< 130 mg/dL"],
            ["Remnant Cholesterol", remnantDisplay, isMmol ? "< 0.8 mmol/L" : "< 30 mg/dL"],
            ["Atherogenic Index (AIP)", `${fmt(aip, locale, 2)} (${aipLabel})`, "< 0.11"],
            ["Friedewald LDL Check", friedewaldLdl !== null ? fmtChol(friedewaldLdl) : pick(locale, "غير صالح (TG ≥ 400)", "N/A (TG ≥ 400)"), isMmol ? "< 2.6 mmol/L" : "< 100 mg/dL"],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Heart Rate Recovery (HRR) & Vagal Fitness Calculator                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "heart-rate-recovery-score",
    category: "health",
    name: "Heart Rate Recovery (HRR) & Fitness Score",
    nameAr: "حاسبة سرعة استشفاء نبض القلب (HRR)",
    description:
      "Measure 1-minute and 2-minute post-exercise Heart Rate Recovery (HRR) to evaluate autonomic vagal tone, cardiovascular fitness, and recovery curve compared against clinical benchmarks.",
    descriptionAr:
      "احسب سرعة هبوط نبض القلب بعد التمرين بدقيقة ودقيقتين (HRR-1 & HRR-2) لتقييم كفاءة الجهاز العصبي اللاإرادي وصحة القلب ومنحنى الاستشفاء.",
    formula: "HRR-1 = Peak HR − HR(1 min) | HRR-2 = Peak HR − HR(2 min)",
    fields: [
      { key: "peakHr", label: "Peak Exercise HR (bpm)", labelAr: "أقصى نبض بنهاية التمرين (bpm)", defaultValue: 168, min: 90, max: 230, step: "1" },
      { key: "hr1Min", label: "HR After 1 Minute Rest (bpm)", labelAr: "النبض بعد دقيقة راحة (bpm)", defaultValue: 138, min: 45, max: 215, step: "1" },
      { key: "hr2Min", label: "HR After 2 Minutes Rest (bpm)", labelAr: "النبض بعد دقيقتين راحة (bpm)", defaultValue: 118, min: 40, max: 205, step: "1" },
      { key: "restingHr", label: "Resting Heart Rate (bpm)", labelAr: "نبض الراحة المعتاد (bpm)", defaultValue: 62, min: 35, max: 120, step: "1" },
    ],
    examples: [
      {
        slug: "fit-runner-hrr-30",
        title: "Fit Runner · HRR-1 = 30 bpm",
        titleAr: "عداء لائق · هبوط 30 نبضة/دقيقة",
        summary: "Drops from 168 to 138 bpm in 1 minute (Good vagal recovery) and 118 bpm by minute 2.",
        summaryAr: "هبوط النبض من 168 إلى 138 خلال دقيقة واحدة يعكس كفاءة قلبية واستشفاءً جيداً.",
        inputs: { peakHr: 168, hr1Min: 138, hr2Min: 118, restingHr: 62 },
      },
    ],
    compute: (v, locale) => {
      const peak = Math.max(90, Math.min(230, Math.round(num(v.peakHr, 168))));
      const hr1 = Math.max(40, Math.min(peak, Math.round(num(v.hr1Min, 138))));
      const hr2 = Math.max(40, Math.min(hr1, Math.round(num(v.hr2Min, 118))));
      const rest = Math.max(35, Math.min(120, Math.round(num(v.restingHr, 62))));

      const hrr1 = Math.max(0, peak - hr1);
      const hrr2 = Math.max(0, peak - hr2);
      const recoveryRatioPct = ((peak - hr1) / Math.max(1, peak - rest)) * 100;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "info" | "danger";
      if (hrr1 < 12) {
        statusLabel = pick(locale, "بطيء (<12 نبضة) — استشر الطبيب", "Abnormal (<12 bpm) — Consult MD");
        statusTone = "danger";
      } else if (hrr1 < 20) {
        statusLabel = pick(locale, "مقبول / يحتاج تحسيناً (12–19)", "Fair Recovery (12–19 bpm)");
        statusTone = "warn";
      } else if (hrr1 < 40) {
        statusLabel = pick(locale, "استشفاء قلبي جيد (20–39) ✓", "Good Cardiac Recovery (20–39) ✓");
        statusTone = "safe";
      } else {
        statusLabel = pick(locale, "ممتاز / رياضي (≥40 نبضة) ★", "Athletic / Superior (≥40 bpm) ★");
        statusTone = "safe";
      }

      return {
        metrics: [
          { label: "1-Min Recovery (HRR-1)", value: `${hrr1} bpm`, highlight: true },
          { label: "2-Min Recovery (HRR-2)", value: `${hrr2} bpm` },
          { label: "Recovery Efficiency", value: statusLabel },
          { label: "Drop vs. HR Reserve", value: pct(recoveryRatioPct, locale, 1) },
          { label: "Cardiac Reserve Ratio", value: `${fmt(peak / rest, locale, 2)}×` },
        ],
        gauge: {
          value: hrr1,
          min: 0,
          max: 55,
          unit: "bpm",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "خطر", "<12"), end: 12, tone: "danger" },
            { label: pick(locale, "مقبول", "12–19"), end: 20, tone: "warn" },
            { label: pick(locale, "جيد", "20–39"), end: 40, tone: "safe" },
            { label: pick(locale, "رياضي", "40+"), end: 55, tone: "info" },
          ],
        },
        timeline: {
          title: pick(locale, "منحنى عودة نبض القلب بعد التمرين (bpm)", "Post-Exercise Heart Rate Recovery Curve (bpm)"),
          unit: "bpm",
          thresholdValue: rest,
          thresholdLabel: pick(locale, `نبض الراحة: ${rest} bpm`, `Resting HR: ${rest} bpm`),
          points: [
            { label: "Peak", value: peak, tone: "danger" },
            { label: "1m", value: hr1, tone: statusTone },
            { label: "2m", value: hr2, tone: hrr2 >= 30 ? "safe" : "warn" },
            { label: "5m (Est)", value: Math.round(rest + (hr2 - rest) * 0.45), tone: "info" },
            { label: "Rest", value: rest, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["HRR-1 Drop (bpm)", "Recovery Tier", "Clinical Note"],
          rows: [
            ["< 12 bpm", pick(locale, "منخفض / يحتاج تقييم", "Low / Abnormal"), pick(locale, "مؤشر إرشادي لمراجعة طبيب القلب", "Discuss w/ physician")],
            ["12 – 19 bpm", pick(locale, "مقبول", "Fair"), pick(locale, "يُحسَّن بتمارين الكارديو المنتظمة", "Builds w/ aerobic base")],
            ["20 – 39 bpm", pick(locale, "جيد جداً", "Good / Healthy"), pick(locale, "استجابة عصبية وقلبية سليمة", "Healthy vagal tone")],
            ["≥ 40 bpm", pick(locale, "ممتاز / رياضي", "Athletic"), pick(locale, "كفاءة عالية للقلب والأوعية", "Strong endurance fitness")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Respiratory Rate, Minute Ventilation & Breathing Pacer                */
  /* ------------------------------------------------------------------------ */
  {
    slug: "respiratory-rate-breathing-pace",
    category: "health",
    name: "Respiratory Rate & Breathing Pace Calculator",
    nameAr: "حاسبة معدل التنفس وحجم التهوية الرئوية",
    description:
      "Evaluate resting breathing rate (breaths/min) by age, estimate Tidal Volume (mL) and Minute Ventilation (L/min), and compare clinical vs. calming Box (4-4-4-4) and Coherent (5.5 bpm) breathing paces.",
    descriptionAr:
      "قيّم معدل التنفس وقت الراحة (نفس/دقيقة) حسب العمر، وقدّر حجم النفس الواحد (Tidal Volume) والتهوية الدقيقة للرئتين (L/min)، وقارن أنماط التنفس العميق لتقليل التوتر.",
    formula: "Minute Ventilation (VE) = Tidal Volume (7 mL/kg) × Respiratory Rate",
    fields: [
      { key: "breathsPerMin", label: "Resting Breaths / Min", labelAr: "معدل التنفس وقت الراحة (نفس/دقيقة)", defaultValue: 15, min: 4, max: 60, step: "1" },
      { key: "ageYears", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 32, min: 1, max: 100, step: "1" },
      { key: "bodyWeightKg", label: "Body Weight (kg)", labelAr: "وزن الجسم (كجم)", defaultValue: 70, min: 10, max: 180, step: "0.5" },
      {
        key: "breathGoal",
        label: "Breathing Exercise Pattern",
        labelAr: "نمط تمرين التنفس",
        type: "select",
        defaultValue: "coherent",
        options: [
          { value: "coherent", label: "Coherent (5.5s in / 5.5s out · 5.5 bpm)", labelAr: "تنفس متزن (5.5 ثوانٍ شهيق / زفير)" },
          { value: "box", label: "Box Breathing (4-4-4-4 · 3.75 bpm)", labelAr: "تنفس المربع (4-4-4-4)" },
          { value: "478", label: "4-7-8 Relaxation (3.16 bpm)", labelAr: "تمرين الاسترخاء (4-7-8)" },
        ],
      },
    ],
    examples: [
      {
        slug: "adult-normal-15rpm",
        title: "Normal Adult · 15 breaths/min",
        titleAr: "بالغ طبيعي · 15 نفساً/دقيقة",
        summary: "Healthy adult resting range (12–20 rpm) with ~490 mL tidal volume and 7.35 L/min ventilation.",
        summaryAr: "ضمن النطاق الطبيعي (12–20) بتهوية رئوية ≈ 7.35 لتر/دقيقة.",
        inputs: { breathsPerMin: 15, ageYears: 32, bodyWeightKg: 70, breathGoal: "coherent" },
      },
    ],
    compute: (v, locale) => {
      const rr = Math.max(4, Math.min(60, Math.round(num(v.breathsPerMin, 15))));
      const age = Math.max(1, Math.min(100, Math.round(num(v.ageYears, 32))));
      const wt = Math.max(10, Math.min(180, num(v.bodyWeightKg, 70)));
      const goal = String(v.breathGoal || "coherent");

      // Normal resting RR by age group
      const [lo, hi] =
        age < 3
          ? [24, 40]
          : age < 6
            ? [22, 34]
            : age < 13
              ? [18, 30]
              : [12, 20];

      const tidalMl = Math.round(wt * 7);
      const minVentL = (tidalMl * rr) / 1000;
      const breathsPerDay = rr * 1440;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger" | "info";
      if (rr < lo) {
        statusLabel = pick(locale, `بطء تنفس (${rr} < ${lo}) — استشر الطبيب إن صاحبه دوخة`, `Bradypnea (<${lo}/min) — Check symptoms`);
        statusTone = rr < lo - 4 ? "danger" : "info";
      } else if (rr <= hi) {
        statusLabel = pick(locale, `معدل تنفس طبيعي (${lo}–${hi}) ✓`, `Normal Resting Range (${lo}–${hi}) ✓`);
        statusTone = "safe";
      } else {
        statusLabel = pick(locale, `تسارع تنفس (${rr} > ${hi}) — راقب الأعراض`, `Tachypnea (>${hi}/min) — Monitor`);
        statusTone = rr > hi + 6 ? "danger" : "warn";
      }

      const patternDesc =
        goal === "box"
          ? pick(locale, "4 ثوانٍ شهيق • 4 حبس • 4 زفير • 4 حبس (3.75/د)", "4s In • 4s Hold • 4s Out • 4s Hold (3.75 rpm)")
          : goal === "478"
            ? pick(locale, "4 ثوانٍ شهيق • 7 حبس • 8 زفير (3.2/د)", "4s In • 7s Hold • 8s Out (3.2 rpm)")
            : pick(locale, "5.5 ثوانٍ شهيق • 5.5 ثوانٍ زفير (5.5/د)", "5.5s In • 5.5s Out (5.5 rpm)");

      const pacePts =
        goal === "box"
          ? [0, 100, 100, 0, 0, 100, 100, 0]
          : goal === "478"
            ? [0, 100, 100, 50, 0, 100, 100, 0]
            : [0, 50, 100, 50, 0, 50, 100, 0];

      return {
        metrics: [
          { label: "Respiratory Rate Status", value: `${rr} / min · ${statusLabel}`, highlight: true },
          { label: "Estimated Tidal Volume", value: `~${fmt(tidalMl, locale, 0)} mL / breath` },
          { label: "Minute Ventilation (VE)", value: `${fmt(minVentL, locale, 2)} L / min` },
          { label: "Daily Breaths (24 h)", value: `~${fmt(breathsPerDay, locale, 0)}` },
          { label: "Selected Pacing Pattern", value: patternDesc },
        ],
        gauge: {
          value: rr,
          min: 6,
          max: Math.max(36, hi + 12),
          unit: "rpm",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "بطيء", "Low"), end: lo, tone: "info" },
            { label: pick(locale, "طبيعي", "Normal"), end: hi, tone: "safe" },
            { label: pick(locale, "سريع", "Fast"), end: Math.max(36, hi + 12), tone: "warn" },
          ],
        },
        timeline: {
          title: pick(locale, "موجة إيقاع التنفس الاسترخائي (% امتلاء الرئة)", "Guided Breathing Cycle Wave (% Lung Fill)"),
          unit: "%",
          points: pacePts.map((val, idx) => ({
            label: `P${idx + 1}`,
            value: val,
            tone: val === 100 ? "info" : "safe",
          })),
        },
        schedule: {
          headers: ["Age Group", "Normal Breaths / Min", "Notes"],
          rows: [
            [pick(locale, "أطفال (1–2 سنة)", "Toddlers (1–2 yrs)"), "24 – 40 / min", pick(locale, "أسرع طبيعياً من البالغين", "Naturally higher rate")],
            [pick(locale, "أطفال (3–5 سنوات)", "Preschool (3–5 yrs)"), "22 – 34 / min", pick(locale, "يتباطأ تدريجياً مع النمو", "Slows steadily with growth")],
            [pick(locale, "أطفال (6–12 سنة)", "School Age (6–12 yrs)"), "18 – 30 / min", pick(locale, "يقاس في وضع الراحة", "Measure calmly at rest")],
            [pick(locale, "بالغون (13+ سنة)", "Teens & Adults (13+)"), "12 – 20 / min", pick(locale, "الأكثر هدوءاً 12–16/د", "Relaxed optimum ~12–16")],
          ],
        },
      };
    },
  },
];
