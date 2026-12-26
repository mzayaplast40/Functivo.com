import type { CategoryId } from "@/lib/calculators";
import type { LocaleCode } from "@/i18n/translations";

export interface MethodologyReference {
  source: string;
  standard: string;
  url?: string;
}

export interface CalcMethodology {
  basisEn: string;
  basisAr: string;
  references: MethodologyReference[];
  verificationNoteEn: string;
  verificationNoteAr: string;
}

const SLUG_SPECIFIC: Record<string, CalcMethodology> = {
  "life-path-number": {
    basisEn:
      "Applies standard Pythagorean three-component digit reduction: month, day, and year are reduced separately before summing and reducing to 1–9 while preserving Master Numbers 11, 22, and 33 at both intermediate and final stages.",
    basisAr:
      "تطبق قاعدة الفيثاغوريين المعتمدة باختزال الشهر واليوم والسنة بشكل مستقل ثم جمعها واختزال الناتج إلى 1–9 مع الحفاظ على الأرقام الماستر 11 و22 و33 في الخطوات الوسيطة والنهائية.",
    references: [
      { source: "Pythagorean Numerology Tradition", standard: "Three-Component Birth Date Reduction & Master Number Rules" },
    ],
    verificationNoteEn: "Numerology is a traditional symbolic reflection tool and should be used for insight and entertainment rather than scientific prediction.",
    verificationNoteAr: "يُعد علم الأرقام أداة رمزية وتقليدية للتأمل والترفيه وليس أداة علمية للتنبؤ.",
  },
  "deck-board-joist": {
    basisEn:
      "Computes decking surface area, exact board rows across width divided by (board width + gap), total linear meters including waste factor, structural joist runs spaced along length, and fastener estimates at two screws per board-joist intersection.",
    basisAr:
      "تحسب مساحة السطح وعدد صفوف الألواح بقسمة العرض على (عرض اللوح + الفاصل)، وإجمالي الأمتار الطولية شاملًا الهالك، وعدد الجسور الداعمة وتقدير البراغي بمعدل برغيين عند كل تقاطع.",
    references: [
      { source: "North American Deck and Railing Association (NADRA)", standard: "Residential Deck Framing & Fastener Estimation Practice" },
    ],
    verificationNoteEn: "Always verify joist spans, ledger flashing, and footing depths against local building codes and lumber species tables.",
    verificationNoteAr: "تحقق دائمًا من أبعاد الجسور والأساسات وفق كود البناء المحلي ونوع الخشب أو المادة المركبة.",
  },
  "wavelength-frequency-photon": {
    basisEn:
      "Uses exact SI 2019 CODATA defining constants: speed of light c = 299,792,458 m/s, Planck constant h = 6.62607015×10⁻³⁴ J·s, and elementary charge e = 1.602176634×10⁻¹⁹ J/eV to interconvert wavelength λ, frequency f, wavenumber ν̃, and photon energy E.",
    basisAr:
      "تستخدم الثوابت القياسية الدقيقة وفق نظام SI لعام 2019: سرعة الضوء c = 299,792,458 م/ث وثابت بلانك h وواحد الإلكترون-فولت للتحويل الدقيق بين الطول الموجي والتردد والعدد الموجي وطاقة الفوتون.",
    references: [
      { source: "NIST / BIPM CODATA 2018 (SI 2019)", standard: "Exact Defining Constants c, h, and e" },
    ],
    verificationNoteEn: "Calculations assume electromagnetic propagation in vacuum; inside glass, water, or fiber, wavelength shortens by refractive index n while frequency stays constant.",
    verificationNoteAr: "تفترض الحسابات الانتشار في الفراغ؛ وداخل الزجاج أو الماء يقل الطول الموجي بمقدار معامل الانكسار مع ثبات التردد.",
  },
  "isbn-check-digit": {
    basisEn:
      "Implements ISO 2108 weighted modulo arithmetic: ISBN-10 uses descending weights 10..2 modulo 11 (allowing check character X for 10), and ISBN-13 uses alternating 1/3 EAN-13 weights modulo 10 with seamless 978-prefix conversion.",
    basisAr:
      "تطبق خوارزمية معيار ISO 2108: يستخدم ISBN-10 أوزانًا تنازلية من 10 إلى 2 مع باقي القسمة على 11 (ورمز X للقيمة 10)، بينما يستخدم ISBN-13 أوزانًا متناوبة 1 و3 مع باقي القسمة على 10 والتحويل بين الصيغتين.",
    references: [
      { source: "International ISBN Agency", standard: "ISO 2108 International Standard Book Number (ISBN) Specification" },
    ],
    verificationNoteEn: "979-prefixed ISBN-13 identifiers cannot be losslessly converted to legacy ISBN-10; validity confirms check-digit integrity rather than live publisher registration.",
    verificationNoteAr: "لا يمكن تحويل أرقام ISBN-13 البادئة بـ 979 إلى ISBN-10؛ ويثبت الفحص سلامة رقم التحقق الحسابي فقط.",
  },
  "credit-card-payoff": {
    basisEn:
      "Simulates month-by-month revolving credit amortization at r = APR ÷ 12, comparing a fixed monthly payment schedule against doubled/accelerated plans and standard percentage-based minimum payments (max $25 or min% of balance).",
    basisAr:
      "تحاكي سداد بطاقة الائتمان شهرًا بشهر عند معدل r = APR ÷ 12 مع مقارنة خطتك الثابتة بخطة السداد المعجّل وقاعدة الحد الأدنى النسبية لقياس الفوائد والشهور الموفّرة بدقة.",
    references: [
      { source: "Consumer Financial Protection Bureau (CFPB)", standard: "Revolving Credit Amortization & Minimum Payment Disclosures" },
    ],
    verificationNoteEn: "Assumes a fixed APR and no additional purchases; variable card rates and promotional 0% periods will alter actual payoff timelines.",
    verificationNoteAr: "تفترض ثبات نسبة الفائدة وعدم إضافة مشتريات جديدة على البطاقة خلال فترة السداد.",
  },
  "apr-apy-converter": {
    basisEn:
      "Applies exact effective annual yield conversions: APY = (1 + APR ÷ n)ⁿ − 1 and inverse APR = n·((1 + APY)¹/ⁿ − 1), plus continuous compounding APY = eʳ − 1 and APR = ln(1 + APY).",
    basisAr:
      "تطبق معادلات التحويل الدقيقة بين الفائدة الاسمية (APR) والعائد السنوي الفعلي المركب (APY) عبر التركيب اليومي والشهري والربع سنوي والسنوي والمستمر.",
    references: [
      { source: "Regulation DD (Truth in Savings Act)", standard: "Effective Annual Percentage Yield (APY) Definition" },
    ],
    verificationNoteEn: "Excludes origination fees and account maintenance charges; loan APR disclosures may bundle fees separately from nominal compounding.",
    verificationNoteAr: "لا تشمل الحسابات الرسوم الإدارية أو عمولات المنح؛ قارن شروط البنك الكاملة دائمًا.",
  },
  "rule-of-72": {
    basisEn:
      "Compares the classic Rule of 72 mental heuristic (72 ÷ r%) and continuous Rule of 69.3 against exact logarithmic compound doubling time t = ln(2) ÷ ln(1 + r) and required CAGR r = 2¹/ᵗ − 1.",
    basisAr:
      "تقارن قاعدة 72 التقريبية وقاعدة 69.3 المستمرة بالمعادلة اللوغاريتمية الدقيقة t = ln(2) ÷ ln(1 + r) وحساب معدل النمو المركب المطلوب للمضاعفة.",
    references: [
      { source: "Classical Compound Interest Theory", standard: "Logarithmic Doubling Time & Rule of 72 Heuristic" },
    ],
    verificationNoteEn: "Rule of 72 accuracy peaks between 6% and 10% annual returns; higher rates introduce minor drift from the exact logarithmic curve.",
    verificationNoteAr: "تكون قاعدة 72 أكثر دقة بين عوائد 6% و10% سنويًا؛ ويزداد الفرق طفيفًا عند المعدلات المرتفعة جدًا.",
  },
  "cd-fixed-deposit": {
    basisEn:
      "Computes term-deposit maturity value A = P(1 + r ÷ n)ⁿ·ᵗ, deducts optional flat tax on earned interest, reports effective APY, and estimates early-withdrawal penalty via simple interest across the selected penalty months.",
    basisAr:
      "تحسب قيمة استحقاق الشهادة A = P(1 + r ÷ n)ⁿ·ᵗ مع خصم ضريبة الفوائد الاختيارية وإظهار العائد الفعلي (APY) وغرامة الكسر المبكر المقدّرة بأشهر الفائدة البسيطة.",
    references: [
      { source: "Fixed-Income Banking Standards", standard: "Compound Certificate of Deposit & Penalty Conventions" },
    ],
    verificationNoteEn: "Banks differ in day-count conventions (360 vs 365) and early-withdrawal penalty rules; confirm exact schedule in your deposit agreement.",
    verificationNoteAr: "تختلف طريقة احتساب الأيام وغرامة الكسر المبكر من بنك لآخر؛ راجع شروط العقد البنكي.",
  },
  "apgar-score-newborn": {
    basisEn:
      "Sums the five standardized Virginia Apgar (1952) neonatal clinical criteria scored 0–2 points each (Appearance, Pulse, Grimace, Activity, Respiration), classifying 7–10 as reassuring, 4–6 as moderately abnormal, and 0–3 as low requiring immediate resuscitation.",
    basisAr:
      "تجمع معايير مقياس أبغار الخمسة القياسية لحديثي الولادة (اللون، النبض، الاستجابة، النشاط، التنفس) من 0 إلى 2 لكل معيار لتصنيف الحالة: 7–10 مطمئن، 4–6 متوسط، و0–3 منخفض يحتاج تدخلًا فوريًا.",
    references: [
      { source: "AAP / ACOG", standard: "Standardized Newborn APGAR Scoring Guidelines (1 & 5 min)" },
    ],
    verificationNoteEn: "Educational tool only; APGAR assesses immediate physiological transition after birth and does not predict long-term developmental outcomes.",
    verificationNoteAr: "أداة تعليمية إرشادية فقط؛ يُستخدم أبغار للتقييم الفوري بعد الولادة ولا يتنبأ بالصحة على المدى الطويل.",
  },
  "gear-ratio-speed": {
    basisEn:
      "Multiplies transmission gear ratio by final drive ratio to derive wheel RPM, rolling tire circumference (π × D), ground speed in km/h and mph, and ideal gross torque multiplication at the wheels.",
    basisAr:
      "تضرب نسبة ترس ناقل الحركة في نسبة الكرونة النهائية لحساب دورات العجلة ومحيط الإطار والسرعة الفعلية (كم/س وميل/س) ومضاعفة العزم النظري على العجلات.",
    references: [
      { source: "SAE Drivetrain Mechanics", standard: "Gear Reduction Ratio, Wheel RPM & Torque Equations" },
    ],
    verificationNoteEn: "Real wheel torque is reduced by 12%–18% drivetrain losses, and loaded tire rolling radius is slightly smaller than static unloaded diameter.",
    verificationNoteAr: "ينخفض العزم الفعلي على العجلات بنحو 12%–18% بسبب فواقد الاحتكاك في نظام نقل الحركة.",
  },
  "turkey-roast-thaw-time": {
    basisEn:
      "Follows USDA Food Safety and Inspection Service (FSIS) benchmarks: 24 hours per 4.5 lb refrigerator thaw, 30 min/lb cold-water bath thaw, and ~15 min/lb (unstuffed) or ~18 min/lb (stuffed) roasting at 165 °C / 325 °F to reach 74 °C (165 °F).",
    basisAr:
      "تتبع معايير سلامة الغذاء الأمريكية (USDA): 24 ساعة لكل 4.5 رطل للإذابة بالثلاجة، و30 دقيقة/رطل بالماء البارد، ونحو 15 دقيقة/رطل (غير محشو) أو 18 دقيقة/رطل (محشو) عند 165°م.",
    references: [
      { source: "USDA FSIS", standard: "Safe Poultry Thawing, Roasting & Minimum Internal Temp (165 °F)" },
    ],
    verificationNoteEn: "Oven calibration and pan depth affect actual cook time; confirm 74 °C (165 °F) with a probe thermometer before carving.",
    verificationNoteAr: "تحقق دائمًا بمقياس حرارة الطعام من وصول أعمق جزء في اللحم والحشو إلى 74°م (165°ف) قبل التقديم.",
  },
  "density-mass-volume": {
    basisEn:
      "Solves the fundamental physical identity ρ = m ÷ V (SI units kg/m³ and m³) across density, mass, or volume, reporting equivalent g/cm³, lb/ft³, specific gravity relative to pure water (1,000 kg/m³), and Archimedes buoyancy classification.",
    basisAr:
      "تحل العلاقة الفيزيائية الأساسية ρ = m ÷ V لحساب الكثافة أو الكتلة أو الحجم مع التحويل إلى جم/سم³ وlb/ft³ والوزن النوعي وحالة الطفو أو الغوص في الماء.",
    references: [
      { source: "SI / NIST Physical Constants", standard: "Mass Density, Specific Gravity & Buoyancy Reference" },
    ],
    verificationNoteEn: "Reference material densities assume standard room conditions (20 °C, 1 atm); liquids and gases vary noticeably with temperature and pressure.",
    verificationNoteAr: "قيم كثافة المواد المرجعية محسوبة عند ظروف الغرفة القياسية (20°م وضغط 1 جو).",
  },
  "book-spine-width": {
    basisEn:
      "Multiplies total page count by print-on-demand paper caliper (inches per page) based on standard 80–120 gsm stocks, adding board/hinge and wrap allowances for hardcover casewraps plus double-sided trim and bleed margins.",
    basisAr:
      "تضرب عدد الصفحات في سماكة الورقة القياسية للطباعة عند الطلب (80–120 جم) مع إضافة سماكة الكرتون وهامش الالتفاف للأغلفة المقوّاة وهوامش القص لتوليد مقاس الغلاف الكامل.",
    references: [
      { source: "Amazon KDP / IngramSpark", standard: "Print-on-Demand Spine Caliper & Cover Template Specs" },
    ],
    verificationNoteEn: "Exact paper bulk varies slightly by mill and printing region; download the final PDF/X template from your chosen printer before production.",
    verificationNoteAr: "قد تختلف سماكة الورق الفعلية قليلًا حسب المطبعة والبلد؛ راجع القالب النهائي للمطبعة قبل إرسال الملف.",
  },
  "permutations-combinations": {
    basisEn:
      "Computes exact ordered arrangements (nPr = n!/(n−r)! or nʳ) and unordered selections (nCr = n!/(r!(n−r)!) or (n+r−1)!/(r!(n−1)!)) using arbitrary-precision BigInt factorials to prevent floating-point overflow.",
    basisAr:
      "تحسب التباديل المرتبة (nPr أو nʳ) والتوافيق غير المرتبة (nCr) باستخدام مضروب الأعداد الكبيرة (BigInt) لتجنب أخطاء التقريب في الأرقام الضخمة.",
    references: [
      { source: "Discrete Mathematics", standard: "Exact Combinatorics & Multinomial Counting Identities" },
    ],
    verificationNoteEn: "For very large outputs exceeding 12 digits, values are displayed in normalized scientific notation while keeping exact precision internally.",
    verificationNoteAr: "عندما تتجاوز النتيجة 12 خانة تُعرض بالصيغة العلمية القياسية مع دقة داخلية كاملة.",
  },
  "aquarium-volume-heater": {
    basisEn:
      "Calculates geometric tank capacity (rectangular, cylindrical, or bow-front curved factor 1.12×), deducts substrate/hardscape displacement via fill %, estimates total loaded weight (+18% glass/decor), and applies the ~1 W/L per +5 °C heater sizing rule.",
    basisAr:
      "تحسب الحجم الهندسي للحوض (مستطيل أو أسطواني أو مقوس)، وتخصم حجم الديكور والتربة بنسبة الامتلاء الفعلية، وتقدّر الوزن الكلي وقدرة السخان (1 واط/لتر لكل +5°م) وتدفق الفلتر (4×).",
    references: [
      { source: "Aquatic Engineering Guidelines", standard: "Thermal Heater Sizing & Filtration Turnover Standards" },
    ],
    verificationNoteEn: "Cold rooms or uninsulated drafty spaces may require stepping up one heater wattage tier or splitting into two redundant heaters.",
    verificationNoteAr: "في الغرف الباردة يُنصح برفع قدرة السخان درجة واحدة أو توزيعها على سخانين للأمان.",
  },
  "dog-chocolate-toxicity": {
    basisEn:
      "Uses published veterinary methylxanthine averages (theobromine + caffeine mg/g) for white, milk, dark, unsweetened baking chocolate, and dry cocoa powder against standard canine risk thresholds: <20 mg/kg low, 20–40 moderate, 40–60 severe, >60 critical.",
    basisAr:
      "تعتمد على متوسطات تركيز الثيوبرومين والكافيين البيطرية (ملجم/جم) لأنواع الشوكولاتة الخمسة مقارنة بالعتبات السريرية للكلاب: أقل من 20 خفيف، 20–40 متوسط، 40–60 خطير، وفوق 60 حرج.",
    references: [
      { source: "Merck Veterinary Manual / ASPCA", standard: "Canine Theobromine & Methylxanthine Toxicity Thresholds" },
    ],
    verificationNoteEn: "Cocoa percentages vary widely by brand; always contact a licensed veterinarian immediately if ingestion exceeds mild thresholds or includes xylitol or raisins.",
    verificationNoteAr: "تختلف نسبة الكاكاو بين العلامات التجارية؛ اتصل بالطبيب البيطري فورًا عند تجاوز الحد الخفيف أو عند وجود إكسيليتول أو زبيب.",
  },
  "final-grade-needed": {
    basisEn:
      "Solves the linear weighted-average equation Required = (Target − Current × (1 − w)) ÷ w, returning exact exam points needed, theoretical minimum/maximum final grades, and feasibility across standard grade thresholds.",
    basisAr:
      "تحل معادلة المتوسط الموزون الخطية Required = (Target − Current × (1 − w)) ÷ w لحساب الدرجة المطلوبة في الاختبار النهائي وأعلى وأقل معدل ممكن وإمكانية تحقيق كل تقدير.",
    references: [
      { source: "Academic Weighted GPA Standard", standard: "Linear Weighted Course Average Formulation" },
    ],
    verificationNoteEn: "If the syllabus drops the lowest quiz or curves the final exam, adjust your current average and target accordingly.",
    verificationNoteAr: "إذا كانت المادة تعتمد حذف أقل درجة أو تعديل المنحنى في النهائي، فقد تختلف النتيجة الفعلية قليلًا.",
  },
  "ph-poh-concentration": {
    basisEn:
      "Applies Sørensen logarithmic acid-base definitions at 25 °C aqueous equilibrium (Kw = 1.0 × 10⁻¹⁴): pH = −log₁₀[H⁺], pOH = 14 − pH, [H⁺] = 10⁻ᵖᴴ, and [OH⁻] = 10⁻ᵖᴼᴴ.",
    basisAr:
      "تطبق معادلات سورنسن اللوغاريتمية للأحماض والقواعد عند درجة حرارة 25°م (Kw = 1.0 × 10⁻¹⁴) للتحويل الدقيق بين pH وpOH وتركيز أيونات [H⁺] و[OH⁻].",
    references: [
      { source: "IUPAC Gold Book", standard: "Standard Aqueous pH, pOH & Ion-Product Constant (Kw)" },
    ],
    verificationNoteEn: "Neutral pH shifts slightly away from 7.0 at temperatures significantly above or below 25 °C as Kw varies with temperature.",
    verificationNoteAr: "يتغير موضع التعادل قليلًا عن 7.0 عند درجات الحرارة البعيدة عن 25°م بسبب تغير ثابت التأين الذاتي للماء.",
  },
  "projectile-motion-physics": {
    basisEn:
      "Uses classical two-dimensional Newtonian kinematics with uniform gravity g and zero air resistance: vx = v₀cosθ, vy = v₀sinθ, T = (vy + √(vy² + 2gh₀)) ÷ g, Hmax = h₀ + vy² ÷ (2g), and R = vx·T.",
    basisAr:
      "تطبق معادلات الحركة الثنائية الأبعاد النيوتونية في الفراغ مع جاذبية ثابتة لحساب السرعة الأفقية والرأسية وزمن التحليق وأقصى ارتفاع والمدى الأفقي وسرعة الاصطدام.",
    references: [
      { source: "Classical Mechanics (Newtonian)", standard: "2D Vacuum Ballistic Trajectory Equations" },
    ],
    verificationNoteEn: "Real projectiles experience aerodynamic drag and lift that shorten horizontal range and flatten descent angles compared to vacuum models.",
    verificationNoteAr: "تؤثر مقاومة الهواء في الواقع على المسار وتقلل المدى الأفقي مقارنة بالنموذج الفيزيائي المثالي.",
  },
  "bra-size-converter": {
    basisEn:
      "Rounds underbust measurement (cm) to the nearest 5 cm EU band (EN 13402) and maps bust-minus-underbust cup difference in 2 cm increments across EU, FR/ES (+15 band), US/UK (inch bands with DD/DDD/FF mappings), and AU/NZ systems, preserving cup volume in sister sizes.",
    basisAr:
      "تقرب محيط أسفل الصدر (سم) لأقرب 5 سم وفق المعيار الأوروبي EN 13402 وتحدد الكوب بفروقات 2 سم، ثم تحوّل المقاس بدقة بين EU وFR وUS وUK وAU مع الحفاظ على حجم الكوب في المقاسات الشقيقة.",
    references: [
      { source: "EN 13402 / ISO 8559", standard: "International Intimate Apparel Sizing & Cup Volume Equivalence" },
    ],
    verificationNoteEn: "Band elasticity, cup style (balconette, plunge, wireless), and regional brand tolerances vary; try adjacent sister sizes if between bands.",
    verificationNoteAr: "تختلف مرونة الشريط وقصّة الكوب بين العلامات التجارية؛ لذا يُنصح بتجربة المقاسات الشقيقة عند الوقوع بين مقاسين.",
  },
  "crypto-mining-profitability": {
    basisEn:
      "Computes net crypto mining returns by subtracting mining pool fees and 24-hour energy consumption (Watts × 24 ÷ 1000 × rate) from gross daily revenue, deriving exact break-even electricity pricing and hardware ROI payback period.",
    basisAr:
      "تحسب صافي ربح التعدين بطرح رسوم المجمع واستهلاك الكهرباء اليومي (واط × 24 ÷ 1000 × التعرفة) من الإيراد الإجمالي، مع حساب سعر الكهرباء للتعادل وفترة استرداد الجهاز.",
    references: [
      { source: "Proof-of-Work Economics", standard: "Energy-Normalized Mining Profitability & Break-Even Rate" },
    ],
    verificationNoteEn: "Mining revenue fluctuates with network difficulty adjustments, block reward halvings, and token market pricing.",
    verificationNoteAr: "تتغير إيرادات التعدين مع تعديل صعوبة الشبكة وتقليص مكافأة الكتلة وتقلبات سعر العملة.",
  },
  "ev-charging-cost-time": {
    basisEn:
      "Divides net stored energy (Battery kWh × ΔSOC%) by charging efficiency (typically 88%–93%) to obtain true wall energy drawn, session cost, charging duration, added range, and normalized cost per 100 km.",
    basisAr:
      "تقسم الطاقة المخزنة الفعلية (سعة البطارية × فرق نسبة الشحن) على كفاءة الشحن لحساب الطاقة المسحوبة من المصدر وتكلفة الجلسة وزمن الشحن والتكلفة لكل 100 كم.",
    references: [
      { source: "SAE J1772 / IEC 61851", standard: "AC/DC EV Charging Efficiency & Energy Delivery Standards" },
    ],
    verificationNoteEn: "DC fast-charging tapers significantly above 80% state of charge; actual elapsed time near 100% will be longer than linear power estimates.",
    verificationNoteAr: "ينخفض معدل الشحن السريع (DC) تدريجيًا بعد 80% لحماية البطارية؛ لذا قد يستغرق الوصول إلى 100% وقتًا أطول.",
  },
  "blood-type-inheritance": {
    basisEn:
      "Applies Mendelian autosomal codominance (ABO alleles I^A, I^B, i) and simple dominance (Rh factor D/d) via joint Punnett-square probability trees, using balanced 50/50 homozygote/heterozygote priors when parental carrier alleles are unknown.",
    basisAr:
      "تطبق قوانين الوراثة المندلية للسيادة المشتركة (ABO) والسيادة البسيطة (Rh) عبر مربع بانيت الاحتمالي المشترك مع افتراض وزن متساوٍ بين الأليل النقي والهجين عند عدم معرفة الجينوتيب.",
    references: [
      { source: "Landsteiner / Mendelian Genetics", standard: "ABO Codominance & Rh Factor Inheritance Model" },
    ],
    verificationNoteEn: "Rare variants (e.g., Bombay phenotype, cis-AB) can cause exceptions; clinical blood typing is always required before medical decisions.",
    verificationNoteAr: "توجد طفرات نادرة مثل النمط الظاهري بومباي قد تخالف النموذج البسيط؛ اعتمد دائمًا على الفحص المخبري.",
  },
  "depth-of-field-hyperfocal": {
    basisEn:
      "Calculates thin-lens optical hyperfocal distance H = (f² ÷ N·c) + f and near/far sharp-focus limits using standard sensor Circle of Confusion (CoC) constants: 0.030 mm (Full Frame), 0.020 mm (APS-C 1.5×), and 0.015 mm (Micro 4/3).",
    basisAr:
      "تحسب المسافة فوق البؤرية H = (f² ÷ N·c) + f وحدي التركيز الحاد القريب والبعيد باستخدام ثوابت دائرة التشويش القياسية لمستشعرات Full Frame وAPS-C وMicro 4/3.",
    references: [
      { source: "Optical Thin-Lens Equations", standard: "Standard Circle of Confusion (CoC) & Hyperfocal Model" },
    ],
    verificationNoteEn: "Perceived sharpness depends on viewing distance and print enlargement; close-up macro work requires exact magnification-adjusted formulas.",
    verificationNoteAr: "تعتمد الحدة المدركة على حجم العرض ومسافة المشاهدة؛ ويتطلب تصوير الماكرو القريب حسابات تكبير إضافية.",
  },
  "payment-processing-fee": {
    basisEn:
      "Models standard percentage-plus-fixed card processor fees in both directions: forward payout Net = Amt − (Amt·r + f) and exact algebraic gross-up invoice Charge = (Target + f) ÷ (1 − r) so the seller nets the intended target sum.",
    basisAr:
      "تُنمذج رسوم بوابات الدفع (نسبة مئوية + رسوم ثابتة) في الاتجاهين: حساب الصافي المستلم Net = Amt − (Amt·r + f) والحساب العكسي للفاتورة Charge = (Target + f) ÷ (1 − r) لضمان وصول المبلغ المستهدف صافيًا.",
    references: [
      { source: "Stripe / PayPal Fee Schedules", standard: "Domestic & International Card Processing Rate Structure" },
    ],
    verificationNoteEn: "Cross-border payments and currency conversion often carry additional 1%–2.5% FX surcharges not included in base domestic presets.",
    verificationNoteAr: "قد تضيف المدفوعات الدولية أو تحويل العملات رسومًا إضافية بين 1% و2.5% فوق التعرفة الأساسية.",
  },
  "board-foot-lumber-calculator": {
    basisEn:
      "Uses the National Hardwood Lumber Association (NHLA) board-foot definition (1 BF = 1″ × 12″ × 12″ = 144 in³ ≈ 0.0023597 m³), scaling total volume and procurement cost by optional cutting/waste percentage.",
    basisAr:
      "تطبق تعريف القدم اللوحية القياسي (NHLA) حيث تساوي 1 BF حجم 1″ × 12″ × 12″ (0.0023597 م³)، مع احتساب الكمية والتكلفة الكلية وإضافة نسبة الهدر والقص.",
    references: [
      { source: "NHLA", standard: "Standard Board Foot Volume Measurement Rules" },
    ],
    verificationNoteEn: "Nominal rough thicknesses (e.g., 4/4, 8/4) are slightly thicker than finished surfaced lumber (S2S/S4S).",
    verificationNoteAr: "تُقاس السماكة الاسمية للخشب الخام عادةً بالأرباع (4/4 و8/4) وتقل قليلًا بعد التخطيط والتنعيم.",
  },
  "z-score-normal-probability": {
    basisEn:
      "Standardizes observations via z = (x − μ) ÷ σ and evaluates the standard normal CDF Φ(z) = ½[1 + erf(z ÷ √2)] using the Abramowitz & Stegun (7.1.26) numerical approximation (maximum error < 1.5 × 10⁻⁷).",
    basisAr:
      "تحول القيمة إلى درجة معيارية z = (x − μ) ÷ σ وتحسب دالة التوزيع التراكمي الطبيعي Φ(z) باستخدام تقريب Abramowitz & Stegun عالي الدقة (خطأ أقل من 1.5×10⁻⁷).",
    references: [
      { source: "NIST / Abramowitz & Stegun", standard: "Standard Normal CDF & Error Function (Eq. 7.1.26)" },
    ],
    verificationNoteEn: "Assumes a continuous, symmetric Gaussian distribution; skewed datasets require non-parametric or transformed tests.",
    verificationNoteAr: "تفترض الحسابات توزيعًا طبيعيًا متماثلًا؛ أما البيانات الملتوية فتتطلب اختبارات إحصائية غير معلمية.",
  },
  "paper-weight-gsm-converter": {
    basisEn:
      "Converts metric grammage (g/m²) to US basis weights using industry-standard basis sheet areas (Bond 17×22″, Text 25×38″, Cover 20×26″, Index 25.5×30.5″, Bristol 22.5×28.5″ × 500 sheets) and calculates exact sheet/ream mass from dimensions.",
    basisAr:
      "تحول كثافة الورق المترية (GSM) إلى أوزان الأساس الأمريكية القياسية (Bond / Text / Cover / Index / Bristol) وتحسب وزن الورقة والرزمة بدقة من الأبعاد والعدد.",
    references: [
      { source: "ISO 536 / TAPPI", standard: "Paper Grammage & US Basis Weight Conversion Factors" },
    ],
    verificationNoteEn: "Caliper (stack thickness) varies significantly between uncoated, matte, gloss-coated, and cotton-rag stocks at identical GSM.",
    verificationNoteAr: "تختلف سماكة الرزمة الفعلية حسب نوع الطلاء والورق حتى عند تساوي قيمة GSM.",
  },
  "wind-chill-calculator": {
    basisEn:
      "Implements the joint NOAA / Environment Canada Wind Chill Temperature Index: WC (°C) = 13.12 + 0.6215T − 11.37V^0.16 + 0.3965TV^0.16, valid for air temperatures ≤ 10 °C and wind speeds ≥ 4.8 km/h, mapped to published frostbite exposure windows.",
    basisAr:
      "تطبق مؤشر برودة الرياح الرسمي المعتمد من NOAA وهيئة البيئة الكندية WC (°C) = 13.12 + 0.6215T − 11.37V^0.16 + 0.3965TV^0.16 الصالح لحرارة ≤ 10°م ورياح ≥ 4.8 كم/س مع تقدير أوقات خطر قضمة الصقيع.",
    references: [
      { source: "NOAA / NWS", standard: "Joint Action Group for Temperature Indices (JAG/TI) Wind Chill Chart" },
    ],
    verificationNoteEn: "Applies to exposed dry skin without solar radiation adjustment; bright sun slightly reduces perceived chill, while wet clothing accelerates heat loss.",
    verificationNoteAr: "تنطبق القيم على الجلد الجاف المكشوف؛ فالشمس الساطعة تخفف البرودة قليلًا بينما الملابس الرطبة تسرّع فقد الحرارة.",
  },
  "great-circle-flight-distance": {
    basisEn:
      "Computes shortest orthodromic distance over a spherical Earth model (mean radius R = 6,371 km) using the Haversine equation and calculates the forward initial compass azimuth, converting seamlessly across km, statute miles, and nautical miles (1,852 m).",
    basisAr:
      "تحسب أقصر مسافة قوسية على سطح الأرض (نصف القطر الوسطي 6,371 كم) بمعادلة هافرساين (Haversine) مع استخراج زاوية الاتجاه الجغرافي الأولي والتحويل بين الكيلومتر والميل والميل البحري.",
    references: [
      { source: "ICAO / Geodesy", standard: "Great-Circle Haversine Distance & Forward Azimuth Formula" },
    ],
    verificationNoteEn: "Real-world flight distances and durations differ modestly from great-circle arcs due to jet streams, airspace detours, and approach vectors.",
    verificationNoteAr: "تختلف المسافة وزمن الطيران الفعليان قليلًا عن المسار النظري بسبب التيارات النفاثة ومسارات الملاحة الجوية.",
  },
  "video-file-size-bitrate": {
    basisEn:
      "Derives exact container payload size from combined video and audio stream bitrates over duration: Bytes = [(Mbps_video + Mbps_audio) × 10^6 ÷ 8] × seconds, reporting both decimal SI (MB/GB) and binary IEC (GiB) capacities.",
    basisAr:
      "تحسب الحجم الدقيق لملف الفيديو من مجموع معدل بت الصورة والصوت عبر الزمن، مع إظهار الحجم بالنظام العشري (MB/GB) والثنائي (GiB) ومعدل التخزين لكل ساعة وزمن الرفع.",
    references: [
      { source: "ITU-T / IEC 80000-13", standard: "Bitrate-to-Storage Payload Sizing & SI/IEC Byte Units" },
    ],
    verificationNoteEn: "Variable Bitrate (VBR) encodes fluctuate around the target average depending on motion complexity and codec efficiency (H.264/HEVC/AV1).",
    verificationNoteAr: "تتفاوت الملفات المرمزة بمعدل بت متغير (VBR) بنسبة تقارب ±15% حسب سرعة الحركة وكفاءة الترميز المستخدم.",
  },
  "cooking-pan-size-converter": {
    basisEn:
      "Scales baking recipes by exact interior pan surface area ratio (Target Area ÷ Original Area) using circular (πr²), square (s²), and rectangular (L×W) geometry so batter thickness stays consistent across cookware.",
    basisAr:
      "تضاعف مقادير الوصفات بدقة بناءً على نسبة مساحة سطح الصينية الجديدة إلى الأصلية (الدائرية πr² والمربعة s² والمستطيلة الطول × العرض) للحفاظ على توازن سُمك الخليط.",
    references: [
      { source: "Culinary Geometry Standards", standard: "Surface-Area Ratio Recipe Scaling & Batter Depth Parity" },
    ],
    verificationNoteEn: "Check cakes slightly early in larger/shallower pans, and reduce oven temperature ~10 °C when baking deeper batters in smaller pans.",
    verificationNoteAr: "افحص نضج الكيك مبكرًا قليلًا في الصواني الأوسع، واخفض حرارة الفرن ~10°م عند استخدام قالب أصغر وأعمق.",
  },
  "crypto-impermanent-loss": {
    basisEn:
      "Applies the constant-product AMM invariant (x · y = k, Uniswap v2) where impermanent loss for a 50/50 liquidity position equals IL = [2√r ÷ (1 + r)] − 1, with relative price ratio r = (1 + ΔA) ÷ (1 + ΔB), compared directly against holding both assets (HODL) plus earned swap fees.",
    basisAr:
      "تطبق معادلة صانع السوق الآلي ثابت حاصل الضرب (x · y = k) لحساب الخسارة غير الدائمة لمجمعات السيولة المتساوية 50/50 عبر الصيغة IL = [2√r ÷ (1 + r)] − 1 مع المقارنة المباشرة بقيمة الاحتفاظ وإضافة رسوم التداول.",
    references: [
      { source: "Uniswap v2 Whitepaper", standard: "Constant-Product Automated Market Maker (x·y = k) Pricing" },
    ],
    verificationNoteEn: "Excludes gas fees, concentrated-liquidity ranges (v3), and protocol reward emissions; actual net yield varies with pool volatility and volume.",
    verificationNoteAr: "تستثني الحسابات رسوم الشبكة (Gas) ونطاقات السيولة المركزة (v3) ومكافآت البروتوكول؛ يختلف الصافي الفعلي حسب التذبذب وحجم التداول.",
  },
  "vo2-max-calculator": {
    basisEn:
      "Estimates maximal oxygen uptake (VO2 max) using either the Cooper 12-Minute Run equation [(d − 504.9) ÷ 44.73] or the Uth–Sørensen Heart Rate Ratio method [15.3 × (HRmax ÷ HRrest)], converting oxygen uptake to peak METs via ÷ 3.5.",
    basisAr:
      "تقدر الحد الأقصى لاستهلاك الأكسجين (VO2 Max) باستخدام اختبار كوبر للجري 12 دقيقة [(المسافة − 504.9) ÷ 44.73] أو معادلة نسبة معدل ضربات القلب [15.3 × (HRmax ÷ HRrest)] مع التحويل لمكافئ METs.",
    references: [
      { source: "Cooper (1968) / JAMA", standard: "12-Minute Field Run Aerobic Fitness Regression" },
      { source: "Uth et al. (2004) / ACSM", standard: "Heart Rate Ratio VO2max Estimation & METs Reference" },
    ],
    verificationNoteEn: "Field estimate only; laboratory graded exercise testing with breath-by-breath gas analysis remains the clinical gold standard.",
    verificationNoteAr: "تقدير ميداني فقط؛ ويبقى اختبار الجهد المخبري بتحليل الغازات المعيار الطبي الأدق.",
  },
  "sourdough-bakers-percentage": {
    basisEn:
      "Calculates baker's percentages anchored to true total flour (main flour plus flour inside the levain/starter) by splitting starter weight using its hydration ratio: F_s = W_s ÷ (1 + H_s), ensuring exact target dough hydration and salt scaling across any loaf count.",
    basisAr:
      "تحسب نسب الخباز اعتمادًا على إجمالي الدقيق الفعلي (الدقيق الأساسي + الدقيق الموجود داخل الخميرة الطبيعية) مع فصل الماء والدقيق داخل الخميرة بدقة للوصول لنسبة الترطيب المطلوبة.",
    references: [
      { source: "Artisan Baking Standards", standard: "True Total-Flour Baker's Percentage & Levain Hydration Math" },
    ],
    verificationNoteEn: "Whole-grain flours absorb more water than refined bread flour; adjust hydration slightly upward for high-protein or whole-wheat blends.",
    verificationNoteAr: "يمتص دقيق القمح الكامل ماءً أكثر من الدقيق الأبيض؛ عدّل نسبة الترطيب قليلًا حسب نوع الدقيق ودرجة حرارة الغرفة.",
  },
  "half-life-decay-calculator": {
    basisEn:
      "Solves first-order exponential decay using N(t) = N₀ × (1/2)^(t ÷ t½), deriving the exact decay constant λ = ln(2) ÷ t½ and mean lifetime τ = 1 ÷ λ for nuclear isotopes, pharmacokinetics, and general physics applications.",
    basisAr:
      "تحل معادلة الاضمحلال الأسي من الدرجة الأولى N(t) = N₀ × (1/2)^(t ÷ t½) مع استخراج ثابت الاضمحلال λ = ln(2) ÷ t½ ومتوسط العمر τ = 1 ÷ λ لتطبيقات الفيزياء والكيمياء والدواء.",
    references: [
      { source: "NIST / IAEA", standard: "First-Order Radioactive Decay Law & Half-Life Constants" },
    ],
    verificationNoteEn: "Pharmacological half-life reflects average population clearance; individual elimination depends on liver/kidney function and formulation.",
    verificationNoteAr: "يعكس عمر النصف الدوائي متوسط الإطراح العام؛ وتختلف السرعة الفعلية حسب وظائف الكبد والكلى والجرعة.",
  },
  "pizza-value-calculator": {
    basisEn:
      "Normalizes pizza pricing by total surface area using A = Qty × π × (d ÷ 2)² to compute exact price per 100 cm² (or square inch), comparing two orders side by side and measuring area gained per unit currency.",
    basisAr:
      "توحد مقارنة أسعار البيتزا بناءً على المساحة الكلية باستخدام معادلة الدائرة A = العدد × π × (القطر ÷ 2)² لحساب التكلفة لكل 100 سم² وتحديد الخيار الأعلى قيمة بدقة.",
    references: [
      { source: "Euclidean Geometry", standard: "Circular Area & Area-Normalized Unit Pricing" },
    ],
    verificationNoteEn: "Comparisons assume similar crust thickness and topping density between sizes; stuffed or deep-dish pies add volume per cm².",
    verificationNoteAr: "تفترض المقارنة تقارب سماكة العجين وكمية الإضافات بين الحجمين؛ فالأطراف المحشوة أو السميكة تغير الحجم الكلي.",
  },
  "waist-to-hip-ratio": {
    basisEn:
      "Computes Waist-to-Hip Ratio (WHR = Waist ÷ Hip) alongside Waist-to-Height Ratio (WHtR = Waist ÷ Height) and evaluates central adiposity thresholds defined by the World Health Organization (WHO) for adults (<0.90 men, <0.80–0.85 women).",
    basisAr:
      "تحسب نسبة الخصر إلى الأرداف (الخصر ÷ الأرداف) ونسبة الخصر إلى الطول (الخصر ÷ الطول) وتصنف الخطورة الاستقلابية وفق معايير منظمة الصحة العالمية (أقل من 0.90 للرجال وأقل من 0.80–0.85 للنساء).",
    references: [
      { source: "WHO", standard: "Waist Circumference and Waist–Hip Ratio: Report of a WHO Expert Consultation" },
    ],
    verificationNoteEn: "Screening ratio only; combine with blood pressure, lipid panels, and medical guidance when assessing cardiometabolic risk.",
    verificationNoteAr: "مؤشر فحص أولي فقط؛ ويُنصح بجمعه مع قياسات الضغط وتحاليل الدم واستشارة الطبيب المختص.",
  },
  "body-roundness-index": {
    basisEn:
      "Implements the geometric eccentricity equation published by Thomas et al. (Obesity, 2013): e = √(1 − (Waist ÷ 2π)² ÷ (0.5 × Height)²), yielding BRI = 364.2 − 365.5 × e on a 1–20 scale alongside Waist-to-Height Ratio (WHtR) for visceral fat risk screening.",
    basisAr:
      "تطبق معادلة الانحراف الإهليلجي المنشورة من قِبل Thomas وزملائه (Obesity, 2013) لحساب مؤشر استدارة الجسم (BRI) من 1 إلى 20 مع نسبة الخصر للطول لتقييم مخاطر الدهون الحشوية بدقة أكبر من BMI.",
    references: [
      { source: "Thomas et al. (2013), Obesity", standard: "Relationships Between Body Roundness, Percent Body Fat, and Visceral Adipose Tissue" },
      { source: "JAMA Network Open (2024)", standard: "BRI J-Shaped All-Cause Mortality Screening Thresholds" },
    ],
    verificationNoteEn: "Measure waist horizontally midway between the lowest rib and the iliac crest after a gentle exhale.",
    verificationNoteAr: "يُقاس محيط الخصر أفقياً في منتصف المسافة بين آخر ضلع وأعلى عظم الحوض بعد زفير طبيعي هادئ.",
  },
  "ponderal-index": {
    basisEn:
      "Uses Rohrer's three-dimensional scaling law PI = Weight (kg) ÷ Height (m)³ for adults (healthy range 11–14 kg/m³) and newborn PI = 100 × Weight (g) ÷ Length (cm)³ (normal symmetric growth 2.3–3.0 g/cm³), reducing height bias seen in BMI.",
    basisAr:
      "تعتمد قانون روهرر الثلاثي الأبعاد: الوزن ÷ الطول³ للبالغين (11–14 كجم/م³) وللمواليد 100 × الوزن بالجرام ÷ الطول³ بالسم (2.3–3.0 جم/سم³)، لتقليل انحياز الطول في مؤشر كتلة الجسم التقليدي.",
    references: [
      { source: "WHO Neonatal Growth Standards", standard: "Ponderal Index Screening for Asymmetric Fetal Growth" },
      { source: "Corpulence / Rohrer's Index", standard: "3D Allometric Body Scaling vs. Quetelet BMI" },
    ],
    verificationNoteEn: "For newborns, always interpret Ponderal Index together with gestational age and pediatric growth charts.",
    verificationNoteAr: "بالنسبة للمواليد، يجب تفسير مؤشر بوندرال مع عمر الحمل ومخططات النمو المعتمدة لدى طبيب الأطفال.",
  },
  "metabolic-age-calculator": {
    basisEn:
      "Calculates Basal Metabolic Rate (BMR) via the validated Mifflin-St Jeor equation (10W + 6.25H − 5A + s) and TDEE activity multipliers, comparing your energy efficiency against healthy BMI-22 reference baselines by age and sex.",
    basisAr:
      "تحسب معدل الأيض الأساسي (BMR) بمعادلة Mifflin-St Jeor المعتمدة وإجمالي الطاقة اليومية (TDEE)، ثم تقارن كفاءتك الأيضية بالمرجع الصحي المناسب لعمرك وجنسك ومستوى نشاطك.",
    references: [
      { source: "Mifflin & St Jeor (1990), AJCN", standard: "Predictive Equation for Resting Energy Expenditure in Healthy Individuals" },
      { source: "ACSM", standard: "Physical Activity & Lean Mass Metabolic Guidelines" },
    ],
    verificationNoteEn: "Metabolic age is an educational wellness indicator rather than a clinical biological aging test.",
    verificationNoteAr: "العمر الأيضي مؤشر توعوي للياقة والنشاط وليس فحصاً طبياً مخبرياً للعمر البيولوجي.",
  },
  "body-surface-area": {
    basisEn:
      "Computes Body Surface Area (m²) across four validated clinical formulas: Mosteller (1987), Du Bois & Du Bois (1916), Haycock (1978, pediatric reference), and Gehan & George (1970), alongside comparison against the standard 1.73 m² nephrology reference.",
    basisAr:
      "تحسب مساحة سطح الجسم (م²) بأربع معادلات طبية معتمدة: Mosteller (1987) وDu Bois (1916) وHaycock (1978 للأطفال) وGehan-George (1970)، مع المقارنة بالمرجع القياسي 1.73 م².",
    references: [
      { source: "Mosteller (1987), NEJM", standard: "Simplified Calculation of Body-Surface Area" },
      { source: "Du Bois & Du Bois (1916)", standard: "A Formula to Estimate the Approximate Surface Area if Height and Weight Be Known" },
      { source: "Haycock et al. (1978), J Pediatr", standard: "Geometric Method for Measuring Body Surface Area in Infants, Children, and Adults" },
    ],
    verificationNoteEn: "Clinical drug dosing (chemotherapy, cardiology, renal indexing) must always be confirmed by a physician or pharmacist.",
    verificationNoteAr: "يجب تأكيد أي حسابات دوائية سريرية أو جرعات معتمدة على BSA من قِبل طبيب أو صيدلي مختص.",
  },
  "lean-body-mass-lbm": {
    basisEn:
      "Estimates fat-free Lean Body Mass (kg) using Boer (1984), James (1976), and Hume (1966) anthropometric equations derived from height, weight, and biological sex, paired with estimated fat mass and evidence-based daily protein ranges (1.6–2.2 g/kg LBM).",
    basisAr:
      "تقدّر الكتلة الجسمية الصافية الخالية من الدهون (كجم) باستخدام معادلات Boer (1984) وJames (1976) وHume (1966) اعتماداً على الطول والوزن والجنس، مع تقدير الدهون ونطاق البروتين اليومي.",
    references: [
      { source: "Boer (1984), Am J Physiol", standard: "Estimated Lean Body Mass as an Index for Normalization of Body Fluid Volumes" },
      { source: "Hume (1966) / James (1976)", standard: "Predictive Equations for Lean Body Mass in Clinical Pharmacology" },
    ],
    verificationNoteEn: "For athletes or very low/high body fat, DEXA or multi-site skinfold testing provides higher individual accuracy.",
    verificationNoteAr: "للرياضيين أو نسب الدهون المتطرفة، توفر فحوص DEXA أو سماكة الجلد دقة فردية أعلى.",
  },
  "ffmi-muscle-index": {
    basisEn:
      "Computes raw Fat-Free Mass Index (FFMI = LBM ÷ Height²) and height-normalized FFMI adjusted to 1.80 m (FFMI + 6.1 × (1.8 − H)) following Kouri et al. (1995) to evaluate lean muscle development independently of body fat percentage.",
    basisAr:
      "تحسب مؤشر الكتلة العضلية الصافية (FFMI) الخام والمصحّح لطول 1.80 م وفق معادلة Kouri وزملائه (1995) لقياس التطور العضلي بعيداً عن تأثير نسبة الدهون.",
    references: [
      { source: "Kouri et al. (1995), Clin J Sport Med", standard: "Fat-Free Mass Index in Users and Nonusers of Anabolic-Androgenic Steroids" },
    ],
    verificationNoteEn: "FFMI accuracy depends strongly on the precision of your entered body fat percentage.",
    verificationNoteAr: "تعتمد دقة مؤشر FFMI بشكل أساسي على دقة نسبة الدهون المدخلة.",
  },
  "body-frame-size": {
    basisEn:
      "Classifies adult skeletal frame size (Small, Medium, Large) via the Metropolitan Height-to-Wrist Circumference ratio (r = Height cm ÷ Wrist cm) with sex-specific thresholds, then applies ±10% frame adjustments to midpoint healthy weight.",
    basisAr:
      "تصنّف حجم الهيكل العظمي للبالغين (صغير، متوسط، كبير) عبر نسبة الطول إلى محيط المعصم وفق المعايير القياسية الخاصة بكل جنس، مع تعديل الوزن المثالي بنسبة ±10%.",
    references: [
      { source: "Metropolitan Life / NIH MedlinePlus", standard: "Determining Body Frame Size by Wrist Circumference" },
    ],
    verificationNoteEn: "Measure wrist circumference just distal to the radial/ulnar styloid process without compressing the tape.",
    verificationNoteAr: "يُقاس محيط المعصم أسفل عظمة الرسغ مباشرةً بدون شد زائد على شريط القياس.",
  },
  "resting-metabolic-rate-compare": {
    basisEn:
      "Evaluates Resting Metabolic Rate / BMR simultaneously across four peer-reviewed equations: Mifflin-St Jeor (1990), Revised Harris-Benedict (Roza & Shizgal 1984), Katch-McArdle (1996), and Cunningham (1980), showing both consensus average and spread.",
    basisAr:
      "تقارن معدل الأيض أثناء الراحة (RMR/BMR) باستخدام أربع معادلات محكّمة علمياً: Mifflin-St Jeor (1990) وHarris-Benedict المعدّلة (1984) وKatch-McArdle (1996) وCunningham (1980).",
    references: [
      { source: "Mifflin & St Jeor (1990), AJCN", standard: "New Predictive Equation for Resting Energy Expenditure" },
      { source: "Roza & Shizgal (1984), AJCN", standard: "The Harris Benedict Equation Reevaluated" },
      { source: "Cunningham (1980) / Katch-McArdle (1996)", standard: "Lean Body Mass-Based RMR Prediction for Active Adults & Athletes" },
    ],
    verificationNoteEn: "Katch-McArdle and Cunningham require an accurate body fat % estimate to outperform Mifflin-St Jeor.",
    verificationNoteAr: "تتطلب معادلتا Katch-McArdle وCunningham قياساً دقيقاً لنسبة الدهون لتتفوقا على Mifflin-St Jeor.",
  },
  "bmr-tdee-macros": {
    basisEn:
      "Uses the validated Mifflin-St Jeor equation (10W + 6.25H − 5A + s) multiplied by standard physical activity factors (1.2× sedentary through 1.9× athlete), paired with ±250/±500 kcal cut/bulk goal adjustments (7,700 kcal ≈ 1 kg fat tissue) and evidence-based macronutrient splits.",
    basisAr:
      "تعتمد معادلة Mifflin-St Jeor المعتمدة (10W + 6.25H − 5A + s) مضروبة في معاملات النشاط (1.2× إلى 1.9×)، مع تعديلات العجز أو الفائض (±250 / ±500 سعرة) وتوزيع الماكروز.",
    references: [
      { source: "Mifflin & St Jeor (1990), AJCN", standard: "Predictive Equation for Resting Energy Expenditure in Healthy Adults" },
      { source: "USDA / Academy of Nutrition", standard: "Dietary Energy & Macronutrient Distribution Ranges (AMDR)" },
    ],
    verificationNoteEn: "Reassess TDEE every 4–6 weeks as body weight and activity habits evolve.",
    verificationNoteAr: "يُنصح بإعادة حساب السعرات كل 4 إلى 6 أسابيع عند تغير الوزن أو مستوى النشاط.",
  },
  "calorie-deficit": {
    basisEn:
      "Applies the standard tissue-energy equivalence (≈7,700 kcal per kg of body fat) to translate daily calorie deficit (TDEE minus intake) into expected weekly weight change and projected weeks to reach your target.",
    basisAr:
      "تطبق قاعدة الطاقة النسيجية القياسية (نحو 7,700 سعرة لكل 1 كجم دهون) لتحويل العجز اليومي إلى معدل خسارة أسبوعي ومدة تقديرية للوصول للهدف.",
    references: [
      { source: "NIH / NIDDK Body Weight Planner", standard: "Energy Balance & Sustainable Deficit Guidelines" },
    ],
    verificationNoteEn: "Safe sustainable deficits generally range between 250 and 750 kcal/day; avoid falling below safe minimum intake without clinical supervision.",
    verificationNoteAr: "يتراوح العجز الآمن والمستدام عادة بين 250 و750 سعرة يومياً؛ تجنب النزول عن الحد الأدنى الآمن دون إشراف مختص.",
  },
  "macros-goal-calculator": {
    basisEn:
      "Converts daily calories into protein (4 kcal/g), carbohydrate (4 kcal/g), and fat (9 kcal/g) gram targets across 6 structured presets (Balanced, Keto, Athletic, High-Protein, Low-Fat, Mediterranean), divided evenly across your chosen number of meals.",
    basisAr:
      "تحوّل السعرات اليومية إلى جرامات بروتين (4 سعرة/جم) وكربوهيدرات (4 سعرة/جم) ودهون (9 سعرة/جم) عبر 6 أنماط غذائية معتمدة مع التوزيع لكل وجبة.",
    references: [
      { source: "IOM / AMDR Guidelines", standard: "Acceptable Macronutrient Distribution Ranges" },
      { source: "ISSN", standard: "Position Stand on Diets & Body Composition" },
    ],
    verificationNoteEn: "Adjust macro ratios to match training volume, personal preference, and medical guidance (especially for ketogenic diets).",
    verificationNoteAr: "يمكن تعديل النسب وفق شدة التمرين وتفضيلاتك الشخصية وتوصيات المختصين خاصة في نظام الكيتو.",
  },
  "daily-protein-intake": {
    basisEn:
      "Applies evidence-based weight-normalized protein multipliers spanning the RDA sedentary minimum (0.8 g/kg/day) through fat-loss muscle retention (1.6 g/kg) and athletic hypertrophy (2.0–2.2 g/kg/day).",
    basisAr:
      "تطبق معاملات البروتين المعتمدة عالمياً نسبةً إلى وزن الجسم بدءاً من الحد الأدنى للخمول (0.8 جم/كجم) مروراً بحفظ العضل أثناء التنشيف (1.6 جم/كجم) وحتى الرياضيين (2.0–2.2 جم/كجم).",
    references: [
      { source: "WHO / IOM DRI", standard: "0.8 g/kg/day Baseline Adult Protein RDA" },
      { source: "ISSN (Jäger et al., 2017)", standard: "Protein & Exercise Position Stand (1.4–2.0+ g/kg/day)" },
    ],
    verificationNoteEn: "Individuals with chronic kidney disease should follow physician-prescribed protein limits.",
    verificationNoteAr: "ينبغي على المصابين بأمراض الكلى الالتزام بحدود البروتين المحددة من قِبل الطبيب المختص.",
  },
  "daily-fiber-intake": {
    basisEn:
      "Combines the Institute of Medicine energy-based recommendation (14 g dietary fiber per 1,000 kcal) with age- and sex-specific DRI standards (21–38 g/day for adults), highlighting a typical ~25% soluble / ~75% insoluble balance.",
    basisAr:
      "تجمع بين توصية معهد الطب الأمريكي المعتمدة على السعرات (14 جم ألياف لكل 1,000 سعرة) ومعايير DRI للعمر والجنس (21–38 جم للبالغين) مع تقسيم الألياف الذائبة وغير الذائبة.",
    references: [
      { source: "IOM / Dietary Guidelines", standard: "Dietary Reference Intakes for Total Fiber (14 g / 1,000 kcal)" },
      { source: "WHO", standard: "Healthy Diet — Dietary Fiber Intake Recommendations" },
    ],
    verificationNoteEn: "Increase fiber intake gradually alongside extra drinking water to prevent digestive discomfort.",
    verificationNoteAr: "يُنصح بزيادة الألياف تدريجياً مع شرب كمية إضافية من الماء لتفادي أي اضطرابات هضمية.",
  },
  "daily-sugar-intake-limit": {
    basisEn:
      "Benchmarks daily added/free sugar intake against World Health Organization caps (<10% of total energy standard, <5% ideal for added dental/metabolic benefit) and American Heart Association thresholds (≤36 g men, ≤25 g women & children/teens), converting grams to teaspoons (1 tsp ≈ 4 g) and estimating annual accumulation.",
    basisAr:
      "تقارن استهلاك السكر المضاف بحدود منظمة الصحة العالمية (أقل من 10% قياسي وأقل من 5% مثالي) وجمعية القلب الأمريكية (36 جم للرجال، 25 جم للنساء والأطفال) مع التحويل للملاعق الصغيرة والتراكم السنوي.",
    references: [
      { source: "WHO (2015)", standard: "Guideline: Sugars Intake for Adults and Children (<10% / <5%)" },
      { source: "AHA", standard: "Added Sugars Daily Limit (9 tsp Men / 6 tsp Women & Children)" },
    ],
    verificationNoteEn: "Applies to free and added sugars rather than intrinsic sugars found inside whole fresh fruits and plain milk.",
    verificationNoteAr: "تنطبق الحدود على السكر المضاف والحر وليس السكريات الطبيعية الموجودة في الفواكه الكاملة والحليب السادة.",
  },
  "nutrient-density-calculator": {
    basisEn:
      "Adapts the Nutrient-Rich Foods (NRF) scoring concept to 100 kcal servings: sums beneficial Daily Value percentages (protein 50 g DV, fiber 28 g DV, and user-entered key vitamin/mineral %DV) minus nutrients to limit (saturated fat 20 g DV, added sugar 50 g DV, sodium 2,300 mg DV).",
    basisAr:
      "تعتمد على منهجية مؤشر الأغذية الغنية بالمغذيات (NRF) لكل 100 سعرة حرارية: تجمع نسب القيمة اليومية للعناصر المفيدة (البروتين والألياف والفيتامينات والمعادن) مطروحاً منها الدهون المشبعة والسكر المضاف والصوديوم.",
    references: [
      { source: "Drewnowski & Fulgoni (2009 / 2014)", standard: "Nutrient-Rich Foods (NRF) Index per 100 kcal" },
      { source: "FDA Daily Values", standard: "Reference Daily Intakes (2,000 kcal Basis)" },
    ],
    verificationNoteEn: "Designed to compare foods fairly across calorie densities; very low-calorie leafy greens naturally score highest per 100 kcal.",
    verificationNoteAr: "صُممت لمقارنة الأطعمة بعدالة لكل 100 سعرة؛ وتتصدر الخضروات الورقية والأسماك والزبادي اليوناني عادةً القمة.",
  },
  "glycemic-load-calculator": {
    basisEn:
      "Computes Net Digestible Carbohydrates (Total Carbs − Dietary Fiber) and applies the Harvard/Sydney Glycemic Load equation GL = (GI × Net Carbs) ÷ 100, classifying each meal as Low (≤10), Medium (11–19), or High (≥20) relative to a <100 daily GL budget.",
    basisAr:
      "تحسب صافي الكربوهيدرات المهضومة بطرح الألياف الغذائية وتطبق معادلة الحمل السكري العالمية GL = (GI × Net Carbs) ÷ 100 لتصنيف الوجبة إلى منخفضة (≤10) أو متوسطة (11–19) أو مرتفعة (≥20).",
    references: [
      { source: "University of Sydney GI Database", standard: "International Glycemic Index & Load Tables" },
      { source: "Harvard Health / T.H. Chan School", standard: "Glycemic Load Thresholds (Low ≤10, Med 11–19, High ≥20)" },
    ],
    verificationNoteEn: "Pairing carbohydrates with protein, healthy fats, or vinegar further slows gastric emptying and blunts real-world glucose peaks.",
    verificationNoteAr: "دمج الكربوهيدرات مع البروتين أو الدهون الصحية أو الألياف يبطئ الامتصاص ويقلل الارتفاع الحاد لسكر الدم.",
  },
  "caffeine-half-life-calculator": {
    basisEn:
      "Models first-order exponential pharmacokinetic clearance C(t) = C₀ × (0.5)^(t ÷ t½) across typical adult (5 h), fast/smoker (3.5 h), slow/sensitive (7.5 h), and pregnancy (10 h) half-lives, plotting blood concentration until reaching the <50 mg sleep-friendly threshold.",
    basisAr:
      "تنفذ نموذج التلاشي الأسي الحركي الدوائي C(t) = C₀ × (0.5)^(t ÷ t½) مع دعم اختلاف سرعة الأيض (بالغ طبيعي 5 ساعات، سريع 3.5، حساس 7.5، حمل 10 ساعات) وتحديد وقت النوم الآمن (<50 ملجم).",
    references: [
      { source: "FDA / EFSA", standard: "Safe Daily Caffeine Caps (400 mg Adults / 200 mg Pregnancy / 100 mg Teens)" },
      { source: "National Academies / Pharmacology", standard: "Mean Plasma Caffeine Half-Life (~3–7 h Non-Smoker Adults)" },
    ],
    verificationNoteEn: "Individual CYP1A2 genetics, medications, and liver metabolism shift actual clearance times; treat the timeline as a practical planning guide.",
    verificationNoteAr: "قد يختلف التلاشي الفعلي باختلاف الجينات وبعض الأدوية؛ لذا يُستخدم المخطط الزمني كدليل تخطيط عملي.",
  },
  "daily-sodium-potassium-ratio": {
    basisEn:
      "Evaluates daily sodium (mg), remaining sodium budget vs. WHO/AHA/athlete caps, estimated table salt equivalent in grams and teaspoons (1 tsp ≈ 5.7 g salt ≈ 2,300 mg Na), potassium adequacy (≥3,510 mg), and the Na:K ratio alongside common high-sodium food benchmarks.",
    basisAr:
      "تقيّم استهلاك الصوديوم اليومي والمتبقي من السقف اليومي وما يعادله من ملح الطعام بالجرام والملاعق الصغيرة، وكفاية البوتاسيوم (≥3,510 ملجم)، ونسبة Na:K مع مقارنة أطعمة شائعة عالية الملح.",
    references: [
      { source: "WHO (2012 / 2023)", standard: "Sodium (<2,000 mg/day) & Potassium (≥3,510 mg/day) Guidelines" },
      { source: "AHA", standard: "Ideal Heart Sodium Limit (≤1,500 mg/day) & Salt Reduction" },
    ],
    verificationNoteEn: "Patients with kidney disease or on potassium-sparing medications must consult a physician before increasing potassium intake.",
    verificationNoteAr: "ينبغي على مرضى الكلى أو مستخدمي مدرات البوتاسيوم استشارة الطبيب قبل زيادة استهلاك البوتاسيوم.",
  },
  "daily-water-intake": {
    basisEn:
      "Combines the weight-based baseline multiplier (30, 33, or 35 ml/kg/day) with structured activity level, exercise duration (+0.35 L per 30 min), ambient temperature/climate offset, caffeinated beverage adjustment, and pregnancy/lactation additions — converted into exact bottle counts and a cumulative 16-hour schedule.",
    basisAr:
      "تجمع معادلة الوزن الأساسية (30–35 مل/كجم) مع مستوى النشاط البدني ومدة التمرين وحرارة الطقس وتعديل الكافيين والحالات الخاصة (حمل/رضاعة)، وتحسب عدد الزجاجات حسب سعة زجاجتك مع جدول شرب تراكمي.",
    references: [
      { source: "EFSA / National Academies (IOM)", standard: "Adequate Intake (AI) for Total Daily Water" },
      { source: "ACSM Position Stand", standard: "Exercise and Fluid Replacement Guidelines" },
    ],
    verificationNoteEn: "Pale straw-colored urine is a simple practical indicator of healthy day-to-day hydration status.",
    verificationNoteAr: "اللون الأصفر الفاتح الشاحب للبول يُعد مؤشراً عملياً بسيطاً على جودة الترطيب اليومي.",
  },
  "blood-type-compatibility": {
    basisEn:
      "Implements standard ABO (A/B antigens and anti-A/anti-B plasma antibodies) and RhD antigen compatibility rules for both Red Blood Cell transfusions (O− universal donor, AB+ universal recipient) and Plasma transfusions (AB universal donor, O universal recipient), paired with approximate global population prevalence.",
    basisAr:
      "تطبق قواعد التوافق المناعي المعتمدة لنظامَي ABO وعامل RhD سواء لنقل خلايا الدم الحمراء (O− مانح عام، AB+ مستقبل عام) أو البلازما (AB مانح عام، O مستقبل عام) مع نسب الانتشار التقريبية عالمياً.",
    references: [
      { source: "WHO / Red Cross", standard: "ABO & RhD Blood Group Compatibility Matrix" },
      { source: "AABB Technical Manual", standard: "Red Cell & Plasma Transfusion Standards" },
    ],
    verificationNoteEn: "Always verify with laboratory cross-matching and antibody screening before any actual clinical transfusion.",
    verificationNoteAr: "يجب دائماً إجراء فحص التطابق المخبري الكامل قبل أي عملية نقل دم فعلية.",
  },
  "electrolyte-sweat-calculator": {
    basisEn:
      "Evaluates all 4 principal electrolytes — Sodium (Na), Potassium (K), Magnesium (Mg), and Calcium (Ca) — against WHO/NIH daily adequacy targets and exercise-adjusted sweat sodium allowances, generating a balanced 0–100 composite score and Na:K check.",
    basisAr:
      "تقيّم الإلكتروليتات الأربعة الرئيسية (الصوديوم، البوتاسيوم، المغنيسيوم، والكالسيوم) مقارنة بمعايير WHO/NIH مع تعديل الصوديوم حسب مدة التعرق الرياضي وإنتاج مؤشر توازن من 100.",
    references: [
      { source: "WHO & NIH Office of Dietary Supplements", standard: "DRI for Potassium (3,510 mg), Mg (320–420 mg), Ca (1,000 mg)" },
      { source: "ACSM", standard: "Sodium & Electrolyte Balance for Active Adults" },
    ],
    verificationNoteEn: "Whole foods (leafy greens, avocado, yogurt, nuts) provide electrolytes alongside hydration and fiber without excessive sodium load.",
    verificationNoteAr: "الأطعمة الكاملة (الورقيات، الأفوكادو، الزبادي، المكسرات) تمد الجسم بالإلكتروليتات بتوازن أفضل من المكملات العشوائية.",
  },
  "sweat-rate-calculator": {
    basisEn:
      "Uses the American College of Sports Medicine (ACSM) sweat balance formula: Sweat Rate (L/h) = (Pre-Weight − Post-Weight + Fluid Consumed) ÷ Duration (h), calculating % body weight dehydration, sweat sodium loss (mg), and the 125–150% post-exercise fluid replacement range.",
    basisAr:
      "تطبق معادلة الكلية الأمريكية للطب الرياضي (ACSM) لحساب معدل التعرق بالساعة ونسبة الجفاف من وزن الجسم وتقدير الصوديوم المفقود وخطة التعويض الصحي (125–150% من الوزن المفقود).",
    references: [
      { source: "ACSM (Sawka et al.)", standard: "Exercise and Fluid Replacement Position Stand (125–150% recovery)" },
      { source: "NATA", standard: "Fluid Replacement Guidelines for Athletes" },
    ],
    verificationNoteEn: "Weigh yourself minimally clothed and towel-dried before and after exercise for the most reliable sweat-rate estimate.",
    verificationNoteAr: "يُفضل قياس الوزن بملابس خفيفة وبعد تجفيف العرق قبل وبعد التمرين للحصول على أدق قراءة لمعدل التعرق.",
  },
  "fluid-maintenance-calculator": {
    basisEn:
      "Applies the clinical Holliday-Segar (4-2-1) hourly maintenance fluid rule (4 ml/kg for the first 10 kg, 2 ml/kg for the next 10 kg, 1 ml/kg thereafter), adding ~12% per °C of fever above 37°C and estimated dehydration deficit (10 ml/kg per 1% body weight lost).",
    basisAr:
      "تطبق قاعدة Holliday-Segar الطبية (4-2-1) لحساب الصيانة اليومية من السوائل مع إضافة +12% لكل درجة حرارة فوق 37°م وحساب حجم العجز الناتج عن الجفاف (10 مل/كجم لكل 1%).",
    references: [
      { source: "Holliday & Segar (1957), Pediatrics", standard: "The Maintenance Need for Water in Parenteral Fluid Therapy" },
      { source: "WHO / AAP", standard: "Clinical Dehydration Deficit Estimation (Mild/Moderate/Severe)" },
    ],
    verificationNoteEn: "For educational and planning reference only; moderate-to-severe dehydration or persistent fever requires prompt medical evaluation.",
    verificationNoteAr: "لأغراض التثقيف والتخطيط فقط؛ حالات الجفاف المتوسط أو الشديد أو الحرارة المستمرة تستلزم مراجعة الطبيب فوراً.",
  },
  "vitamin-d-dosage-calculator": {
    basisEn:
      "References NIH Office of Dietary Supplements RDA (600–800 IU/day) and Endocrine Society 25(OH)D thresholds (<20 ng/mL deficient, 20–29 insufficient, 30–50 optimal), adjusting maintenance support for sun exposure, body weight, and current lab value while capping unsupervised suggestions at the 4,000 IU UL.",
    basisAr:
      "تستند إلى توصيات المعاهد الوطنية الأمريكية للصحة (NIH: 600–800 وحدة دولية) ومعايير جمعية الغدد الصماء لمستوى 25(OH)D مع التعديل حسب التعرض للشمس والوزن ونتيجة التحليل دون تجاوز السقف الآمن 4,000 وحدة دولية.",
    references: [
      { source: "NIH Office of Dietary Supplements", standard: "Vitamin D Fact Sheet — RDA (600–800 IU) & UL (4,000 IU)" },
      { source: "Endocrine Society Clinical Guidelines", standard: "25(OH)D Serum Status Classification" },
    ],
    verificationNoteEn: "Medical Disclaimer: Always confirm deficiency with a serum 25(OH)D blood test and consult your physician before taking high-dose therapeutic Vitamin D.",
    verificationNoteAr: "تنبيه طبي: تحقّق دائماً بتحليل 25(OH)D واستشر الطبيب قبل تناول جرعات علاجية مرتفعة من فيتامين د.",
  },
  "iron-intake-anemia-risk": {
    basisEn:
      "Uses NIH life-stage iron RDAs (8 mg men/51+ women, 18 mg women 19–50, 27 mg pregnancy, 15 mg teen girls), applies the 1.8× NIH multiplier for lower-bioavailability plant-based diets, and screens optional hemoglobin readings against WHO anemia cutoffs (13.0 g/dL men, 12.0 women, 11.0 pregnancy).",
    basisAr:
      "تطبق احتياج الحديد المعتمد من NIH حسب العمر والجنس والحمل، مع معامل 1.8× للنباتيين لانخفاض امتصاص الحديد النباتي، وفحص الهيموجلوبين الاختياري وفق عتبات WHO لفقر الدم.",
    references: [
      { source: "NIH Office of Dietary Supplements", standard: "Iron RDA, Vegetarian 1.8× Factor & UL (45 mg)" },
      { source: "WHO", standard: "Haemoglobin Concentrations for Diagnosis of Anaemia" },
    ],
    verificationNoteEn: "Medical Disclaimer: Excess iron can be harmful; never start iron supplements without confirming low ferritin/hemoglobin via a medical blood test.",
    verificationNoteAr: "تنبيه طبي: زيادة الحديد ضارة؛ لا تبدأ مكملات الحديد دون تأكيد النقص عبر تحاليل الفيريتين وصورة الدم الكاملة بإشراف الطبيب.",
  },
  "calcium-magnesium-calculator": {
    basisEn:
      "Benchmarks daily Calcium (1,000–1,300 mg/day) and Magnesium (320–420 mg/day) against NIH DRIs and evaluates the Ca:Mg dietary balance ratio (typically optimal around 2.0–2.5:1) alongside tolerable upper limits (UL 2,000–2,500 mg Ca; 350 mg supplemental Mg).",
    basisAr:
      "تقارن استهلاك الكالسيوم (1,000–1,300 ملجم) والمغنيسيوم (320–420 ملجم) بمعايير NIH، وتحسب نسبة Ca:Mg المثالية (~2.0–2.5:1) مع الحدود العليا الآمنة.",
    references: [
      { source: "NIH Office of Dietary Supplements", standard: "Calcium & Magnesium DRI and Tolerable Upper Intake Levels" },
      { source: "National Osteoporosis Foundation", standard: "Dietary Calcium & Vitamin D Bone Support" },
    ],
    verificationNoteEn: "Medical Disclaimer: Individuals with kidney stones, kidney disease, or heart arrhythmias should consult a clinician before supplementing calcium or magnesium.",
    verificationNoteAr: "تنبيه طبي: يُنصح مرضى حصوات الكلى أو أمراض الكلى أو اضطراب نبض القلب باستشارة الطبيب قبل تناول مكملات الكالسيوم أو المغنيسيوم.",
  },
  "omega3-epa-dha-calculator": {
    basisEn:
      "Estimates combined EPA + DHA daily targets scaled by body weight and health goal (general heart health ~500 mg, brain/mood ~1,000 mg, pregnancy DHA-dominant ~700 mg, athletic recovery ~1,600 mg), offsetting marine EPA+DHA from weekly fatty fish servings (~1,500 mg per 100 g).",
    basisAr:
      "تحسب الهدف اليومي المجمع لأحماض EPA + DHA وفق الوزن والهدف الصحي مع خصم الكمية المقدّرة من الأسماك الدهنية الأسبوعية (~1,500 ملجم لكل 100 جم) وتقدير الفجوة اليومية.",
    references: [
      { source: "AHA / GOED", standard: "EPA+DHA Recommendations for Heart & General Health" },
      { source: "FDA / EFSA", standard: "Safe Supplemental Limit (≤3,000 mg/day Unsupervised)" },
    ],
    verificationNoteEn: "Medical Disclaimer: High-dose Omega-3 (especially >2,000–3,000 mg/day) should be cleared by a physician if you take blood-thinning medications.",
    verificationNoteAr: "تنبيه طبي: يجب استشارة الطبيب قبل الجرعات العالية من أوميغا 3 خصوصاً عند استخدام أدوية مميعة للدم.",
  },
  "pregnancy-due-date": {
    basisEn:
      "Applies Naegele's Rule (LMP + 280 days adjusted by cycle length minus 28), conception/ovulation dating (Conception + 266 days), or IVF Day-5 blastocyst transfer dating (Transfer + 261 days) to project estimated due date, gestational week/day, and trimester checkpoints.",
    basisAr:
      "تطبق قاعدة نيجل (أول يوم لآخر دورة + 280 يوماً مع تصحيح طول الدورة) أو الحساب من تاريخ الإخصاب (+266 يوماً) أو ترجيع أجنة اليوم الخامس IVF (+261 يوماً) لتقدير موعد الولادة والأثلاث الثلاثة.",
    references: [
      { source: "ACOG", standard: "Committee Opinion No. 700 — Methods for Estimating the Due Date" },
      { source: "WHO", standard: "Standard Gestational Age & Term Delivery Definitions (37–40 Weeks)" },
    ],
    verificationNoteEn: "Medical Disclaimer: Early first-trimester ultrasound remains the most accurate clinical method to confirm gestational age and due date.",
    verificationNoteAr: "تنبيه طبي: يبقى فحص السونار في الثلث الأول الطريقة الطبية الأدق لتأكيد عمر الحمل وموعد الولادة.",
  },
  "pregnancy-week-by-week": {
    basisEn:
      "Maps gestational weeks 4 through 40 against WHO and Hadlock reference fetal growth medians (crown-rump/heel length and estimated weight in grams) alongside milestone fetal organogenesis and fruit-size visual comparisons.",
    basisAr:
      "تربط أسابيع الحمل (4–40) بمتوسطات النمو الجنيني المرجعية وفق معايير WHO وHadlock (الطول والوزن بالجرام) مع مقارنة حجم الجنين بالفواكه وأهم التطورات الحيوية.",
    references: [
      { source: "WHO Fetal Growth Charts", standard: "Gestational Age Length & Weight Reference Milestones" },
      { source: "Hadlock et al.", standard: "Estimated Fetal Weight Regression Norms (Weeks 14–40)" },
    ],
    verificationNoteEn: "Medical Disclaimer: Fetal size milestones represent population averages; discuss individual ultrasound measurements with your obstetrician.",
    verificationNoteAr: "تنبيه طبي: تمثل هذه القيم متوسطات إرشادية عامة؛ ناقشي قياسات السونار الفردية مع طبيبة النساء والتوليد.",
  },
  "pregnancy-weight-gain-calories": {
    basisEn:
      "Implements Institute of Medicine (IOM) gestational weight gain ranges stratified by pre-pregnancy BMI category for singleton and twin pregnancies, combined with standard trimester calorie additions (T1: +0 kcal, T2: +340 kcal, T3: +452 kcal; +300 kcal extra for twins).",
    basisAr:
      "تطبق نطاقات زيادة الوزن أثناء الحمل الصادرة عن معهد الطب الأمريكي (IOM) حسب مؤشر كتلة الجسم قبل الحمل (جنين واحد أو توأم) مع السعرات الإضافية لكل ثلث حمل (+0 / +340 / +452 سعرة).",
    references: [
      { source: "IOM / National Academies", standard: "Weight Gain During Pregnancy: Reexamining the Guidelines" },
      { source: "ACOG / NIH", standard: "Trimester Energy & Prenatal Micronutrient Recommendations" },
    ],
    verificationNoteEn: "Medical Disclaimer: Individual weight gain goals may differ with gestational diabetes, fluid retention, or high-risk pregnancies; follow your physician's personalized target.",
    verificationNoteAr: "تنبيه طبي: قد تختلف أهداف زيادة الوزن في حالات سكري الحمل أو احتباس السوائل أو الحمل عالي الخطورة؛ التزمي بتوجيه الطبيب.",
  },
  "postpartum-breastfeeding-calories": {
    basisEn:
      "Uses the Mifflin-St Jeor resting energy equation scaled for lightly active postpartum recovery (×1.375) plus lactation energy expenditure (+500 kcal exclusive, +300 kcal partial), enforcing safe minimum intake floors (1,800 kcal breastfeeding; 1,400 kcal non-nursing) to protect milk supply and maternal recovery.",
    basisAr:
      "تستخدم معادلة Mifflin-St Jeor للتعافي بعد الولادة مع إضافة طاقة الرضاعة (+500 سعرة حصرية / +300 جزئية) وفرض حد أدنى آمن للسعرات (1,800 سعرة للمرضع) لحماية إدرار الحليب.",
    references: [
      { source: "CDC / NIH ODS", standard: "Maternal Diet & Energy Requirements While Breastfeeding" },
      { source: "Academy of Nutrition and Dietetics", standard: "Safe Postpartum Weight Loss & Lactation Floors" },
    ],
    verificationNoteEn: "Medical Disclaimer: Severe caloric restriction during breastfeeding can reduce milk supply and energy; consult a healthcare provider or lactation specialist before starting a deficit.",
    verificationNoteAr: "تنبيه طبي: قد يؤدي تقليل السعرات بشدة أثناء الرضاعة إلى انخفاض إدرار الحليب؛ استشيري الطبيب أو أخصائية الرضاعة قبل أي عجز حراري.",
  },
  "fetal-weight-percentile": {
    basisEn:
      "Compares estimated fetal weight (grams and pounds) between gestational weeks 14 and 40 against reference 10th, 50th, and 90th percentile bands derived from WHO and Hadlock growth medians (SGA <10th, AGA 10th–90th, LGA >90th).",
    basisAr:
      "تقارن وزن الجنين التقديري (جم ورطل) بين الأسبوع 14 و40 بنطاقات المئويات المرجعية 10 و50 و90 وفق معايير WHO وHadlock لتصنيف النمو (دون 10 / طبيعي / فوق 90).",
    references: [
      { source: "WHO / INTERGROWTH-21st", standard: "International Fetal Growth Percentile Standards (10th–90th)" },
      { source: "Hadlock et al. (1991), Radiology", standard: "In Utero Analysis of Fetal Growth Standards" },
    ],
    verificationNoteEn: "Medical Disclaimer: Ultrasound weight estimates typically carry a ±10%–15% margin of error; only your OB/GYN can diagnose growth restriction or macrosomia.",
    verificationNoteAr: "تنبيه طبي: تحمل تقديرات السونار هامش خطأ يقارب ±10%–15%؛ ويختص الطبيب وحده بتشخيص تأخر النمو أو كبر حجم الجنين.",
  },
  "who-child-growth-percentiles": {
    basisEn:
      "Applies the Box-Cox LMS transformation from the WHO Child Growth Standards (0–60 months, boy/girl) to compute exact Z-scores Z = ((X ÷ M)^L − 1) ÷ (L × S) and cumulative percentiles via the Abramowitz & Stegun normal CDF approximation across weight, length/height, BMI, and head circumference.",
    basisAr:
      "تطبق معادلة LMS المعتمدة من معايير نمو الطفل لمنظمة الصحة العالمية (WHO) من الولادة حتى 60 شهراً لحساب معامل Z-Score والنسبة المئوية للوزن والطول ومؤشر الكتلة ومحيط الرأس مع جدول المئويات 3 و15 و50 و85 و97.",
    references: [
      { source: "WHO (2006)", standard: "Child Growth Standards: Length/Height, Weight, BMI & Head Circumference (0–5 yrs)" },
      { source: "CDC / AAP", standard: "Clinical Use of WHO Growth Charts for Infants & Young Children" },
    ],
    verificationNoteEn: "Medical Disclaimer: Single measurements matter less than steady growth trajectory over time; consult your pediatrician if your child crosses multiple percentile lines or falls below the 3rd percentile.",
    verificationNoteAr: "تنبيه طبي: يُقيَّم نمو الطفل عبر المسار الزمني المتواصل أكثر من قراءة واحدة؛ استشر طبيب الأطفال عند تغيّر المئويات بشكل حاد أو الهبوط دون المئوي 3.",
  },
  "pediatric-fever-dosage": {
    basisEn:
      "Calculates weight-based pediatric antipyretic doses: Paracetamol (Acetaminophen) 10–15 mg/kg/dose every 4–6 hours (max 5 doses/day, ≤75 mg/kg/day, cap 4,000 mg/day) and Ibuprofen 5–10 mg/kg/dose every 6–8 hours (max 3–4 doses/day, ≤40 mg/kg/day, cap 1,200 mg/day OTC), converting to exact ml by syrup or drop concentration.",
    basisAr:
      "تحسب جرعات خافضات الحرارة بالوزن وفق الإرشادات السريرية: باراسيتامول (10–15 ملجم/كجم كل 4–6 ساعات، حد أقصى 5 جرعات يومياً) وإيبوبروفين (5–10 ملجم/كجم كل 6–8 ساعات للأطفال بعمر 6 أشهر فأكثر) مع التحويل الدقيق إلى مليلتر حسب تركيز العبوة.",
    references: [
      { source: "AAP / HealthyChildren", standard: "Fever and Pain Medicine Weight-Based Dosing Tables" },
      { source: "WHO Model Formulary", standard: "Pediatric Paracetamol & Ibuprofen Safe Upper Limits" },
    ],
    verificationNoteEn: "Medical Disclaimer: Always verify your bottle concentration (mg/ml) and use a calibrated dosing syringe. Do NOT give Ibuprofen under 6 months, and seek urgent care for fever ≥38 °C in infants under 3 months.",
    verificationNoteAr: "تنبيه طبي: تأكد دائماً من تركيز العبوة المكتوب (mg/ml) واستخدم سرنجة القياس المدرّجة. يُمنع إعطاء الإيبوبروفين دون 6 أشهر إلا بأمر طبي، وأي حرارة ≥38°م تحت 3 أشهر تستدعي فحصاً طبياً فورياً.",
  },
  "childhood-immunization-schedule": {
    basisEn:
      "Projects routine pediatric immunization milestones from the child's exact date of birth using WHO Expanded Programme on Immunization (Birth, 2, 4, 6, 9, 12, 18 months, and School Entry) or CDC/AAP US routine schedules, highlighting overdue, currently due, and upcoming visits.",
    basisAr:
      "تحسب المواعيد التقريبية للتطعيمات الأساسية انطلاقاً من تاريخ ميلاد الطفل وفق جدول منظمة الصحة العالمية (WHO) أو الجدول الأمريكي (CDC/AAP) من الولادة حتى سن المدرسة مع قابلية الطباعة.",
    references: [
      { source: "WHO EPI", standard: "Summary of Routine Immunization Recommendations for Children" },
      { source: "CDC / AAP", standard: "Child and Adolescent Immunization Schedule (Birth–6 Years)" },
    ],
    verificationNoteEn: "Medical Disclaimer: National ministry of health schedules and catch-up plans may differ slightly; always confirm exact vaccine dates and brands with your pediatrician or local clinic.",
    verificationNoteAr: "تنبيه طبي: قد تختلف تفاصيل بعض التطعيمات أو مواعيدها قليلاً حسب جدول وزارة الصحة في بلدك؛ راجع طبيب الأطفال أو المركز الصحي لاعتماد الجدول النهائي.",
  },
  "baby-milk-hydration-calculator": {
    basisEn:
      "Estimates daily infant milk intake using AAP weight-based guidelines (~150 ml/kg/day from 0–3 mo, ~135 ml/kg/day capped at ~960 ml from 3–6 mo, tapering as solid foods expand from 6–12 mo and max ~480 ml/day whole milk for toddlers) alongside age-appropriate plain water safety rules.",
    basisAr:
      "تقدر احتياج الرضيع اليومي من الحليب حسب الوزن والعمر وفق إرشادات الأكاديمية الأمريكية لطب الأطفال (AAP) مع توزيع عدد الرضعات والفاصل الزمني والتنبيه الصارم بعدم إعطاء الماء قبل 6 أشهر.",
    references: [
      { source: "AAP", standard: "Formula Feeding Quantities & Safe Hydration Guidelines (0–24 Months)" },
      { source: "WHO / CDC", standard: "Infant & Young Child Feeding and Complementary Nutrition" },
    ],
    verificationNoteEn: "Medical Disclaimer: Follow responsive hunger/fullness cues rather than strict volumes; never give plain water to infants under 6 months without explicit pediatric advice.",
    verificationNoteAr: "تنبيه طبي: هذه الأرقام استرشادية؛ اتبع إشارات الجوع والشبع لدى طفلك، ولا تقدّم الماء العادي للرضيع قبل إتمام 6 أشهر إلا بتوجيه طبي.",
  },
  "lung-capacity-spo2": {
    basisEn:
      "Estimates predicted Forced Vital Capacity (FVC) and FEV1 using spirometric age, height, and sex regression equations modeled after NHANES III/GLI reference trends, paired with pulse-oximetry SpO2 oxygen saturation triage bands (≥95% normal, 92–94% borderline, <92% urgent clinical evaluation).",
    basisAr:
      "تقدر السعة الحيوية القسرية المتوقعة (FVC) وحجم الزفير في الثانية الأولى (FEV1) وفق معادلات مرجعية تعتمد على العمر والطول والجنس (بنمط NHANES III/GLI)، مقترنة بتصنيف قراءة تأكسج الدم (SpO2) للتنبيه المبكر لانخفاض الأكسجين.",
    references: [
      { source: "ATS / ERS (GLI)", standard: "Global Lung Function Initiative Spirometry Reference Equations" },
      { source: "NHANES III (Hankinson et al.)", standard: "Spirometric Reference Values for FVC and FEV1" },
      { source: "WHO / BTS", standard: "Pulse Oximetry & Target Oxygen Saturation Clinical Guidance" },
    ],
    verificationNoteEn: "Medical Disclaimer: Predicted spirometry values do not replace diagnostic pulmonary function testing. Seek urgent medical care if SpO2 drops below 92% or if you experience shortness of breath or chest pain.",
    verificationNoteAr: "تنبيه طبي: القيم المتوقعة استرشادية ولا تغني عن فحص كفاءة الرئة السريري (Spirometry). اطلب رعاية طبية عاجلة إذا هبطت نسبة الأكسجين (SpO2) دون 92% أو عند ضيق التنفس أو ألم الصدر.",
  },
  "cardiovascular-risk-cholesterol": {
    basisEn:
      "Computes Castelli I (Total/HDL), Castelli II (LDL/HDL), TG/HDL, Non-HDL cholesterol, Remnant Cholesterol (Total − HDL − LDL), Atherogenic Index of Plasma (AIP = log₁₀(TG/HDL) in mmol/L), and a Friedewald LDL cross-check (when TG < 400 mg/dL) benchmarked against AHA/ACC and ESC prevention targets.",
    basisAr:
      "تحسب نسب كاستيللي الأولى والثانية (الكلي/HDL، الضار/HDL)، والدهون الثلاثية/HDL، والكوليسترول غير النافع (Non-HDL)، والكوليسترول المتبقي (Remnant)، ومؤشر تصلب الشرايين في البلازما (AIP)، مع تحقق Friedewald من LDL (عند TG < 400) وفق أطر AHA/ACC وESC.",
    references: [
      { source: "ACC / AHA", standard: "Guideline on the Management of Blood Cholesterol & ASCVD Risk" },
      { source: "ESC / EAS", standard: "Dyslipidaemias & Cardiovascular Disease Prevention Guidelines" },
    ],
    verificationNoteEn: "Medical Disclaimer: This screening tool provides an educational estimate and does not replace formal Pooled Cohort/SCORE2 risk evaluation or physician-prescribed lipid therapy.",
    verificationNoteAr: "تنبيه طبي: هذا التقييم تثقيفي ولا يغني عن فحص الطبيب المعتمد (SCORE2 / Pooled Cohort) أو قرار بدء علاج الكوليسترول.",
  },
  "heart-rate-recovery-score": {
    basisEn:
      "Assesses autonomic cardiac vagal tone using post-exercise Heart Rate Recovery at 1 minute (HRR-1: peak HR minus HR at 60 s) and 2 minutes (HRR-2), benchmarked against clinical thresholds (Cole et al.: ≤12 bpm at 1 min signals elevated cardiovascular risk; ≥30 bpm indicates strong conditioning).",
    basisAr:
      "تقيّم كفاءة الجهاز العصبي اللاإرادي للقلب عبر معدل هبوط النبض بعد الدقيقة الأولى (HRR-1) والثانية (HRR-2) من انتهاء التمرين، وفق العتبات السريرية المنشورة (Cole et al.: انخفاض ≤12 نبضة في الدقيقة الأولى يشير إلى ارتفاع الخطر، بينما ≥30 يدل على لياقة عالية).",
    references: [
      { source: "Cole et al. (NEJM, 1999)", standard: "Heart-Rate Recovery Immediately After Exercise as a Predictor of Mortality" },
      { source: "AHA / ACSM", standard: "Exercise Standards for Testing and Training" },
    ],
    verificationNoteEn: "Medical Disclaimer: HRR interpretation depends on exercise intensity, hydration, medications (e.g. beta-blockers), and cool-down posture. Consult a cardiologist if recovery stays ≤12 bpm repeatedly.",
    verificationNoteAr: "تنبيه طبي: يتأثر هبوط النبض بشدة التمرين والترطيب وبعض الأدوية (مثل حاصرات بيتا). راجع طبيب القلب إذا تكرر هبوط النبض بمعدل ≤12 نبضة بعد دقيقة واحدة.",
  },
  "respiratory-rate-breathing-pace": {
    basisEn:
      "Classifies resting respiratory rate (breaths per minute) against adult clinical norms (12–20 bpm normal; <12 bradypnea; >20 tachypnea) and pediatric age bands, while generating paced breathing timelines (4-7-8, Box 4-4-4-4, Coherent 5.5 bpm, and Physiological Sigh) to optimize heart-rate variability and vagal recovery.",
    basisAr:
      "تصنف معدل التنفس أثناء الراحة (نفس/دقيقة) وفق النطاقات السريرية للبالغين (12–20 طبيعي) والأطفال، مع توليد خطط تنفس موقوتة (4-7-8، التنفس المربع، المتناغم 5.5 نفس/دقيقة، والتنهد الفسيولوجي) لدعم تهدئة الأعصاب وتحسين تباين ضربات القلب.",
    references: [
      { source: "Cleveland Clinic / NHS", standard: "Normal Respiratory Rate Ranges by Age Group" },
      { source: "Zaccaro et al. (Frontiers in Human Neuroscience)", standard: "Slow Breathing & Heart Rate Variability Mechanisms" },
    ],
    verificationNoteEn: "Medical Disclaimer: Stop paced breathing immediately if you feel dizzy or lightheaded. Seek medical attention for persistent resting breathing rate above 24 bpm, below 10 bpm, or labored breathing.",
    verificationNoteAr: "تنبيه طبي: أوقف تمارين التنفس فوراً عند الشعور بدوار أو خفة رأس. راجع الطبيب إذا استمر معدل التنفس في الراحة أعلى من 24 أو أقل من 10 أنفاس في الدقيقة أو صاحبه ضيق تنفس.",
  },
  "a1c-blood-sugar-converter": {
    basisEn:
      "Uses the ADAG study linear regression equation endorsed by the American Diabetes Association (ADA): eAG (mg/dL) = 28.7 × HbA1c (%) − 46.7, with SI conversion mmol/L = mg/dL ÷ 18.0182 and IFCC reporting mmol/mol = 10.929 × (HbA1c − 2.15).",
    basisAr:
      "تعتمد على معادلة دراسة ADAG المعتمدة من الجمعية الأمريكية للسكري (ADA): متوسط الجلوكوز (mg/dL) = 28.7 × التراكمي − 46.7، مع التحويل بين mg/dL و mmol/L ومعيار IFCC (mmol/mol).",
    references: [
      { source: "ADA Standards of Care", standard: "A1C & Estimated Average Glucose (ADAG Formula)" },
      { source: "IFCC / NGSP", standard: "Standardized HbA1c DCCT (%) to IFCC (mmol/mol) Conversion" },
    ],
    verificationNoteEn: "Medical Disclaimer: HbA1c can be affected by anemia, hemoglobinopathies, pregnancy, or kidney disease. Always confirm diabetes diagnosis and treatment targets with your physician.",
    verificationNoteAr: "تنبيه طبي: قد تتأثر قراءة A1C بفقر الدم أو الحمل أو أمراض الكلى أو اعتلالات الهيموغلوبين؛ لا تعتمد على المحول وحده للتشخيص أو تعديل العلاج دون استشارة الطبيب.",
  },
  "diabetes-risk-basal-insulin": {
    basisEn:
      "Scores Type 2 diabetes screening risk across age, BMI, sex-specific waist circumference, family history, blood pressure, and physical activity (modeled on FINDRISC/ADA risk factors), alongside educational weight-based basal insulin starting reference ranges (0.1–0.2 units/kg/day).",
    basisAr:
      "تحسب درجة خطر الإصابة بالسكري من النوع الثاني وفق عوامل FINDRISC وADA (العمر، مؤشر الكتلة، محيط الخصر، التاريخ العائلي، ضغط الدم والنشاط)، مع عرض نطاق تثقيفي للجرعة القاعدية الأولية (0.1–0.2 وحدة/كجم/يوم).",
    references: [
      { source: "ADA Standards of Care", standard: "Pharmacologic Approaches to Glycemic Treatment — Basal Insulin Initiation" },
      { source: "FINDRISC / IDF", standard: "Finnish Diabetes Risk Score Screening Criteria" },
    ],
    verificationNoteEn: "Strict Medical Warning: Basal insulin estimates are strictly educational. NEVER start, stop, or adjust insulin doses on your own—incorrect dosing can cause life-threatening hypoglycemia. Consult a prescribing physician.",
    verificationNoteAr: "تنبيه طبي مشدد: تقدير جرعة الإنسولين القاعدي لغرض التثقيف فقط. يُحظر تماماً بدء أو إيقاف أو تعديل جرعة الإنسولين ذاتياً لأن الخطأ قد يسبب هبوط سكر خطير؛ القرار حصراً للطبيب المختص.",
  },
  "egfr-kidney-function": {
    basisEn:
      "Implements the official 2021 CKD-EPI race-free Creatinine equation: eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^(−1.200) × 0.9938^Age × (1.012 if female), classifying chronic kidney disease stages G1–G5 alongside optional urine ACR (A1–A3) per KDIGO guidelines.",
    basisAr:
      "تطبق معادلة CKD-EPI 2021 الرسمية (الخالية من عامل العرق) لحساب معدل الترشيح الكبيبي (eGFR) بوحدة mg/dL أو µmol/L، وتحديد مراحل كفاءة الكلى (G1–G5) وفئات الزلال البولي (A1–A3) وفق معايير KDIGO.",
    references: [
      { source: "NKF / ASN (Inker et al., NEJM 2021)", standard: "2021 CKD-EPI Creatinine Equation (Race-Free)" },
      { source: "KDIGO 2024", standard: "Clinical Practice Guideline for Evaluation and Management of CKD" },
    ],
    verificationNoteEn: "Medical Disclaimer: eGFR estimates may be less accurate in pregnancy, acute kidney injury, amputees, or extreme muscle mass. Seek prompt nephrology care if eGFR is below 30 mL/min/1.73m² or drops rapidly.",
    verificationNoteAr: "تنبيه طبي: قد تقل دقة تقدير eGFR في حالات الحمل أو القصور الكلوي الحاد أو الكتلة العضلية غير المعتادة. راجع طبيب الكلى بشكل عاجل إذا انخفض المعدل دون 30 أو تراجع بشكل متسارع.",
  },
  "homa-ir-insulin-resistance": {
    basisEn:
      "Evaluates fasting insulin sensitivity using Homeostatic Model Assessment: HOMA-IR = (Fasting Glucose mg/dL × Fasting Insulin µU/mL) ÷ 405, QUICKI = 1 ÷ (log₁₀(Insulin) + log₁₀(Glucose)), and HOMA-β beta-cell function index.",
    basisAr:
      "تقيّم حساسية ومقاومة الإنسولين الصائم عبر معادلة HOMA-IR = (السكر الصائم mg/dL × الإنسولين الصائم µU/mL) ÷ 405، ومؤشر QUICKI وتقدير نشاط خلايا بيتا (HOMA-β).",
    references: [
      { source: "Matthews et al. (Diabetologia, 1985)", standard: "Homeostasis Model Assessment (HOMA-IR & HOMA-β)" },
      { source: "Katz et al. (JCEM, 2000)", standard: "Quantitative Insulin Sensitivity Check Index (QUICKI)" },
    ],
    verificationNoteEn: "Medical Disclaimer: Valid fasting (8–12 hours) is required for accurate results. HOMA-IR is a screening tool and should be interpreted alongside HbA1c, lipid profile, and clinical history by a physician.",
    verificationNoteAr: "تنبيه طبي: يتطلب التحليل صياماً صحيحاً (8–12 ساعة) لدقة النتيجة. هذا المؤشر استرشادي ويجب تفسيره مع السكر التراكمي والدهون والتاريخ الطبي لدى الطبيب.",
  },
  "sleep-debt-quality-index": {
    basisEn:
      "Accumulates nightly sleep deficit relative to adult targets (7–9 hrs/night per AASM/NSF) over the tracked window, estimates gradual recovery nights (+1.5 hrs extra/night cap to protect circadian rhythm), and scores sleep quality across awakenings, daytime fatigue, late caffeine, and pre-sleep bright light.",
    basisAr:
      "تحسب عجز النوم الليلي المتراكم مقارنة باحتياج البالغين (7–9 ساعات وفق AASM/NSF)، وتقدر ليالي التعافي التدريجي الآمن دون إرباك الساعة البيولوجية، مع تقييم جودة النوم عبر الاستيقاظ الليلي والإرهاق والكافيين والشاشات.",
    references: [
      { source: "AASM / Sleep Research Society", standard: "Recommended Amount of Sleep for a Healthy Adult (7–9 Hours)" },
      { source: "National Sleep Foundation", standard: "Sleep Debt Recovery & Sleep Hygiene Indicators" },
    ],
    verificationNoteEn: "Wellness Note: Persistent insomnia, loud snoring, or daytime microsleeps may indicate sleep apnea or another sleep disorder; consult a sleep specialist.",
    verificationNoteAr: "تنبيه صحي: إذا استمر الأرق المزمن أو الشخير العالي أو النعاس الشديد نهاراً، يُنصح بمراجعة طبيب مختص في اضطرابات النوم.",
  },
  "stress-level-wellness-score": {
    basisEn:
      "Provides a structured perceived-stress and recovery-resilience index modeled on lifestyle load domains (work/financial stressors, sleep disruption, somatic symptoms) offset by protective buffers (aerobic exercise, social support, and daily quiet recovery).",
    basisAr:
      "تقدم مؤشراً منظماً للتوتر والمرونة النفسية مستنداً إلى عوامل نمط الحياة (ضغوط العمل والحياة، اضطراب النوم، والأعراض الجسدية) مقابل عوامل الحماية (الرياضة، الدعم الاجتماعي، والاسترخاء اليومي).",
    references: [
      { source: "APA (American Psychological Association)", standard: "Stress Effects on the Body & Evidence-Based Coping Strategies" },
      { source: "Cohen et al. (PSS Framework)", standard: "Perceived Stress Appraisal & Recovery Buffers" },
    ],
    verificationNoteEn: "Wellness Note: This tool is educational and does not diagnose anxiety, depression, or endocrine conditions. Seek professional mental-health care if distress interferes with daily life.",
    verificationNoteAr: "تنبيه صحي: هذا التقييم تثقيفي ولا يُعد تشخيصاً للقلق أو الاكتئاب أو اضطرابات الغدد؛ اطلب دعماً نفسياً متخصصاً إذا أثر التوتر على حياتك اليومية.",
  },
  "smoking-quit-recovery-cost": {
    basisEn:
      "Compounds projected cigarette expenditures across 1–10 years with annual price inflation, computes clinical pack-years (packs/day × years), cites the Shaw et al. BMJ life-time heuristic (~11 min/cigarette), and displays the WHO/CDC biological recovery timeline from 20 minutes through 15 years smoke-free.",
    basisAr:
      "تحسب التكلفة المالية التراكمية للتدخين خلال 1–10 سنوات مع التضخم السعري، ومؤشر التعرض الطبي (علبة-سنة)، والوقت التقديري المستعاد من العمر (~11 دقيقة/سيجارة)، مقترنة بالجدول الزمني لتعافي الجسم وفق WHO وCDC.",
    references: [
      { source: "WHO / CDC", standard: "Health Benefits of Quitting Smoking Over Time (20 min to 15 years)" },
      { source: "Shaw et al. (BMJ, 2000)", standard: "Time for a Smoke? One Cigarette Reduces Your Life by 11 Minutes" },
    ],
    verificationNoteEn: "Medical Note: Combining behavioral counseling with physician-guided nicotine replacement or cessation medication significantly increases long-term quit success rates.",
    verificationNoteAr: "تنبيه طبي: الجمع بين الدعم السلوكي واستشارة الطبيب (مثل بدائل النيكوتين أو علاجات الإقلاع) يضاعف فرص النجاح المستدام في الإقلاع عن التدخين.",
  },
  "burnout-fatigue-risk": {
    basisEn:
      "Screens occupational burnout and digital fatigue across WHO ICD-11 conceptual dimensions (exhaustion, mental detachment/cynicism, workload hours) plus daily screen exposure, sleep deficit, and break frequency.",
    basisAr:
      "تقيّم مخاطر الاحتراق الوظيفي والإرهاق الرقمي وفق الأبعاد المعتمدة في WHO ICD-11 (الإرهاق، فتور الدافعية، وضغط ساعات العمل) مع احتساب عبء الشاشات ونقص النوم وغياب الاستراحات.",
    references: [
      { source: "WHO (ICD-11)", standard: "Burn-out as an Occupational Phenomenon (QD85)" },
      { source: "AAO (American Academy of Ophthalmology)", standard: "20-20-20 Rule for Digital Eye Strain" },
    ],
    verificationNoteEn: "Wellness Note: This self-check supports workplace balance and rest planning; speak with a healthcare or mental-health professional if exhaustion persists despite rest.",
    verificationNoteAr: "تنبيه صحي: هذه الأداة للتوعية وتنظيم الراحة؛ راجع مختصاً صحياً أو نفسياً إذا استمر الإرهاق الشديد رغم أخذ فترات راحة كافية.",
  },
  "one-rep-max": {
    basisEn:
      "Averages the Epley equation 1RM = W × (1 + Reps ÷ 30) and the Brzycki equation 1RM = W × 36 ÷ (37 − Reps) to estimate maximal single-rep force, then maps your current load percentage and generates progressive warm-up and working-zone tables (40%–100% 1RM).",
    basisAr:
      "تدمج متوسط معادلتي Epley وBrzycki لتقدير أقصى وزن لتكرار واحد (1RM)، وتُظهر نسبة حملك الحالي ومناطق التدريب وجدول الإحماء التدريجي من 40% حتى 100%.",
    references: [
      { source: "NSCA Essentials of Strength Training", standard: "1RM Prediction Equations & %1RM Training Load Chart" },
      { source: "Epley (1985) / Brzycki (1993)", standard: "Submaximal Repetition-to-1RM Estimation Models" },
    ],
    verificationNoteEn: "Safety Note: Prediction accuracy is highest between 2 and 10 reps. Never attempt true 1RM testing without spotters and progressive warm-up sets.",
    verificationNoteAr: "تنبيه سلامة: تكون المعادلات أدق بين 2 و10 تكرارات. تجنب اختبار الوزن الأقصى الفعلي دون مساندة (Spotter) وتسلسل إحماء كافٍ.",
  },
  "strength-warmup-calculator": {
    basisEn:
      "Derives target working weight and estimated 1RM from body-weight strength ratios standardized by exercise (Bench, Squat, Deadlift, Overhead Press, Barbell Row), biological sex, and training experience, then builds a 5-stage progressive warm-up ramp starting from the empty 20 kg (45 lb) bar and calculates symmetric Olympic barbell plates per side.",
    basisAr:
      "تحسب وزن العمل المناسب وأقصى وزن مقدر (1RM) بناءً على نسبة القوة لوزن الجسم لكل تمرين أساسي والجنس والمستوى التدريبي، مع توليد جدول سلم إحماء من 5 مراحل بدءاً من البار الفارغ وتوزيع الأقراص لكل جانب.",
    references: [
      { source: "NSCA / ACSM Resistance Guidelines", standard: "Progressive Warm-up Ramping & Multi-Joint Exercise Standards" },
      { source: "ExRx / Lon Kilgore Strength Standards", standard: "Bodyweight-Relative Strength Ratios by Sex & Training Age" },
    ],
    verificationNoteEn: "Form First: If bar speed slows sharply or lumbar/shoulder posture degrades, reduce weight by 5–10% and prioritize technical control.",
    verificationNoteAr: "الأداء أولاً: إذا تباطأت سرعة البار أو اختل وضع الظهر أو الكتفين، خفّض الوزن 5–10% مع الحفاظ على المدى الحركي السليم.",
  },
  "dumbbell-weight-calculator": {
    basisEn:
      "Scales bilateral barbell force factors to independent unilateral dumbbell loading (~35%–42% per hand relative to total barbell ratios, adjusted for stabilization demand), snaps recommendations to standard commercial gym increments (2 kg / 2.5 kg / 5 lb steps), and assigns NSCA repetition and rest ranges for strength, hypertrophy, or endurance.",
    basisAr:
      "تضبط نسبة القوة الفردية لكل يد في تمارين الدمبل مع مراعاة متطلبات التوازن العصبي، وتقرّب النتيجة لأقرب زوج دمبل متاح في الصالات (كل 2/2.5 كجم أو 5 أرطال)، مع تحديد التكرارات والراحة وفق توصيات NSCA.",
    references: [
      { source: "NSCA Resistance Training Goals", standard: "Repetition & Rest Assignments (Strength vs Hypertrophy vs Endurance)" },
      { source: "ACSM", standard: "Progressive Resistance Training Guidelines for Adults" },
    ],
    verificationNoteEn: "Target leaving 1–2 repetitions in reserve (RIR) with controlled eccentric lowering; adjust by one increment if you exceed or miss the rep bracket.",
    verificationNoteAr: "استهدف إنهاء المجموعة مع ترك 1–2 تكرار احتياطياً بتحكم كامل؛ وزِد أو أنقص الوزن خطوة واحدة إذا تجاوزت أو قصرت عن نطاق التكرارات.",
  },
  "body-measurements-tracker": {
    basisEn:
      "Computes absolute delta and percentage change between baseline and current circumferences across 5 anthropometric landmarks (chest, waist, hips, arm, thigh), alongside clinical Waist-to-Height Ratio (WHtR, NICE threshold <0.50), Waist-to-Hip Ratio (WHO abdominal risk), and Chest-to-Waist aesthetic taper.",
    basisAr:
      "تحسب مقدار ونسبة التغير المئوية عبر 5 قياسات جسمية (الصدر، الخصر، الأرداف، الذراع، الفخذ)، إلى جانب نسبة الخصر للطول (WHtR وفق NICE < 0.50) ونسبة الخصر للأرداف (WHO) وتناسق الصدر للخصر.",
    references: [
      { source: "NICE Guidelines (2022)", standard: "Waist-to-Height Ratio (<0.50) Central Adiposity Classification" },
      { source: "WHO Anthropometry", standard: "Waist Circumference & Waist-Hip Ratio Clinical Cut-offs" },
    ],
    verificationNoteEn: "Measure in the morning before eating, keeping the tape horizontal and snug without compressing the skin.",
    verificationNoteAr: "قِس المحيطات صباحاً قبل الأكل مع إبقاء شريط القياس أفقياً ملامساً للجلد دون ضغط، وفي نفس الموضع كل أسبوعين.",
  },
  "training-volume-progressive-overload": {
    basisEn:
      "Computes mechanical tonnage Load = Working Weight × Reps × Sets per session and per week, benchmarks weekly hard sets against Schoenfeld et al. dose-response hypertrophy zones (10–20 sets/muscle/week), and projects a 6-week progressive overload microcycle (+2.5% weekly load / rep progression) with a Week 6 recovery deload.",
    basisAr:
      "تحسب حجم الحمل الميكانيكي للجلسة والأسبوع (الوزن × التكرارات × المجموعات)، وتقارن المجموعات الأسبوعية بالمدى العلمي للبناء العضلي (10–20 مجموعة)، مع تخطيط زيادة تدريجية +2.5% وأسبوع استشفاء في الأسبوع السادس.",
    references: [
      { source: "Schoenfeld et al. (2017)", standard: "Dose-Response Relationship Between Weekly Resistance Training Volume & Muscle Hypertrophy" },
      { source: "NSCA Periodization", standard: "Microcycle Progressive Overload & Planned Deload Weeks" },
    ],
    verificationNoteEn: "Advance weight by 2.5%–5% only after completing all target sets and reps cleanly across two consecutive sessions.",
    verificationNoteAr: "لا ترفع الوزن (+2.5% إلى 5%) إلا بعد إتمام جميع المجموعات والتكرارات بأداء نظيف في جلستين متتاليتين.",
  },
  "visual-acuity-snellen": {
    basisEn:
      "Applies standard physiological optics where normal 20/20 (6/6) Snellen optotypes subtend a total visual angle of 5 arcminutes (1 arcminute stroke width MAR) at the test distance. Computes MAR = ((LetterHeight_mm ÷ Distance_mm) × 3437.75) ÷ 5, Decimal Acuity = 1 ÷ MAR, and clinical LogMAR = log10(MAR), aligned with WHO ICD-11 vision thresholds.",
    basisAr:
      "تعتمد على قوانين البصريات الفيزيولوجية القياسية لمخطط سنيلين (حيث يشغل الحرف الطبيعي 5 دقائق قوسية بعرض خط MAR = 1 دقيقة قوسية عند مسافة الفحص)، وتحسب الدرجة العشرية ومعيار LogMAR وتصنيف منظمة الصحة العالمية ICD-11 لحدة البصر.",
    references: [
      { source: "WHO ICD-11 Visual Impairment", standard: "Snellen & LogMAR Clinical Acuity Categories" },
      { source: "ETDRS / Bailey-Lovie Standard", standard: "Logarithmic Minimum Angle of Resolution (LogMAR) Chart Protocol" },
    ],
    verificationNoteEn: "Medical Disclaimer: Home distance readings are influenced by screen brightness, glare, and posture. Consult an optometrist or ophthalmologist for an accurate refraction and retinal exam.",
    verificationNoteAr: "تنبيه طبي: تتأثر قراءة الفحص المنزلي بالإضاءة وسطوع الشاشة. هذه الأداة توعوية ولا تغني عن فحص قياس النظر وقاع العين لدى طبيب العيون أو أخصائي البصريات.",
  },
  "grip-bone-density-posture": {
    basisEn:
      "Benchmarks handgrip strength against EWGSOP2 European sarcopenia cut-offs (<27 kg men, <16 kg women) and age-adjusted median trajectories, screens osteoporosis risk factors, and estimates cervical spine axial forces across 0°–60° forward head tilt using the Hansraj biomechanical neck-load curve.",
    basisAr:
      "تقيس قوة القبضة وفق حدود معيار EWGSOP2 الأوروبي لضعف الكتلة العضلية (<27 كجم للرجال، <16 كجم للنساء)، وتدمج عوامل خطر هشاشة العظام مع نموذج Hansraj الميكانيكي الحيوي لحساب الضغط الواقع على فقرات الرقبة بين 0° و60°.",
    references: [
      { source: "EWGSOP2 (Cruz-Jentoft et al.)", standard: "Handgrip Strength Sarcopenia Thresholds (<27 kg M / <16 kg F)" },
      { source: "Hansraj (2014) Surgical Technology", standard: "Assessment of Stresses in the Cervical Spine Caused by Posture" },
    ],
    verificationNoteEn: "Medical Disclaimer: Screening scores do not replace a formal DEXA bone mineral density scan or clinical orthopedic diagnosis. Seek medical advice if experiencing neck radiculopathy or fragility fractures.",
    verificationNoteAr: "تنبيه طبي: هذا التقييم لا يغني عن أشعة كثافة العظام (DEXA) أو التشخيص السريري لدى طبيب العظام، خاصة عند وجود آلام مزمنة بالرقبة أو تاريخ كسور.",
  },
  "allergy-dental-score": {
    basisEn:
      "Combines outdoor pollen exposure duration and indoor relative humidity thresholds (keeping indoor RH between 30%–50% limits dust mites and mold spores per EPA guidelines) with American Dental Association (ADA) preventive oral hygiene scoring (2× daily fluoride brushing, daily interdental flossing, and 6-month dental prophylaxis).",
    basisAr:
      "تجمع بين تقييم التعرض لحبوب اللقاح ونطاق الرطوبة المنزلية المثالي للوقاية من العث والعفن (30%–50% وفق EPA) مع نقاط العناية الفموية الوقائية المعتمدة من جمعية طب الأسنان الأمريكية (ADA).",
    references: [
      { source: "U.S. EPA Indoor Air Quality", standard: "Maintaining 30%–50% Indoor Relative Humidity for Allergen Control" },
      { source: "American Dental Association (ADA)", standard: "Twice-Daily Brushing, Daily Interdental Cleaning & 6-Month Recalls" },
    ],
    verificationNoteEn: "Medical Disclaimer: Severe allergic wheezing, facial swelling, toothache, or bleeding gums require direct medical or dental evaluation rather than self-scoring alone.",
    verificationNoteAr: "تنبيه طبي: وجود ضيق تنفس تحسسي، ألم أسنان حاد، أو نزيف مستمر باللثة يتطلب مراجعة طبيب الحساسية أو طبيب الأسنان مباشرة.",
  },
  "medical-tourism-longevity-budget": {
    basisEn:
      "Aggregates out-of-pocket procedure price benchmarks across JCI-accredited medical tourism hubs (Turkey, Thailand, India, UAE, Mexico, Germany vs US baseline), adds travel/accommodation outlays and a 12% post-care contingency reserve, and allocates annual preventive longevity screening tiers across laboratory, dental, ophthalmic, and bone diagnostics.",
    basisAr:
      "تجمع متوسطات الأسعار المرجعية للإجراءات الطبية والأسنان عبر وجهات السياحة العلاجية المعتمدة، مع إضافة تكلفة الطيران والإقامة واحتياطي المتابعة بنسبة 12%، ومقارنة خطط ميزانية الفحوصات الوقائية السنوية وطول العمر.",
    references: [
      { source: "Joint Commission International (JCI)", standard: "Accredited International Hospital Quality & Safety Benchmarks" },
      { source: "USPSTF Preventive Screening Guide", standard: "Age-Appropriate Annual Cardiometabolic, Bone & Vision Screening" },
    ],
    verificationNoteEn: "Medical & Financial Disclaimer: Procedure estimates vary widely by hospital tier, implant brand, anesthesia, and complications. Always verify JCI accreditation, surgeon credentials, and postoperative follow-up plans before booking travel.",
    verificationNoteAr: "تنبيه طبي ومالي: تختلف التكاليف الفعلية حسب المستشفى ونوع المواد الطبية وخبرة الجراح. تأكد دائماً من الاعتماد الدولي للمركز (JCI) وخطة المتابعة بعد العودة قبل السفر.",
  },
  "body-adiposity-index": {
    basisEn:
      "Computes Bergman's Body Adiposity Index BAI = (Hip cm ÷ Height m^1.5) − 18 to estimate body fat percentage without weighing scale data, paired with Krakauer's A Body Shape Index (ABSI) to evaluate central adiposity.",
    basisAr:
      "تحسب مؤشر السمنة الجسدي (BAI) وفق معادلة Bergman من محيط الورك والطول دون ميزان، مقترناً بمؤشر شكل الجسم (ABSI) لتقييم تراكم دهون البطن.",
    references: [
      { source: "Bergman et al. (2011), Obesity", standard: "A Better Index of Body Adiposity (BAI)" },
      { source: "Krakauer & Krakauer (2012), PLOS ONE", standard: "A New Body Shape Index (ABSI) Predicts Mortality Hazard" },
    ],
    verificationNoteEn: "BAI estimates vary slightly across ethnicities and athletic builds; combine with waist circumference or DEXA for precision.",
    verificationNoteAr: "قد تتأثر تقديرات BAI بالبنية العضلية والعرق؛ يُنصح بمقارنتها بمحيط الخصر أو فحص DEXA عند الحاجة لدقة طبية.",
  },
  "bmi-body-fat": {
    basisEn:
      "Evaluates the World Health Organization (WHO) 8-category BMI classification (<16.0 Severe Thinness through ≥40.0 Obese Class III), paired with healthy weight range, Ponderal Index cross-check, and optional Waist-to-Height Ratio (WHtR) to distinguish muscular athletes from excess fat.",
    basisAr:
      "تطبق تصنيف منظمة الصحة العالمية ذي الفئات الثماني (من النحافة الشديدة <16 حتى السمنة المفرطة ≥40) مع نطاق الوزن الصحي ومؤشر بوندرال ونسبة الخصر للطول لتمييز الرياضيين.",
    references: [
      { source: "WHO", standard: "BMI Classification — 8 Adult Nutritional Categories" },
      { source: "NICE Guidelines (2022)", standard: "Waist-to-Height Ratio (<0.50) Central Fat Screening" },
    ],
    verificationNoteEn: "If your BMI is ≥25 but WHtR is under 0.50, high lean muscle mass may explain the elevated reading.",
    verificationNoteAr: "إذا كان مؤشر BMI أعلى من 25 مع نسبة خصر للطول أقل من 0.50، فقد يعكس ذلك كتلة عضلية مرتفعة.",
  },
  "ideal-body-weight": {
    basisEn:
      "Compares four established medical ideal body weight formulas — Devine (1974), Robinson (1983), Miller (1983), and Hamwi (1964) — with ±10% frame-size adjustments and healthy BMI midpoint (21.7) benchmark.",
    basisAr:
      "تقارن أربع معادلات طبية معتمدة للوزن المثالي: ديفين (1974)، روبنسون (1983)، ميلر (1983)، وهاموي (1964) مع تعديل حجم الهيكل العظمي (±10%) ونطاق BMI الصحي.",
    references: [
      { source: "Devine (1974) / Robinson (1983)", standard: "Clinical Ideal Body Weight Dosing Equations" },
      { source: "Miller (1983) / Hamwi (1964)", standard: "Comparative Adult Reference Weight Tables" },
    ],
    verificationNoteEn: "All four equations were developed as clinical baselines; focus on the healthy BMI range and body composition rather than one exact kilogram.",
    verificationNoteAr: "تمثل المعادلات الأربع خطوطاً إرشادية مرجعية؛ والتركيز الأصح هو على النطاق الصحي ونسبة الدهون والعضل.",
  },
  "navy-body-fat": {
    basisEn:
      "Implements the US Navy Hodgdon-Beckett logarithmic circumference equation to estimate body fat %, fat mass, lean body mass, Fat-Free Mass Index (FFMI), and ACE fitness classification for men and women.",
    basisAr:
      "تطبق معادلة البحرية الأمريكية اللوغاريتمية (Hodgdon-Beckett) لحساب نسبة الدهون ووزن الدهون والكتلة العضلية الصافية ومؤشر FFMI وفئات لياقة المجلس الأمريكي للرياضة (ACE).",
    references: [
      { source: "U.S. Naval Health Research Center", standard: "Hodgdon & Beckett Circumference Body Fat Prediction Equations" },
      { source: "ACE Fitness", standard: "Essential, Athlete, Fitness, Average, and Obese Body Fat Norms" },
    ],
    verificationNoteEn: "Keep measuring tape snug and level without compressing the skin; measure waist at navel level for men and narrowest point for women.",
    verificationNoteAr: "ثبّت شريط القياس أفقياً دون ضغط على الجلد؛ قس الخصر عند السرة للرجال وعند أضيق منطقة للنساء.",
  },
  "jet-lag-recovery": {
    basisEn:
      "Models circadian phase shifting using empirical adaptation rates of approximately 1.0 hour/day after eastward travel and 1.5 hours/day after westward travel, producing a phased sleep, light-exposure, and caffeine-cutoff schedule.",
    basisAr:
      "تُنمذج تأقلم الساعة البيولوجية باستخدام معدلات تكيف تقريبية تبلغ 1.0 ساعة/يوم عند السفر شرقًا و1.5 ساعة/يوم عند السفر غربًا مع جدول متدرج للنوم والتعرض للضوء والحد من الكافيين.",
    references: [
      { source: "AASM / CDC", standard: "Circadian Rhythm Phase-Shifting & Travel Fatigue Guidelines" },
    ],
    verificationNoteEn: "Individual recovery varies by age, chronotype, flight timing, and light exposure; bright morning light (east) or evening light (west) speeds adjustment.",
    verificationNoteAr: "تختلف سرعة التعافي حسب العمر ونمط النوم وتوقيت الرحلة؛ والتعرض المنتظم للضوء الطبيعي يسرع التكيف.",
  },
  "golden-ratio-phi": {
    basisEn:
      "Uses the exact algebraic constant φ = (1 + √5) ÷ 2 ≈ 1.6180339887 to subdivide a total span or scale from either the major or minor segment, verifying A ÷ B = (A + B) ÷ A = φ, plus a Fibonacci-adjacent modular typography scale.",
    basisAr:
      "تستخدم الثابت الرياضي الدقيق للنسبة الذهبية φ = (1 + √5) ÷ 2 ≈ 1.6180339887 لتقسيم الطول الكلي أو استخراج الأجزاء من القسم الأكبر أو الأصغر مع سلم قياسات تصميمي وطباعي متدرج.",
    references: [
      { source: "Euclid — Elements (Book VI)", standard: "Extreme and Mean Ratio (Golden Section φ)" },
    ],
    verificationNoteEn: "In digital interfaces, rounding computed pixel sizes to the nearest 0.5 px or integer improves crisp rendering across displays.",
    verificationNoteAr: "في التصميم الرقمي، يُفضل تقريب القيم الناتجة لأقرب عدد صحيح لضمان وضوح الحواف والخطوط على الشاشات.",
  },
  "chmod-linux-permissions": {
    basisEn:
      "Implements IEEE Std 1003.1 (POSIX) file mode bitmasking where each octal digit sums Read (4) + Write (2) + Execute (1) for Owner, Group, and Others, plus optional special mode bits Setuid (4000), Setgid (2000), and Sticky (1000).",
    basisAr:
      "تطبق معيار IEEE Std 1003.1 (POSIX) لصلاحيات الملفات حيث يساوي كل رقم ثماني مجموع القراءة (4) والكتابة (2) والتشغيل (1) للمالك والمجموعة والعامة مع البتات الخاصة Setuid وSetgid وSticky.",
    references: [
      { source: "IEEE / POSIX.1-2017", standard: "chmod File Mode Creation & Bitmask Specification" },
      { source: "Linux man-pages", standard: "chmod(1) / stat(2) Permission Representation" },
    ],
    verificationNoteEn: "Avoid 777 permissions on production web servers or shared hosts to prevent unauthorized modifications.",
    verificationNoteAr: "تجنب استخدام الصلاحية 777 على الخوادم الإنتاجية لحماية الملفات من التعديل غير المصرح به.",
  },
  "fence-material-estimator": {
    basisEn:
      "Calculates fence bill of materials by dividing run length by post spacing (rounding up sections, Posts = Sections + 1), allocating 2–3 horizontal rails by height, spacing vertical pickets by width + gap, and assigning 1–2 concrete bags per post footing.",
    basisAr:
      "تحسب كميات السور بتقسيم الطول على المسافة بين الأعمدة (الأعمدة = المقاطع + 1)، وتحديد 2 إلى 3 عوارض حسب الارتفاع، وحساب الألواح وأكياس الخرسانة والمسامير لكل عمود.",
    references: [
      { source: "IRC / Wood Fence Standards", standard: "Residential Post Embedment & Rail Framing Practice" },
    ],
    verificationNoteEn: "Order 5–10% extra pickets and hardware to cover cuts, gates, warped boards, and slope transitions.",
    verificationNoteAr: "يُنصح بطلب 5–10% كمية إضافية لتعويض القص والبوابات والهدر.",
  },
  "bpm-delay-reverb": {
    basisEn:
      "Computes exact musical note durations from tempo using T(quarter) = 60,000 ÷ BPM (ms), dotted notes (× 1.5), triplets (× 2/3), LFO modulation rates (BPM ÷ 60 Hz), and tempo-synced reverb decay and 1/64 pre-delay.",
    basisAr:
      "تحسب أزمنة الإيقاعات الموسيقية الدقيقة من سرعة الإيقاع BPM باستخدام معادلة ربع النغمة = 60,000 ÷ BPM (مللي ثانية) مع الإيقاعات المنقوطة والثلاثية وترددات LFO وزمن الريفرْب.",
    references: [
      { source: "AES / Studio Acoustics", standard: "Tempo-Synced Delay & Reverb Time Standards" },
    ],
    verificationNoteEn: "Slightly shorter decay tails prevent muddy low-end buildup in fast, dense mixes.",
    verificationNoteAr: "تقليل زمن التلاشي قليلًا يساعد على وضوح التوزيع الموسيقي ومنع تداخل الترددات المنخفضة.",
  },
  "moon-phase-calculator": {
    basisEn:
      "Computes lunar phase angle and illuminated fraction from the mean synodic month (29.530588853 days) anchored to the J2000 reference New Moon epoch (2000-01-06 18:14 UTC) using Illumination = [1 − cos(2π·Age ÷ 29.5306)] ÷ 2.",
    basisAr:
      "تحسب طور القمر ونسبة الإضاءة من طول الشهر الاقتراني الوسطي (29.530588853 يوم) اعتمادًا على مرجع المحاق القياسي لعام 2000 باستخدام دالة جيب التمام الفلكية.",
    references: [
      { source: "Meeus — Astronomical Algorithms", standard: "Mean Synodic Month & Lunar Illumination Model" },
      { source: "NASA / USNO", standard: "Primary Lunar Phases Reference Ephemeris" },
    ],
    verificationNoteEn: "Mean synodic calculations are accurate within ~6–12 hours; exact crescent visibility depends on local horizon and altitude.",
    verificationNoteAr: "الحساب الوسطي دقيق ضمن هامش ساعات قليلة؛ بينما تعتمد رؤية الهلال الفعلية على الأفق والموقع المحلي.",
  },
  "gold-karat-melt-value": {
    basisEn:
      "Calculates exact fine gold mass using the international karat fraction (K ÷ 24), converts troy ounces (31.1034768 g) and tola (11.6638038 g) per ISO bullion conventions, and deducts optional dealer buyback spread to estimate net scrap payout.",
    basisAr:
      "تحسب وزن الذهب الخالص وفق نسبة العيار الدولية (K ÷ 24)، مع التحويل الدقيق للأونصة الذهبية (31.1034768 جم) والتولة (11.6638038 جم) وخصم هامش التاجر لتقدير صافي قيمة الصهر.",
    references: [
      { source: "LBMA", standard: "London Bullion Market Good Delivery Fineness & Troy Ounce Standards" },
      { source: "ISO 9202", standard: "Jewellery and Precious Metals — Fineness of Precious Metal Alloys" },
    ],
    verificationNoteEn: "Actual jewelry resale depends on assay purity verification, gemstones, brand value, and local refining fees.",
    verificationNoteAr: "تعتمد القيمة الفعلية عند البيع على فحص العيار ووزن الفصوص ومصنعية التاجر وتكاليف الصهر المحلية.",
  },
  "decibel-spl-distance": {
    basisEn:
      "Applies acoustic propagation attenuation L₂ = L₁ − k·log₁₀(r₂ ÷ r₁) (k = 20 outdoor free-field, 15 semi-reverberant, 10 line source) alongside OSHA (90 dBA / 8 h, 5 dB exchange rate) and NIOSH (85 dBA / 8 h, 3 dB exchange rate) safe exposure formulas.",
    basisAr:
      "تطبق قانون تلاشي الصوت مع المسافة L₂ = L₁ − k·log₁₀(r₂ ÷ r₁) مع حساب مدد التعرض اليومية الآمنة وفق معياري OSHA (90 dB / 8 ساعات) وNIOSH (85 dB / 8 ساعات).",
    references: [
      { source: "NIOSH / CDC", standard: "Criteria for a Recommended Standard — Occupational Noise Exposure" },
      { source: "OSHA 29 CFR 1910.95", standard: "Permissible Noise Exposure Limits" },
    ],
    verificationNoteEn: "Use a calibrated Class 1/2 sound level meter for workplace compliance; wind and barriers alter real attenuation.",
    verificationNoteAr: "للتحقق المهني يُنصح باستخدام جهاز قياس ديسيبل معاير؛ فالرياح والحواجز تؤثر على الانخفاض الفعلي للصوت.",
  },
  "flesch-readability-score": {
    basisEn:
      "Implements the Flesch Reading Ease index (206.835 − 1.015·ASL − 84.6·ASW), Flesch-Kincaid Grade Level (0.39·ASL + 11.8·ASW − 15.59), and Gunning Fog Index using automated syllable and sentence segmentation.",
    basisAr:
      "تطبق معادلات Flesch لسهولة القراءة وFlesch-Kincaid لمستوى الصف الدراسي ومؤشر Gunning Fog بالاعتماد على تقسيم الجمل وحساب عدد المقاطع الصوتية.",
    references: [
      { source: "Flesch (1948) / Kincaid (1975)", standard: "Standardized English Readability Formulas" },
      { source: "PlainLanguage.gov", standard: "Readability Scoring Benchmarks for Clear Communication" },
    ],
    verificationNoteEn: "Flesch-Kincaid was calibrated for English prose; treat scores on non-Latin scripts as approximate complexity indicators.",
    verificationNoteAr: "صُممت معادلة Flesch أساساً للنصوص الإنجليزية؛ لذا تُعد النتائج مع النصوص العربية مؤشرات تقريبية لكثافة الجمل فقط.",
  },
  "kinetic-energy-momentum": {
    basisEn:
      "Uses classical Newtonian mechanics with standard gravity g = 9.80665 m/s²: KE = ½mv², gravitational PE = mgh, linear momentum p = mv, conservation-of-energy impact speed √(v² + 2gh), and Coulomb friction braking distance d = v² ÷ (2μg).",
    basisAr:
      "تعتمد على ميكانيكا نيوتن الكلاسيكية بتسارع جاذبية قياسي g = 9.80665 م/ث² لحساب الطاقة الحركية KE = ½mv² وطاقة الوضع PE = mgh والزخم p = mv ومسافة التوقف d = v² ÷ (2μg).",
    references: [
      { source: "NIST / SI", standard: "Standard Acceleration of Gravity g = 9.80665 m/s²" },
      { source: "Classical Mechanics", standard: "Work-Energy Theorem & Conservation of Linear Momentum" },
    ],
    verificationNoteEn: "Neglects aerodynamic drag and driver reaction time when computing pure theoretical braking distance.",
    verificationNoteAr: "لا تشمل مسافة التوقف النظرية زمن رد فعل السائق أو مقاومة الهواء.",
  },
  "cbm-container-volume": {
    basisEn:
      "Computes exterior carton cubic volume CBM = (L × W × H ÷ 1,000,000) × Quantity, converts to cubic feet (× 35.3147), calculates IATA air volumetric weight (CBM × 167 kg), and benchmarks practical stowage against ISO 668 container interiors using an 85% stacking efficiency factor.",
    basisAr:
      "تحسب الحجم المكعب الخارجي للشحنات CBM = (الطول × العرض × الارتفاع ÷ 1,000,000) × العدد، وتقارنه بالوزن الحجمي الجوي وفق معيار IATA (1:167) والسعة الفعلية لحاويات الشحن القياسية ISO 668 بمعامل تعبئة عملي 85%.",
    references: [
      { source: "ISO 668", standard: "Series 1 Freight Containers — Classification & Internal Dimensions" },
      { source: "IATA Cargo", standard: "Volumetric Weight Calculation Standard (6,000 cm³/kg)" },
    ],
    verificationNoteEn: "Actual container loading depends on pallet dimensions, stackability limits, and port road-weight caps.",
    verificationNoteAr: "تعتمد التعبئة الفعلية على أبعاد المنصات وحدود التكديس وأقصى حمولة مسموحة للطرق والموانئ.",
  },
  "lumen-lux-lighting": {
    basisEn:
      "Applies the Lumen Method for indoor lighting design: Gross Lumens = (Floor Area × Target Lux) ÷ (UF × MF), referenced to EN 12464-1 / IES recommended illuminance levels with default utilization factor UF = 0.80 and maintenance factor MF = 0.80.",
    basisAr:
      "تطبق طريقة اللومن القياسية لتصميم الإضاءة الداخلية: اللومن الإجمالي = (المساحة × اللوكس المستهدف) ÷ (معامل الاستفادة × معامل الصيانة)، بالاستناد إلى مستويات EN 12464-1 وIES المعتمدة.",
    references: [
      { source: "EN 12464-1", standard: "Light and Lighting of Indoor Work Places" },
      { source: "IES Lighting Handbook", standard: "Lumen Method & Recommended Illuminance Targets" },
    ],
    verificationNoteEn: "Dark walls, high ceilings (>3.5 m), or narrow fixtures require higher gross lumens than standard rooms.",
    verificationNoteAr: "الجدران الداكنة أو الأسقف المرتفعة (>3.5 م) تتطلب قدراً أعلى من اللومن مقارنة بالغرف القياسية.",
  },
  "ideal-gas-law": {
    basisEn:
      "Solves the universal Ideal Gas Law PV = nRT using the exact SI molar gas constant R = 8.314462618 kPa·L/(mol·K) (CODATA 2018), alongside gas mass (n × MW), mass density (ρ = m ÷ V), and PV mechanical work term.",
    basisAr:
      "تحل معادلة الغاز المثالي PV = nRT باستخدام الثابت العام الدقيق R = 8.314462618 kPa·L/(mol·K) وفق توصيات CODATA، مع حساب كتلة الغاز وكثافته وطاقة الضغط-الحجم.",
    references: [
      { source: "CODATA / NIST", standard: "Exact Molar Gas Constant R = 8.314462618 J·mol⁻¹·K⁻¹" },
      { source: "IUPAC", standard: "Standard Temperature and Pressure (STP) Conventions" },
    ],
    verificationNoteEn: "Real gases deviate from ideal behavior at very high pressures or near condensation temperatures.",
    verificationNoteAr: "تنحرف الغازات الحقيقية عن السلوك المثالي عند الضغوط العالية جدًا أو درجات الحرارة القريبة من التكثيف.",
  },
  "ring-size-converter": {
    basisEn:
      "Maps inside finger diameter and circumference directly across ISO 8653 (European mm circumference), US/Canada linear scale US = (d − 11.63) ÷ 0.8128, UK/Australia alphabetical sizing, and Japanese/Chinese circumference offsets.",
    basisAr:
      "تربط القطر والمحيط الداخلي مباشرةً بمعيار ISO 8653 الأوروبي، والمقياس الأمريكي US = (d − 11.63) ÷ 0.8128، والمقياس البريطاني والأسترالي الأبجدي، والمقاسات اليابانية والصينية.",
    references: [
      { source: "ISO 8653", standard: "Jewellery — Ring Sizes — Definition, Measurement and Designation" },
      { source: "GIA / Jewelers Board", standard: "International Ring Size Conversion Reference" },
    ],
    verificationNoteEn: "Wide bands (>6 mm) fit tighter than thin bands; consider sizing up by 0.25–0.5 US size for comfort.",
    verificationNoteAr: "الخواتم العريضة (>6 مم) تكون أكثر إحكامًا؛ يُنصح أحيانًا بزيادة ربع إلى نصف مقاس للراحة.",
  },
  "bac-widmark-calculator": {
    basisEn:
      "Estimates Blood Alcohol Content using the classic Widmark pharmacokinetic equation: BAC (%) = [pure alcohol (g) ÷ (r × body weight (g))] × 100 − (β × elapsed hours), using standard ethanol density 0.789 g/mL, distribution factors r = 0.68 (male) / 0.55 (female), and average hepatic elimination rate β = 0.015% per hour.",
    basisAr:
      "تقدّر نسبة الكحول في الدم باستخدام معادلة Widmark الدوائية الكلاسيكية: BAC (%) = [الكحول النقي (جم) ÷ (r × وزن الجسم (جم))] × 100 − (β × الساعات)، بكثافة إيثانول 0.789 جم/مل ومعامل توزيع 0.68 للذكور و0.55 للإناث ومعدل تصفية وسطي 0.015% في الساعة.",
    references: [
      { source: "Widmark (1932) / NHTSA", standard: "Forensic Blood Alcohol Concentration Estimation Model" },
      { source: "NIAAA", standard: "Standard Drink Definition & Alcohol Metabolism Reference" },
    ],
    verificationNoteEn: "Individual absorption varies greatly with food, hydration, medications, and liver health — never drive after drinking based on an estimate.",
    verificationNoteAr: "يتفاوت الامتصاص والأيض بدرجة كبيرة حسب الطعام والأدوية وصحة الكبد؛ لا تقُد المركبة اعتماداً على أي تقدير حسابي.",
  },
  "molarity-dilution-calculator": {
    basisEn:
      "Applies conservation of moles for laboratory solution preparation: C₁V₁ = C₂V₂ for dilutions from stock solutions and M = m ÷ (MW × V) for preparing molar solutions from solid reagents using IUPAC atomic weights.",
    basisAr:
      "تطبق قانون حفظ عدد المولات في تحضير المحاليل المخبرية: C₁V₁ = C₂V₂ للتخفيف من محلول مركز، وM = m ÷ (MW × V) لتحضير المحاليل من المواد الصلبة وفق الأوزان الذرية لـ IUPAC.",
    references: [
      { source: "IUPAC", standard: "Compendium of Chemical Terminology — Molarity & Dilution" },
      { source: "NIST", standard: "Standard Reference Atomic Weights & Molar Masses" },
    ],
    verificationNoteEn: "Always add concentrated acid slowly to water (never water to acid) and wear appropriate lab PPE.",
    verificationNoteAr: "عند تخفيف الأحماض المركزة، يُضاف الحمض ببطء إلى الماء (وليس العكس) مع الالتزام بأدوات السلامة المخبرية.",
  },
  "heat-index-dew-point": {
    basisEn:
      "Combines the NOAA National Weather Service Rothfusz Heat Index regression, the Magnus-Tetens Dew Point approximation (a = 17.625, b = 243.04°C), and the NWS/Environment Canada Wind Chill index to derive apparent outdoor temperature and absolute humidity.",
    basisAr:
      "تجمع بين معادلة Rothfusz لمؤشر الحرارة من NOAA، وتقريب Magnus-Tetens لنقطة الندى، ومعادلة NWS/Environment Canada لبرودة الرياح لاستخلاص درجة الحرارة المحسوسة والرطوبة المطلقة.",
    references: [
      { source: "NOAA / NWS", standard: "Rothfusz Heat Index & Wind Chill Temperature Equations" },
      { source: "WMO", standard: "Magnus-Tetens Saturation Vapor Pressure & Dew Point Formula" },
    ],
    verificationNoteEn: "Shade conditions and light winds are assumed for Heat Index; direct sun can raise perceived stress by up to 8°C.",
    verificationNoteAr: "يفترض مؤشر الحرارة التواجد في الظل؛ وقد يزيد التعرض المباشر للشمس الإجهاد الحراري حتى نحو 8°C.",
  },
  "tire-size-comparison": {
    basisEn:
      "Computes ISO metric tire geometry directly from sidewall stamp markings: Sidewall = Width × (Aspect ÷ 100), Overall Diameter = Rim (in) × 25.4 + 2 × Sidewall, Circumference = π × D, and speedometer ratio scaling D₂ ÷ D₁ against the industry ±3% OEM diameter tolerance.",
    basisAr:
      "تحسب هندسة الإطارات المترية القياسية (ISO) مباشرةً من أبعاد الإطار: الجدار الجانبي = العرض × (النسبة ÷ 100)، والقطر الكلي = قطر الجنط × 25.4 + 2 × الجدار، وخطأ عداد السرعة وفق نسبة الأقطار مع معيار الأمان الصناعي ±3%.",
    references: [
      { source: "ISO 4000 / ETRTO", standard: "Passenger Car Tyres and Rims Metric Standards" },
      { source: "SAE J1263 / Tire & Rim Assoc.", standard: "Rolling Circumference & Speedometer Calibration" },
    ],
    verificationNoteEn: "Always confirm fender clearance, brake caliper fitment, load index, and speed rating with your vehicle manufacturer.",
    verificationNoteAr: "تحقق دائماً من خلوص الرفارف والفرامل ومؤشر الحمولة وتصنيف السرعة حسب توصية الشركة المصنعة للسيارة.",
  },
  "blood-pressure-map": {
    basisEn:
      "Classifies systolic/diastolic readings according to AHA/ACC clinical blood pressure stages and computes Mean Arterial Pressure MAP = DBP + (SBP − DBP) ÷ 3, Pulse Pressure PP = SBP − DBP, and Rate Pressure Product RPP = SBP × HR.",
    basisAr:
      "تصنف قراءات الضغط وفق إرشادات جمعية القلب الأمريكية (AHA/ACC)، وتحسب الضغط الشرياني الوسطي MAP = DBP + (SBP − DBP) ÷ 3، وضغط النبض PP = SBP − DBP، ومؤشر الجهد القلبي RPP.",
    references: [
      { source: "AHA / ACC", standard: "Clinical Practice Guideline for High Blood Pressure in Adults" },
      { source: "ESC / ESH", standard: "Arterial Pressure & Mean Arterial Pressure Reference" },
    ],
    verificationNoteEn: "Single readings do not diagnose hypertension; seek immediate care for readings above 180/120 mmHg.",
    verificationNoteAr: "القراءة الواحدة لا تكفي للتشخيص الطبي؛ يُرجى مراجعة الطوارئ فوراً إذا تجاوزت القراءة 180/120 mmHg.",
  },
  "resistor-color-code": {
    basisEn:
      "Implements the international IEC 60062 4-band axial resistor marking standard: R = (10·d₁ + d₂) × Multiplier ± Tolerance%, alongside Ohm's Law estimates for current (I = V ÷ R) and power dissipation (P = V² ÷ R) at 5V and 12V.",
    basisAr:
      "تطبق المعيار الدولي IEC 60062 للمقاومات ذات 4 نطاقات لونية: R = (10·d₁ + d₂) × المضاعف ± التسامح%، مع حساب التيار والقدرة وفق قانون أوم عند 5V و12V.",
    references: [
      { source: "IEC 60062", standard: "Marking Codes for Resistors and Capacitors" },
      { source: "IEEE / Ohm's Law", standard: "DC Resistance, Tolerance & Power Dissipation" },
    ],
    verificationNoteEn: "Always verify resistor wattage rating (¼W, ½W, 1W) before energizing a circuit.",
    verificationNoteAr: "تأكد دائماً من قدرة المقاومة بالواط (¼W أو ½W أو 1W) قبل توصيلها بالدائرة.",
  },
  "personal-loan-apr": {
    basisEn:
      "Amortizes fixed-payment installment loans and solves the exact Truth-in-Lending style Effective APR iteratively via bisection where PV(PMT, r, n) equals net cash proceeds received after origination fees.",
    basisAr:
      "تحسب إطفاء القرض الشخصي بدفعات ثابتة، وتستخرج معدل الفائدة الفعلي الحقيقي (APR) عبر البحث الثنائي بحيث تتساوى القيمة الحالية للأقساط مع صافي المبلغ المستلم بعد خصم الرسوم الإدارية.",
    references: [
      { source: "CFPB / Regulation Z", standard: "Annual Percentage Rate (APR) Truth in Lending Disclosure" },
      { source: "CFA Institute", standard: "Internal Rate of Return & Amortizing Loan Schedules" },
    ],
    verificationNoteEn: "Assumes fixed interest rate and timely monthly payments with no prepayment penalties.",
    verificationNoteAr: "تفترض ثبات معدل الفائدة وسداد الأقساط في موعدها دون غرامات سداد مبكر.",
  },
  "roman-numeral-converter": {
    basisEn:
      "Converts between base-10 integers (1–3,999) and standard Roman subtractive notation using ordered token pairs (M, CM, D, CD, C, XC, L, XL, X, IX, V, IV, I).",
    basisAr:
      "تحوّل بالاتجاهين بين الأعداد العشرية (1–3,999) والأرقام الرومانية القياسية باستخدام أزواج الطرح والجمع المعتمدة (M, CM, D, CD, C, XC, L, XL, X, IX, V, IV, I).",
    references: [
      { source: "ISO / Classical Standard", standard: "Standard Subtractive Roman Numeral Notation (1–3,999)" },
    ],
    verificationNoteEn: "Numbers above 3,999 traditionally require vinculum (overline) notation not used in standard ASCII text.",
    verificationNoteAr: "الأرقام الأكبر من 3,999 تتطلب تقليدياً شرطة علوية (Vinculum) غير متوفرة في الكتابة القياسية.",
  },
  "child-height-predictor": {
    basisEn:
      "Applies the clinical Tanner mid-parental target height equation — Boys: (Father + Mother + 13 cm) ÷ 2; Girls: (Father + Mother − 13 cm) ÷ 2 — with a ±8.5 cm genetic confidence band (~2 SD) and an approximate WHO/CDC percentage-of-adult-height cross-check.",
    basisAr:
      "تعتمد على معادلة تانر الطبية للطول المستهدف من الأبوين — للأولاد: (الأب + الأم + 13 سم) ÷ 2؛ وللبنات: (الأب + الأم − 13 سم) ÷ 2 — مع مدى وراثي ±8.5 سم ومقارنة تقديرية بنسبة النمو حسب العمر.",
    references: [
      { source: "Tanner et al.", standard: "Standards for Mid-Parental Target Height Prediction" },
      { source: "WHO / CDC", standard: "Child Growth Standards & Stature-for-Age Reference Curves" },
    ],
    verificationNoteEn: "Nutrition, sleep, endocrine health, and puberty timing strongly affect final stature; consult a pediatrician for growth concerns.",
    verificationNoteAr: "تؤثر التغذية والنوم والصحة الهرمونية وموعد البلوغ بشكل ملحوظ على الطول النهائي؛ استشر طبيب الأطفال عند وجود أي قلق.",
  },
  "savings-goal-calculator": {
    basisEn:
      "Solves the standard Time Value of Money (TVM) sinking-fund equation for periodic contribution PMT required to reach a target future value FV given initial balance P, effective monthly rate r, and term n months.",
    basisAr:
      "تحل معادلة القيمة الزمنية للنقود (TVM) العكسية لحساب الدفعة الشهرية الدورية اللازمة للوصول إلى هدف مالي مستقبلي محدد بمعلومية الرصيد الابتدائي والعائد المركب والمدة.",
    references: [
      { source: "CFA Institute", standard: "Time Value of Money — Sinking Fund & Future Value Equations" },
      { source: "IFRS / GAAP", standard: "Effective Annual Yield (APY) to Monthly Rate Conversion" },
    ],
    verificationNoteEn: "Projected balances assume constant yield rates and exclude taxes, inflation, or account fees.",
    verificationNoteAr: "تفترض النتائج ثبات معدل العائد ولا تشمل الضرائب أو التضخم أو رسوم الحسابات.",
  },
  "probability-odds-calculator": {
    basisEn:
      "Uses Kolmogorov probability axioms for independent events: joint P(A∩B) = P(A)P(B), union P(A∪B) = P(A)+P(B)−P(A∩B), complement P(A′) = 1−P(A), odds ratio P(A):(1−P(A)), and repeated-trial success P(≥1) = 1−(1−P(A))ⁿ.",
    basisAr:
      "تعتمد على مسلمات كولموغوروف للاحتمالات المستقلة: التقاطع P(A∩B) = P(A)×P(B)، والاتحاد P(A∪B) = P(A)+P(B)−P(A∩B)، والمكمل، ونسبة الأرجحية، واحتمال النجاح مرة واحدة على الأقل خلال N محاولة.",
    references: [
      { source: "NIST / e-Handbook", standard: "Engineering Statistics Handbook — Probability Laws for Independent Events" },
      { source: "Kolmogorov Axioms", standard: "Foundations of the Theory of Probability" },
    ],
    verificationNoteEn: "Joint and union formulas here assume events A and B are statistically independent.",
    verificationNoteAr: "تفترض معادلتا التقاطع والاتحاد أن الحدثين A وB مستقلان إحصائياً.",
  },
  "mulch-soil-landscape": {
    basisEn:
      "Computes cubic volume V = L × W × D × (1 + Waste%), converting to yd³ (×1.30795), ft³ (×35.3147), bag counts (liters ÷ bag size), and tonnage using typical loose bulk densities (mulch 400, compost 650, topsoil 1,250, gravel 1,520, sand 1,600, crushed stone 1,680 kg/m³).",
    basisAr:
      "تحسب الحجم المكعب V = الطول × العرض × العمق × (1 + الهالك%) مع التحويل إلى الياردة والقدم المكعبة وعدد الأكياس والوزن بالطن باستخدام الكثافة السائبة القياسية لكل مادة.",
    references: [
      { source: "ASTM / Landscape Standards", standard: "Typical Loose Bulk Density of Soil, Mulch & Aggregates" },
      { source: "SI / Imperial Conversion", standard: "1 m³ = 1.30795 yd³ = 35.3147 ft³ = 1,000 L" },
    ],
    verificationNoteEn: "Moisture content and compaction level can shift actual delivered weight by ±10–15%.",
    verificationNoteAr: "قد تؤثر نسبة الرطوبة ومستوى الدمك على الوزن الفعلي المورد بنسبة ±10–15%.",
  },
  "gcd-lcm-prime-factors": {
    basisEn:
      "Applies the classical Euclidean algorithm for Greatest Common Divisor (GCD), the product identity LCM(a,b) = |a×b| ÷ GCD(a,b), and trial-division prime factorization to compute divisor counts τ(n) = Π(eᵢ+1) and divisor sums σ(n).",
    basisAr:
      "تعتمد على خوارزمية إقليدس الكلاسيكية لحساب القاسم المشترك الأكبر (GCD)، والعلاقة LCM(a,b) = |a×b| ÷ GCD(a,b)، والتحليل الأولي لحساب عدد القواسم ومجموعها بدقة.",
    references: [
      { source: "NIST / DLMF", standard: "Elementary Number Theory — Euclidean Algorithm & Arithmetic Functions" },
      { source: "Euclid's Elements", standard: "Book VII — Greatest Common Measure & Prime Decomposition" },
    ],
    verificationNoteEn: "Supports up to 8 positive integers per run up to 999,999,999 each.",
    verificationNoteAr: "تدعم حتى 8 أعداد صحيحة موجبة في العملية الواحدة حتى قيمة 999,999,999 لكل عدد.",
  },
  "calories-burned-met": {
    basisEn:
      "Uses the Compendium of Physical Activities MET expenditure formula kcal = Duration(min) × (MET × 3.5 × Weight_kg) ÷ 200, dynamically computing speed-based locomotion MET via ACSM VO₂ equations or running distance energy (~1.036 × Weight × Distance_km), while separating active calories from resting baseline.",
    basisAr:
      "تعتمد على معادلة المكافئ الأيضي العالمية (MET) ومعادلات ACSM لاستهلاك الأكسجين عند تحديد المسافة والسرعة (أو ≈ 1.036 × الوزن × المسافة كم للجري)، مع فصل صافي سعرات النشاط عن حرق الراحة وحساب التراكم الشهري.",
    references: [
      { source: "Compendium of Physical Activities", standard: "2024 Adult Compendium MET Intensity Codes", url: "https://pacompendium.com" },
      { source: "ACSM", standard: "Metabolic Equations for Walking, Running & Cycling VO₂ / Energy Expenditure" },
    ],
    verificationNoteEn: "Actual calorie burn varies with body composition, terrain grade, ambient heat, and cardiovascular fitness.",
    verificationNoteAr: "يختلف الحرق الفعلي للسعرات حسب تكوين الجسم وانحدار الطريق ومستوى اللياقة الفردي.",
  },
  "roof-pitch-shingles": {
    basisEn:
      "Applies right-triangle trigonometry over run and rise-per-12 pitch ratios: Angle = arctan(Rise/12), Slope Multiplier = √(1 + (Rise/12)²). Roofing squares follow the standard 100 ft² unit with 3 bundles per square and 37 m² underlayment coverage per roll.",
    basisAr:
      "تطبق قوانين حساب المثلثات على نسبة الميل (ارتفاع لكل 12 وحدة): الزاوية = arctan(الارتفاع/12)، ومعامل الميل = √(1 + (الارتفاع/12)²)، مع اعتماد 3 رزم قرميد لكل مربع تسقيف (100 قدم²) و37 م² لكل لفة عزل.",
    references: [
      { source: "NRCA", standard: "National Roofing Contractors Association — Steep-Slope Estimating Standards" },
      { source: "IRC", standard: "International Residential Code — Roof Slope & Assembly Guidelines" },
    ],
    verificationNoteEn: "Complex hip/valley roofs require higher waste allowances (12–18%) than simple gable roofs.",
    verificationNoteAr: "تحتاج الأسقف المعقدة متعددة الميول إلى نسبة هالك أعلى (12–18%) مقارنة بالسقف الجمالوني البسيط.",
  },
  "auto-lease-vs-buy": {
    basisEn:
      "Compares lease total outlay (capitalized cost reduction, depreciation, money factor APR ÷ 2400 finance charges, and monthly tax) against financed purchase cash outlay minus remaining vehicle equity (resale value minus amortized loan balance) over the same term.",
    basisAr:
      "تقارن إجمالي مدفوعات الإيجار (الدفعة المقدمة + الإهلاك + رسوم التمويل بمعامل APR ÷ 2400 + الضريبة) مقابل إجمالي مدفوعات الشراء بالتمويل مخصوماً منها صافي الملكية المتبقية (قيمة إعادة البيع ناقص رصيد القرض المتبقي).",
    references: [
      { source: "Federal Reserve / CFPB", standard: "Consumer Guide to Vehicle Leasing vs. Financing" },
      { source: "CFA Institute", standard: "Amortizing Auto Loan & Effective Lease Cost Modeling" },
    ],
    verificationNoteEn: "Does not include insurance differences, excess-mileage penalties, or dealer acquisition/disposition fees.",
    verificationNoteAr: "لا تشمل فروقات التأمين أو غرامات تجاوز المسافة المقطوعة أو رسوم إصدار العقد لدى الوكيل.",
  },
  "ovulation-fertile-window": {
    basisEn:
      "Ovulation is estimated backward from the next expected cycle start using the luteal phase length (default 14 days, typical range 10–16 days). The 6-day fertile window spans five days prior to ovulation through ovulation day itself (O−5 to O), highlighted visually across an interactive monthly cycle calendar.",
    basisAr:
      "يُقدَّر يوم التبويض بالرجوع من موعد الدورة القادمة بمقدار طول المرحلة الأصفرية (14 يوماً افتراضياً، وتتراوح عادة بين 10 و16 يوماً). تمتد نافذة الخصوبة 6 أيام (من 5 أيام قبل التبويض حتى يوم التبويض نفسه) مع تمثيلها بصرياً على تقويم تفاعلي ملوّن.",
    references: [
      { source: "ACOG", standard: "Fertility Awareness & Ovulation Window Clinical Overview" },
      { source: "WHO", standard: "Reproductive Cycle & Luteal Phase Reference Standards" },
    ],
    verificationNoteEn: "Individual cycle regularity varies; consult a healthcare provider for family planning or medical guidance.",
    verificationNoteAr: "تختلف انتظامية الدورة من شخص لآخر؛ يُرجى استشارة طبيب مختص لأغراض التخطيط الأسري أو التقييم الطبي.",
  },
  "debt-payoff-snowball-avalanche": {
    basisEn:
      "Simulates month-by-month compounding interest (APR ÷ 12) across three debts while rolling freed minimum payments and extra cash into the next target debt. Compares Minimums Only, Snowball (lowest balance first), and Avalanche (highest APR first) on identical monthly budgets.",
    basisAr:
      "يحاكي السداد شهراً بشهر مع احتساب الفائدة الشهرية (معدل الفائدة السنوي ÷ 12) وترحيل الأقساط المحررة والمبلغ الإضافي نحو الدين التالي، مع مقارنة عادلة بين الحد الأدنى وكرة الثلج (الأقل رصيداً) والانهيار الجليدي (الأعلى فائدة).",
    references: [
      { source: "CFPB", standard: "Debt Repayment Strategies — Avalanche vs. Snowball Method" },
      { source: "CFA Institute", standard: "Amortization & Effective Monthly Interest Modeling" },
    ],
    verificationNoteEn: "Assumes fixed APRs and on-time payments without new charges, late fees, or promotional resets.",
    verificationNoteAr: "يفترض ثبات معدلات الفائدة والسداد المنتظم دون إضافة مشتريات جديدة أو رسوم تأخير.",
  },
  "zakat-nisab-calculator": {
    basisEn:
      "Computes annual 2.5% Zakat on net zakatable assets (cash, bank balances, 24k-equivalent gold, silver, liquid investments, and trade inventory minus immediate due liabilities) when net wealth meets or exceeds the chosen Nisab threshold (85 g pure gold or 595 g pure silver).",
    basisAr:
      "تحسب الزكاة السنوية بنسبة 2.5% من صافي الوعاء الزكوي (النقد والأرصدة والذهب والفضة والاستثمارات وعروض التجارة مطروحاً منها الديون المستحقة) عند بلوغ نصاب الذهب (85 جم ذهب خالص) أو نصاب الفضة (595 جم فضة خالصة).",
    references: [
      { source: "AAOIFI", standard: "Shari’ah Standard No. 35 — Zakah Computation Guidelines" },
      { source: "IFSB / OIC", standard: "International Fiqh Academy Nisab Weight Standards (85g Gold / 595g Silver)" },
    ],
    verificationNoteEn: "Zakat rules on jewelry, long-term retirement funds, and rental assets may vary by school of jurisprudence; consult a qualified scholar for edge cases.",
    verificationNoteAr: "قد تختلف تفاصيل زكاة الحلي وصناديق التقاعد والعقارات المؤجرة باختلاف المذاهب الفقهية؛ يُنصح بمراجعة مختص في الحالات الخاصة.",
  },
  "wcag-color-contrast": {
    basisEn:
      "Computed using the W3C WCAG 2.1 relative luminance formula over linearized sRGB channels (IEC 61966-2-1 threshold 0.04045) and contrast ratio (L₁ + 0.05) ÷ (L₂ + 0.05). Automatic color suggestions run binary search along lightness toward black or white to achieve the target AA/AAA ratio with minimal hue drift.",
    basisAr:
      "تُحسب نسبة التباين وفق معيار W3C WCAG 2.1 للسطوع النسبي عبر قنوات sRGB الخطية (عتبة IEC 61966-2-1 البالغة 0.04045) والصيغة (L₁ + 0.05) ÷ (L₂ + 0.05). يعتمد اقتراح اللون المتوافق تلقائياً على بحث ثنائي نحو الأسود أو الأبيض لتحقيق النسبة المطلوبة بأقل تغيير ممكن في درجه اللون.",
    references: [
      { source: "W3C", standard: "WCAG 2.1 — Contrast (Minimum 1.4.3 & Enhanced 1.4.6)", url: "https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html" },
      { source: "IEC", standard: "IEC 61966-2-1 sRGB Default Colour Space" },
    ],
    verificationNoteEn: "Pass/Fail thresholds reflect AA (4.5:1 normal, 3:1 large/UI) and AAA (7:1 normal, 4.5:1 large).",
    verificationNoteAr: "تستند حدود النجاح والرسوب إلى AA (4.5:1 للنص العادي و3:1 للكبير وعناصر الواجهة) وAAA (7:1 للنص العادي و4.5:1 للكبير).",
  },
  "daylight-solar-noon": {
    basisEn:
      "Solar declination and the Equation of Time follow the NOAA General Solar Position Equations (based on Spencer/Meeus trigonometric series). Sunrise and sunset adopt the standard 90.833° zenith angle to account for atmospheric refraction and solar disk radius.",
    basisAr:
      "يُحسب ميل الشمس ومعادلة الزمن وفق معادلات NOAA العامة لموقع الشمس (المستندة إلى متسلسلات سبنسر وميوس الفلكية)، بينما تعتمد لحظتا الشروق والغروب على زاوية سمت قياسية قدرها 90.833° لاحتساب الانكسار الجوي ونصف قطر قرص الشمس.",
    references: [
      { source: "NOAA", standard: "Global Monitoring Laboratory — General Solar Position Calculations", url: "https://gml.noaa.gov/grad/solcalc/solareqns.PDF" },
      { source: "Jean Meeus", standard: "Astronomical Algorithms (Solar Coordinates)" },
    ],
    verificationNoteEn: "Fasting window estimates use the 18° astronomical twilight depression angle; confirm local prayer schedules for religious observance.",
    verificationNoteAr: "تستخدم نافذة الصيام التقديرية زاوية الفجر الفلكي 18°؛ يرجى التحقق من التقاويم المحلية الرسمية للأغراض الدينية.",
  },
  "steel-pipe-profile-weight": {
    basisEn:
      "Mass is derived from exact hollow/profile cross-sectional area multiplied by piece length, quantity, and standard alloy bulk density (Carbon Steel 7,850 kg/m³, Stainless 304 7,930 kg/m³, Aluminum 6061 2,700 kg/m³, Copper 8,960 kg/m³, Brass 8,500 kg/m³).",
    basisAr:
      "يُحسب الوزن من حاصل ضرب مساحة المقطع العرضي الدقيقة للقطاع المجوف أو الزاوية في طول القطعة والعدد والكثافة القياسية للمعدن (الفولاذ الكربوني 7,850 كجم/م³، الستانلس 304 بـ 7,930، الألومنيوم 6061 بـ 2,700، النحاس 8,960، والنحاس الأصفر 8,500).",
    references: [
      { source: "ASTM / EN", standard: "ASTM A53 / EN 10219 Hollow Structural Sections" },
      { source: "ASM", standard: "Standard Metal & Alloy Density Reference Tables" },
    ],
    verificationNoteEn: "Actual mill weight may vary slightly due to manufacturing rolling tolerances and corner radii.",
    verificationNoteAr: "قد يختلف الوزن الفعلي طفيفاً وفق سماحات التصنيع واستدارة الزوايا في المصانع.",
  },
  "rebar-steel-weight": {
    basisEn:
      "Uses the standard reinforcing steel linear weight relationship W = D² ÷ 162 kg/m derived from circular area (πD²/4) and steel density of 7,850 kg/m³.",
    basisAr:
      "يعتمد على المعادلة الهندسية القياسية لحديد التسليح W = D² ÷ 162 كجم/متر المشتقة من مساحة الدائرة وكثافة الحديد البالغة 7,850 كجم/م³.",
    references: [
      { source: "ASTM / BS", standard: "ASTM A615 / BS 4449 Reinforcing Steel Bars" },
      { source: "ISO", standard: "ISO 6935 Steel for the Reinforcement of Concrete" },
    ],
    verificationNoteEn: "Verify exact nominal bar mass with local structural codes and mill test certificates.",
    verificationNoteAr: "يرجى مطابقة الوزن الاسمي للأسياخ مع الكود الإنشائي المحلي وشهادات المصنع.",
  },
  "ideal-bedtime-wakeup": {
    basisEn:
      "Schedules align sleep periods to 90-minute average ultradian NREM–REM sleep cycles plus typical sleep-onset latency (15 minutes), following established sleep hygiene recommendations.",
    basisAr:
      "تُرتَّب أوقات النوم واليقظة وفق متوسط دورات النوم الطبيعية (90 دقيقة لكل دورة تشمل النوم العميق وحركة العين السريعة) مضافاً إليها وقت الاستغراق المعتاد في النوم (15 دقيقة).",
    references: [
      { source: "NSF", standard: "National Sleep Foundation — Sleep Duration Recommendations" },
      { source: "AASM", standard: "American Academy of Sleep Medicine Sleep Architecture Guidelines" },
    ],
    verificationNoteEn: "Cycle length varies individually (70–110 min); adjust the cycle input for personal calibration.",
    verificationNoteAr: "تختلف مدة الدورة الفردية بين 70 و110 دقائق؛ يمكنك تعديلها لتناسب نمط نومك.",
  },
};

const BY_CATEGORY: Record<CategoryId, CalcMethodology> = {
  finance: {
    basisEn:
      "Calculations apply standard Time Value of Money (TVM), compound discounting, net present value, and amortizing annuity formulas consistent with institutional financial modeling.",
    basisAr:
      "تعتمد الحسابات على معادلات القيمة الزمنية للنقود (TVM) والفائدة المركبة وصافي القيمة الحالية والأقساط المتساوية وفق المعايير المالية المعتمدة عالمياً.",
    references: [
      { source: "CFA Institute", standard: "Quantitative Methods & Time Value of Money Standards" },
      { source: "IFRS / GAAP", standard: "Standard Effective Interest & Discounting Conventions" },
    ],
    verificationNoteEn: "Outputs are deterministic planning estimates and do not represent licensed financial or tax advice.",
    verificationNoteAr: "النتائج لأغراض التخطيط والتحليل المالي التعليمي ولا تُعد استشارة مالية أو ضريبية مرخصة.",
  },
  currency: {
    basisEn:
      "Conversions and position metrics use weighted-average cost basis, pip/lot sizing equations, and daily public reference exchange rates when connected (gracefully caching offline).",
    basisAr:
      "تعتمد التحويلات ومؤشرات التداول على المتوسط المرجح للتكلفة ومعادلات حجم العقد والنقطة، مع الاستناد إلى أسعار الصرف المرجعية اليومية عند توفر الاتصال.",
    references: [
      { source: "ECB / Public FX", standard: "Daily Reference Foreign Exchange Rates" },
      { source: "ISO 4217", standard: "International Currency Codes Standard" },
    ],
    verificationNoteEn: "Execution prices, spreads, and broker fees may differ from mid-market reference quotes.",
    verificationNoteAr: "قد تختلف أسعار التنفيذ الفعلية وفروقات الأسعار والعمولات عن السعر المرجعي الوسطي.",
  },
  ecommerce: {
    basisEn:
      "Profitability, ROAS, CAC, margin, and break-even metrics apply standard retail unit-economics formulas accounting for COGS, platform fees, refunds, and acquisition spend.",
    basisAr:
      "تستند مؤشرات الربحية وعائد الإعلانات وتكلفة الاستحواذ ونقطة التعادل إلى معادلات اقتصاديات الوحدة للتجارة الإلكترونية مع احتساب التكاليف والعمولات والمرتجعات.",
    references: [
      { source: "CFI", standard: "Unit Economics, Gross Margin & Break-Even Analysis" },
      { source: "IAB", standard: "Digital Advertising Measurement Guidelines" },
    ],
    verificationNoteEn: "Include payment processing fees, shipping, and tax adjustments for exact net payout checks.",
    verificationNoteAr: "يُنصح بإدراج رسوم بوابات الدفع والشحن والضرائب للحصول على صافي ربح مطابق تماماً.",
  },
  publishing: {
    basisEn:
      "Digital publishing calculators use standard ad-tech metrics (RPM, eCPM, CTR, Fill Rate, EPC) and industry revenue modeling conventions for web publishers and creators.",
    basisAr:
      "تعتمد أدوات الناشرين على مؤشرات تقنيات الإعلان القياسية (RPM وeCPM وCTR ونسبة الملء وEPC) وفق معايير قياس عوائد المواقع والمحتوى الرقمي.",
    references: [
      { source: "IAB / MRC", standard: "Digital Ad Impressions & Revenue Measurement Standards" },
      { source: "W3C", standard: "Open Web & Accessibility Technical Specifications" },
    ],
    verificationNoteEn: "Actual ad revenue varies by geography, seasonality, viewability, and advertiser auction demand.",
    verificationNoteAr: "تتفاوت العوائد الإعلانية الفعلية حسب الموقع الجغرافي والموسم وجودة الظهور وطلب المعلنين.",
  },
  health: {
    basisEn:
      "Biometric and wellness formulas draw from validated clinical and sports-science models (such as WHO BMI bands, Mifflin-St Jeor energy expenditure, and Karvonen heart-rate reserve zones).",
    basisAr:
      "تستند الحسابات الصحية والبدنية إلى نماذج علمية معتمدة مثل تصنيفات منظمة الصحة العالمية (WHO) ومعادلة Mifflin-St Jeor للطاقة ونطاقات النبض القلبية (Karvonen).",
    references: [
      { source: "WHO", standard: "World Health Organization — Global Health & Nutrition Guidelines" },
      { source: "AHA / ACSM", standard: "Physical Activity & Target Heart Rate Guidelines" },
    ],
    verificationNoteEn: "For educational and wellness planning only; consult a licensed physician for medical decisions.",
    verificationNoteAr: "مخصص للتخطيط الصحي والتثقيف العام فقط؛ استشر طبيباً مختصاً لأي قرار طبي.",
  },
  construction: {
    basisEn:
      "Material take-offs and structural estimates apply geometric surface/volume formulas combined with standard waste allowances and published material density constants.",
    basisAr:
      "تعتمد تقديرات مواد البناء والهندسة على المعادلات الهندسية للمساحات والحجوم مضافةً إليها نسب الهالك القياسية وثوابت كثافة المواد المعتمدة.",
    references: [
      { source: "ASTM / ISO", standard: "Construction Materials Density & Dimensional Standards" },
      { source: "ASHRAE", standard: "Standard Building Thermal & HVAC Sizing Conventions" },
    ],
    verificationNoteEn: "Always verify load-bearing, electrical, and code-sensitive specs with a licensed engineer.",
    verificationNoteAr: "تحقق دائماً من المواصفات الإنشائية والكهربائية الحساسة لدى مهندس مرخص.",
  },
  energy: {
    basisEn:
      "Electrical, solar PV, battery storage, and kWh estimates apply Ohm’s Law, DC/AC power-factor relationships, peak-sun-hour sizing, and efficiency derating factors.",
    basisAr:
      "تعتمد حاسبات الطاقة والكهرباء والألواح الشمسية على قانون أوم وعلاقات القدرة ومعامل القدرة وساعات الذروة الشمسية ومعاملات الفقد والكفاءة.",
    references: [
      { source: "IEC", standard: "IEC 60364 / IEC 61724 Electrical & PV System Standards" },
      { source: "NREL", standard: "Solar PV System Sizing & Performance Conventions" },
    ],
    verificationNoteEn: "Follow local electrical codes and breaker/conductor ampacity tables during installation.",
    verificationNoteAr: "التزم بأكواد الكهرباء المحلية وجداول تحمل القواطع والكابلات عند التنفيذ الفعلي.",
  },
  tech: {
    basisEn:
      "Bandwidth, storage, throughput, charging, and cloud sizing models convert strictly between SI decimal (10³) and IEC binary (1024) units with configurable protocol overhead.",
    basisAr:
      "تلتزم حاسبات التقنية والسحابة وسرعة التحميل بالتحويل الدقيق بين الوحدات العشرية (SI) والثنائية (IEC) مع احتساب كفاءة الشبكة وبروتوكولات النقل.",
    references: [
      { source: "IEC / IEEE", standard: "IEC 80000-13 Binary/Decimal Prefixes & Network Units" },
      { source: "RFC / ITU", standard: "Data Throughput & Video Bitrate Estimation Conventions" },
    ],
    verificationNoteEn: "Real-world transfer speeds and battery charge times vary with thermal limits and congestion.",
    verificationNoteAr: "تتأثر السرعات وأوقات الشحن الفعلية بحرارة الأجهزة وازدحام الشبكة وكفاءة الشاحن.",
  },
  scientific: {
    basisEn:
      "Scientific and mathematical tools compute deterministic floating-point expressions adhering to standard algebraic, trigonometric, statistical, and SI unit conversion definitions.",
    basisAr:
      "تنفذ الأدوات العلمية والرياضية عمليات دقيقة وفق التعريفات القياسية للجبر والمثلثات والإحصاء وتحويلات النظام الدولي للوحدات (SI).",
    references: [
      { source: "NIST", standard: "SI Units & Physical Constants Reference" },
      { source: "IEEE 754", standard: "Standard for Floating-Point Arithmetic" },
    ],
    verificationNoteEn: "High-order rounding is displayed cleanly for readability while preserving full internal precision.",
    verificationNoteAr: "يُعرض التقريب بشكل مناسب للقراءة مع الحفاظ على الدقة الرقمية الكاملة داخلياً.",
  },
  travel: {
    basisEn:
      "Distance, luggage, aviation, fuel, and trip cost calculations use great-circle Haversine geometry, standard airline linear-dimension limits, and direct unit conversions.",
    basisAr:
      "تعتمد حاسبات السفر والطيران على هندسة الدائرة العظمى (Haversine) ومعايير الأبعاد الخطية لشركات الطيران والتحويلات القياسية للمسافة والوقود.",
    references: [
      { source: "IATA", standard: "Cabin Baggage & Excess Weight Reference Guidelines" },
      { source: "ICAO", standard: "Aviation Distance & Standard Atmospheric Conventions" },
    ],
    verificationNoteEn: "Carrier baggage limits, fuel surcharges, and visa policies vary by airline and route.",
    verificationNoteAr: "قد تختلف سياسات الأمتعة والرسوم والتأشيرات حسب شركة الطيران ووجهة السفر.",
  },
  datetime: {
    basisEn:
      "Calendar, timezone, business-day, and duration calculations follow the proleptic Gregorian calendar, ISO 8601 week/date conventions, and UTC offset arithmetic.",
    basisAr:
      "تلتزم حاسبات الوقت والتاريخ بالتقويم الميلادي القياسي ومعايير ISO 8601 للأسابيع والتواريخ وفروقات التوقيت العالمية (UTC).",
    references: [
      { source: "ISO 8601", standard: "International Date & Time Representation Standard" },
      { source: "IANA", standard: "Time Zone Database (tzdata) Offset Conventions" },
    ],
    verificationNoteEn: "Verify seasonal Daylight Saving Time transitions for future international meetings.",
    verificationNoteAr: "تحقق من مواعيد التوقيت الصيفي والشتوي عند تنسيق الاجتماعات الدولية المستقبلية.",
  },
  education: {
    basisEn:
      "Academic GPA, weighted grade, study scheduling, and spaced-revision tools apply standard weighted arithmetic means and memory-retention spacing intervals.",
    basisAr:
      "تعتمد أدوات التعليم والمعدل التراكمي وجداول المراجعة المتباعدة على المتوسط الحسابي المرجح وفترات التكرار المتباعد لتعزيز التذكر.",
    references: [
      { source: "NCES / ECTS", standard: "Standard 4.0/5.0 GPA & Weighted Credit Conventions" },
      { source: "Cognitive Science", standard: "Spaced Repetition Scheduling Principles" },
    ],
    verificationNoteEn: "Institutions may apply unique rounding or pass/fail weighting policies.",
    verificationNoteAr: "قد تطبق بعض الجامعات والمدارس قواعد تقريب أو أوزان خاصة للمواد.",
  },
  practical: {
    basisEn:
      "Everyday measurement, kitchen, discount, split-bill, and sizing utilities rely on verified conversion factors and transparent step-by-step arithmetic executed locally.",
    basisAr:
      "تعتمد أدوات الحياة اليومية والخصومات والقياسات والمطبخ على معاملات تحويل قياسية ومعادلات حسابية شفافة تُنفذ محلياً داخل متصفحك.",
    references: [
      { source: "NIST", standard: "Handbook 44 — Weights & Measures Conversion Tables" },
      { source: "ISO", standard: "ISO 80000 Quantities and Units Standards" },
    ],
    verificationNoteEn: "Check manufacturer sizing charts when comparing international apparel or cookware.",
    verificationNoteAr: "يُنصح بمراجعة جداول القياسات الخاصة بكل علامة تجارية عند التسوق الدولي.",
  },
  trending: {
    basisEn:
      "High-demand planning calculators combine compound growth, appliance kWh energy accounting, and behavioral habit-savings models using transparent assumptions.",
    basisAr:
      "تجمع الحاسبات الشائعة بين نماذج التراكم المالي وحساب استهلاك الأجهزة الكهربائية (kWh) ووفورات العادات اليومية بافتراضات واضحة وقابلة للتخصيص.",
    references: [
      { source: "U.S. DOE / IEA", standard: "Residential Appliance Energy Consumption Formulas" },
      { source: "CFA Institute", standard: "Compound Opportunity Cost & Savings Equations" },
    ],
    verificationNoteEn: "Customize local utility tariffs, rates, and horizons to match real-world conditions.",
    verificationNoteAr: "قم بتعديل تعرفة الكهرباء المحلية أو المعدلات والمدة الزمنية لتطابق واقعك.",
  },
};

export function getCalcMethodology(slug: string, category: CategoryId, locale: LocaleCode) {
  const m = SLUG_SPECIFIC[slug] || BY_CATEGORY[category];
  return {
    basis: locale === "ar" ? m.basisAr : m.basisEn,
    verificationNote: locale === "ar" ? m.verificationNoteAr : m.verificationNoteEn,
    references: m.references,
  };
}

export function getSchemaApplicationCategory(category: CategoryId): string {
  switch (category) {
    case "finance":
    case "currency":
      return "FinanceApplication";
    case "health":
      return "HealthApplication";
    case "education":
      return "EducationalApplication";
    case "travel":
      return "TravelApplication";
    case "ecommerce":
    case "publishing":
      return "BusinessApplication";
    default:
      return "UtilitiesApplication";
  }
}
