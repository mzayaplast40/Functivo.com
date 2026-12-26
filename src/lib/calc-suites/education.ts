import { type CalculatorDefinition, fmt, num, pct, safeDiv } from "@/lib/calc-suites/types";

function letterFromPct(score: number): string {
  if (score >= 93) return "A";
  if (score >= 90) return "A-";
  if (score >= 87) return "B+";
  if (score >= 83) return "B";
  if (score >= 80) return "B-";
  if (score >= 77) return "C+";
  if (score >= 73) return "C";
  if (score >= 70) return "C-";
  if (score >= 67) return "D+";
  if (score >= 60) return "D";
  return "F";
}

function standingFromGpa4(gpa: number): string {
  if (gpa >= 3.85) return "Summa Cum Laude";
  if (gpa >= 3.65) return "Magna Cum Laude";
  if (gpa >= 3.5) return "Dean's List";
  if (gpa >= 3.0) return "Good Standing";
  if (gpa >= 2.0) return "Satisfactory";
  return "Academic Warning";
}

function formatMinSec(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "—";
  const rounded = Math.round(totalSeconds);
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export const EDUCATION_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "gpa-calculator",
    category: "education",
    name: "Semester & Cumulative GPA Calculator",
    nameAr: "حاسبة المعدل الفصلي والتراكمي GPA",
    description:
      "Calculate your semester and cumulative GPA on a 4.0 scale from earned credits, quality points, and prior academic record with global conversions.",
    descriptionAr:
      "احسب معدلك الفصلي والتراكمي على مقياس 4.0 مع تحويله تلقائياً إلى أنظمة 5.0 و10.0 والنسبة المئوية والتقدير الأكاديمي.",
    formula: "GPA = (Prior GPA × Prior Credits + Σ Credit × Grade Point) / Total Credits",
    fields: [
      { key: "priorGpa", label: "Previous Cumulative GPA (0–4.0)", labelAr: "المعدل التراكمي السابق (0–4.0)", defaultValue: 3.45, step: "0.01", min: 0, max: 4 },
      { key: "priorCredits", label: "Completed Credits Before Term", labelAr: "الساعات المنجزة سابقاً", defaultValue: 45, min: 0 },
      { key: "termCreditsA", label: "A-Grade Credits (4.0)", labelAr: "ساعات بتقدير A (4.0)", defaultValue: 6, min: 0 },
      { key: "termCreditsB", label: "B-Grade Credits (3.0)", labelAr: "ساعات بتقدير B (3.0)", defaultValue: 6, min: 0 },
      { key: "termCreditsC", label: "C-Grade Credits (2.0)", labelAr: "ساعات بتقدير C (2.0)", defaultValue: 3, min: 0 },
      { key: "termCreditsD", label: "D-Grade Credits (1.0)", labelAr: "ساعات بتقدير D (1.0)", defaultValue: 0, min: 0 },
    ],
    examples: [
      {
        slug: "deans-list-term",
        title: "15-Credit Semester (3.45 Prior GPA)",
        titleAr: "فصل 15 ساعة مع معدل سابق 3.45",
        summary: "Shows how strong current-semester grades lift cumulative GPA.",
        summaryAr: "توضيح أثر تفوق الفصل الحالي على رفع المعدل التراكمي.",
        inputs: { priorGpa: 3.45, priorCredits: 45, termCreditsA: 6, termCreditsB: 6, termCreditsC: 3, termCreditsD: 0 },
      },
    ],
    compute: (v, locale) => {
      const priorGpa = Math.min(4, Math.max(0, num(v.priorGpa, 3.45)));
      const priorCredits = Math.max(0, num(v.priorCredits, 45));
      const cA = Math.max(0, num(v.termCreditsA, 6));
      const cB = Math.max(0, num(v.termCreditsB, 6));
      const cC = Math.max(0, num(v.termCreditsC, 3));
      const cD = Math.max(0, num(v.termCreditsD, 0));

      const termCredits = cA + cB + cC + cD;
      const termPoints = cA * 4 + cB * 3 + cC * 2 + cD * 1;
      const semesterGpa = safeDiv(termPoints, termCredits);
      const totalCredits = priorCredits + termCredits;
      const totalPoints = priorGpa * priorCredits + termPoints;
      const cumulativeGpa = safeDiv(totalPoints, totalCredits);
      const delta = cumulativeGpa - priorGpa;

      const rows = [
        ["4.0 Scale (US)", fmt(cumulativeGpa, locale, 2), standingFromGpa4(cumulativeGpa)],
        ["5.0 Scale (Saudi)", fmt((cumulativeGpa / 4) * 5, locale, 2), cumulativeGpa >= 3.6 ? "Excellent" : "Very Good"],
        ["10.0 Scale (CGPA)", fmt((cumulativeGpa / 4) * 10, locale, 2), `${fmt((cumulativeGpa / 4) * 100, locale, 1)}%`],
        ["Percentage (Approx.)", `${fmt((cumulativeGpa / 4) * 100, locale, 1)}%`, letterFromPct((cumulativeGpa / 4) * 100)],
      ];

      return {
        metrics: [
          { label: "Cumulative GPA (4.0)", value: fmt(cumulativeGpa, locale, 2), highlight: true },
          { label: "Semester GPA (4.0)", value: fmt(semesterGpa, locale, 2) },
          { label: "GPA Change", value: `${delta >= 0 ? "+" : ""}${fmt(delta, locale, 3)}` },
          { label: "Total Credits", value: fmt(totalCredits, locale, 0) },
          { label: "Quality Points", value: fmt(totalPoints, locale, 1) },
          { label: "Academic Standing", value: standingFromGpa4(cumulativeGpa) },
        ],
        breakdown: [
          { label: "A Credits (4.0)", value: cA * 4, color: "#10b981" },
          { label: "B Credits (3.0)", value: cB * 3, color: "#0ea5e9" },
          { label: "C Credits (2.0)", value: cC * 2, color: "#d97706" },
          { label: "D Credits (1.0)", value: cD * 1, color: "#ef4444" },
        ],
        schedule: {
          headers: ["Scale", "Converted", "Status"],
          rows,
        },
      };
    },
  },
  {
    slug: "weighted-grade-final",
    category: "education",
    name: "Final Exam & Weighted Grade Calculator",
    nameAr: "حاسبة درجة الاختبار النهائي المطلوبة",
    description:
      "Find the exact final exam score needed to achieve your desired course grade based on current standing and final exam weight.",
    descriptionAr:
      "اعرف الدرجة الدقيقة المطلوبة في الاختبار النهائي لتحقيق تقديرك المستهدف حسب معدلك الحالي ووزن النهائي.",
    formula: "Required = [Target − Current × (1 − w)] / w",
    fields: [
      { key: "currentGrade", label: "Current Course Grade (%)", labelAr: "درجتك الحالية (%)", defaultValue: 84, step: "0.5", min: 0, max: 120 },
      { key: "finalWeight", label: "Final Exam Weight (%)", labelAr: "وزن الاختبار النهائي (%)", defaultValue: 35, step: "1", min: 1, max: 100 },
      { key: "targetGrade", label: "Desired Final Grade (%)", labelAr: "التقدير المستهدف (%)", defaultValue: 90, step: "0.5", min: 0, max: 100 },
    ],
    examples: [
      {
        slug: "aiming-for-90",
        title: "84% Current → 90% Target (35% Final)",
        titleAr: "معدل حالي 84% وهدف 90% (وزن النهائي 35%)",
        summary: "Requires 101.1% on the final exam without extra credit.",
        summaryAr: "يوضح الدرجة اللازمة وما إذا كان الهدف ممكناً بدون درجات إضافية.",
        inputs: { currentGrade: 84, finalWeight: 35, targetGrade: 90 },
      },
      {
        slug: "secure-b-plus",
        title: "82% Current → 85% Target (30% Final)",
        titleAr: "معدل حالي 82% وهدف 85% (وزن النهائي 30%)",
        summary: "Scoring 92% on the final secures the 85% target.",
        summaryAr: "تحتاج 92% في النهائي للوصول إلى معدل 85%.",
        inputs: { currentGrade: 82, finalWeight: 30, targetGrade: 85 },
      },
    ],
    compute: (v, locale) => {
      const current = Math.max(0, num(v.currentGrade, 84));
      const wPct = Math.min(100, Math.max(1, num(v.finalWeight, 35)));
      const target = Math.max(0, num(v.targetGrade, 90));
      const w = wPct / 100;

      const required = (target - current * (1 - w)) / w;
      const maxPossible = current * (1 - w) + 100 * w;
      const minPossible = current * (1 - w);

      let feasibility = "Achievable";
      if (required > 100) feasibility = "Needs Extra Credit";
      else if (required <= 0) feasibility = "Already Secured";
      else if (required >= 95) feasibility = "Very Challenging";

      const targets = [60, 70, 80, 85, 90, 95];
      const rows = targets.map((t) => {
        const req = (t - current * (1 - w)) / w;
        return [
          `${t}% (${letterFromPct(t)})`,
          `${fmt(req, locale, 1)}%`,
          req > 100 ? "Extra Credit" : req <= 0 ? "Secured" : "Possible",
        ];
      });

      return {
        metrics: [
          { label: "Required Final Score", value: `${fmt(required, locale, 1)}%`, highlight: true },
          { label: "Feasibility Status", value: feasibility },
          { label: "Max Possible Grade", value: `${fmt(maxPossible, locale, 1)}% (${letterFromPct(maxPossible)})` },
          { label: "Min Possible Grade", value: `${fmt(minPossible, locale, 1)}% (${letterFromPct(minPossible)})` },
          { label: "Coursework Weight", value: pct(100 - wPct, locale, 0) },
        ],
        breakdown: [
          { label: "Completed Work", value: 100 - wPct, color: "#0ea5e9" },
          { label: "Final Exam Weight", value: wPct, color: "#d97706" },
        ],
        schedule: {
          headers: ["Target", "Needed on Final", "Status"],
          rows,
        },
      };
    },
  },
  {
    slug: "reading-speed-time",
    category: "education",
    name: "Reading Time & Words-Per-Minute Estimator",
    nameAr: "حاسبة وقت القراءة وسرعة الكلمات بالدقيقة",
    description:
      "Estimate silent reading, academic study, and speaking time for books, articles, and presentations based on word count and pace.",
    descriptionAr:
      "احسب الوقت المطلوب لقراءة المقالات والكتب أو إلقاء العروض التقديمية حسب عدد الكلمات وسرعة القراءة.",
    formula: "Time (min) = Word Count / Reading Speed (WPM)",
    fields: [
      { key: "wordCount", label: "Total Word Count", labelAr: "إجمالي عدد الكلمات", defaultValue: 3500, min: 10 },
      {
        key: "readingPace",
        label: "Reading / Speaking Mode",
        labelAr: "نمط القراءة أو الإلقاء",
        type: "select",
        defaultValue: "average",
        options: [
          { value: "aloud", label: "Presentation / Aloud (130 WPM)", labelAr: "إلقاء وعرض تقديمي (130 كلمة/د)" },
          { value: "academic", label: "Deep Study / Academic (175 WPM)", labelAr: "مذاكرة عميقة (175 كلمة/د)" },
          { value: "average", label: "Average Adult Reader (238 WPM)", labelAr: "قراءة عادية (238 كلمة/د)" },
          { value: "fast", label: "Fast Reader (350 WPM)", labelAr: "قراءة سريعة (350 كلمة/د)" },
          { value: "skim", label: "Skimming / Scanning (500 WPM)", labelAr: "تصفح سريع (500 كلمة/د)" },
        ],
      },
      { key: "reviewPct", label: "Note-Taking Buffer (%)", labelAr: "وقت إضافي للملاحظات (%)", defaultValue: 15, min: 0, max: 100 },
    ],
    examples: [
      {
        slug: "research-paper-3500",
        title: "3,500-Word Article / Paper",
        titleAr: "مقال أو ورقة بحثية من 3,500 كلمة",
        summary: "Estimated reading and study time across five paces.",
        summaryAr: "مقارنة زمن القراءة والفهم عبر 5 سرعات مختلفة.",
        inputs: { wordCount: 3500, readingPace: "average", reviewPct: 15 },
      },
    ],
    compute: (v, locale) => {
      const words = Math.max(10, num(v.wordCount, 3500));
      const mode = String(v.readingPace || "average");
      const buffer = Math.max(0, num(v.reviewPct, 15)) / 100;

      const paceMap: Record<string, { label: string; wpm: number }> = {
        aloud: { label: "Speaking Aloud", wpm: 130 },
        academic: { label: "Academic Study", wpm: 175 },
        average: { label: "Average Reader", wpm: 238 },
        fast: { label: "Fast Reader", wpm: 350 },
        skim: { label: "Skimming", wpm: 500 },
      };

      const chosen = paceMap[mode] || paceMap.average;
      const baseSec = (words / chosen.wpm) * 60;
      const totalSec = baseSec * (1 + buffer);
      const speakingSec = (words / 130) * 60;
      const approxPages = words / 280;

      const rows = Object.values(paceMap).map((p) => [
        p.label,
        `${p.wpm} WPM`,
        formatMinSec((words / p.wpm) * 60),
        formatMinSec((words / p.wpm) * 60 * (1 + buffer)),
      ]);

      return {
        metrics: [
          { label: "Total Reading Time", value: formatMinSec(totalSec), highlight: true },
          { label: "Base Reading Time", value: formatMinSec(baseSec) },
          { label: "Speaking / Video Time", value: formatMinSec(speakingSec) },
          { label: "Estimated Book Pages", value: fmt(approxPages, locale, 1) },
          { label: "Selected Pace", value: `${chosen.wpm} WPM` },
        ],
        schedule: {
          headers: ["Mode", "Speed", "Base Time", "With Notes"],
          rows,
        },
      };
    },
  },
  {
    slug: "typing-speed-wpm",
    category: "education",
    name: "Typing Speed (WPM / CPM) & Accuracy",
    nameAr: "حاسبة سرعة الكتابة WPM ودقة الطباعة",
    description:
      "Compute Gross WPM, Net WPM, Characters Per Minute (CPM), accuracy percentage, and skill tier from typed characters and errors.",
    descriptionAr:
      "احسب سرعة الكتابة الصافية والإجمالية بالكلمات والحروف بالدقيقة ونسبة الدقة وتصنيف مهارتك.",
    formula: "Net WPM = (Chars / 5 − Errors) / Minutes",
    fields: [
      { key: "charsTyped", label: "Total Characters Typed", labelAr: "إجمالي الحروف المكتوبة", defaultValue: 1650, min: 10 },
      { key: "durationSec", label: "Elapsed Time (Seconds)", labelAr: "الزمن المستغرق (ثوانٍ)", defaultValue: 300, min: 5 },
      { key: "errorCount", label: "Uncorrected Errors", labelAr: "عدد الأخطاء غير المصححة", defaultValue: 8, min: 0 },
    ],
    examples: [
      {
        slug: "five-min-typing-test",
        title: "5-Minute Test (1,650 Chars, 8 Errors)",
        titleAr: "اختبار 5 دقائق (1,650 حرفاً و8 أخطاء)",
        summary: "Standard office benchmark yielding ~64 Net WPM.",
        summaryAr: "قياس قياسي يوضح الفرق بين السرعة الإجمالية والصافية.",
        inputs: { charsTyped: 1650, durationSec: 300, errorCount: 8 },
      },
    ],
    compute: (v, locale) => {
      const chars = Math.max(10, num(v.charsTyped, 1650));
      const secs = Math.max(5, num(v.durationSec, 300));
      const errors = Math.max(0, num(v.errorCount, 8));
      const mins = secs / 60;

      const grossWpm = chars / 5 / mins;
      const netWpm = Math.max(0, (chars / 5 - errors) / mins);
      const cpm = chars / mins;
      const accuracy = Math.max(0, Math.min(100, ((chars - errors * 5) / chars) * 100));

      let tier = "Beginner";
      if (netWpm >= 90) tier = "Pro / Competitive";
      else if (netWpm >= 70) tier = "Advanced";
      else if (netWpm >= 50) tier = "Proficient";
      else if (netWpm >= 35) tier = "Intermediate";

      const rows = [
        ["30 min", `${fmt(netWpm * 30, locale, 0)} words`, `${fmt((netWpm * 30) / 280, locale, 1)} pages`],
        ["1 hour", `${fmt(netWpm * 60, locale, 0)} words`, `${fmt((netWpm * 60) / 280, locale, 1)} pages`],
        ["4 hours", `${fmt(netWpm * 240, locale, 0)} words`, `${fmt((netWpm * 240) / 280, locale, 1)} pages`],
      ];

      return {
        metrics: [
          { label: "Net Typing Speed", value: `${fmt(netWpm, locale, 1)} WPM`, highlight: true },
          { label: "Gross Typing Speed", value: `${fmt(grossWpm, locale, 1)} WPM` },
          { label: "Characters Per Minute", value: `${fmt(cpm, locale, 0)} CPM` },
          { label: "Accuracy Rate", value: pct(accuracy, locale, 1) },
          { label: "Skill Tier", value: tier },
        ],
        schedule: {
          headers: ["Session", "Output", "Approx. Pages"],
          rows,
        },
      };
    },
  },
  {
    slug: "exam-study-planner",
    category: "education",
    name: "Exam Study Schedule & Hours Planner",
    nameAr: "مخطط جدول المذاكرة وساعات الاستعداد للاختبار",
    description:
      "Turn chapters, days left until your exam, and daily study capacity into a realistic study timeline with dedicated revision buffer days.",
    descriptionAr:
      "وزّع فصول المنهج على الأيام المتبقية للاختبار مع تخصيص أيام مراجعة نهائية وحساب الدقائق لكل فصل.",
    formula: "Effective Study Days = Days Left − Revision Buffer Days",
    fields: [
      { key: "chapters", label: "Total Chapters / Topics", labelAr: "عدد الفصول أو الدروس", defaultValue: 14, min: 1 },
      { key: "daysLeft", label: "Days Until Exam", labelAr: "الأيام المتبقية للاختبار", defaultValue: 12, min: 1 },
      { key: "dailyHours", label: "Study Hours / Day", labelAr: "ساعات المذاكرة يومياً", defaultValue: 3.5, step: "0.5", min: 0.5 },
      { key: "revisionPct", label: "Revision Buffer (%)", labelAr: "نسبة أيام المراجعة (%)", defaultValue: 25, min: 0, max: 60 },
    ],
    examples: [
      {
        slug: "finals-12-day-plan",
        title: "14 Chapters in 12 Days (3.5 hr/day)",
        titleAr: "14 فصلاً خلال 12 يوماً (3.5 ساعة يومياً)",
        summary: "9 learning days plus 3 final review and practice-exam days.",
        summaryAr: "9 أيام للفهم والتحصيل و3 أيام كاملة للمراجعة والاختبارات التجريبية.",
        inputs: { chapters: 14, daysLeft: 12, dailyHours: 3.5, revisionPct: 25 },
      },
    ],
    compute: (v, locale) => {
      const chapters = Math.max(1, Math.round(num(v.chapters, 14)));
      const days = Math.max(1, Math.round(num(v.daysLeft, 12)));
      const dailyHrs = Math.max(0.5, num(v.dailyHours, 3.5));
      const revPct = Math.min(60, Math.max(0, num(v.revisionPct, 25))) / 100;

      const totalHours = days * dailyHrs;
      const revDays = Math.min(days - 1, Math.max(0, Math.round(days * revPct)));
      const studyDays = Math.max(1, days - revDays);
      const revHours = revDays * dailyHrs;
      const learnHours = studyDays * dailyHrs;
      const chaptersPerDay = chapters / studyDays;
      const hoursPerChapter = learnHours / chapters;

      const rows = [
        ["Phase 1: Core Study", `${studyDays} d`, `${fmt(learnHours, locale, 1)} h`, `${fmt(chaptersPerDay, locale, 2)} ch/d`],
        ["Phase 2: Final Review", `${revDays} d`, `${fmt(revHours, locale, 1)} h`, "Practice & Recall"],
        ["Total Plan", `${days} d`, `${fmt(totalHours, locale, 1)} h`, `${chapters} chapters`],
      ];

      return {
        metrics: [
          { label: "Chapters / Study Day", value: fmt(chaptersPerDay, locale, 2), highlight: true },
          { label: "Hours / Chapter", value: `${fmt(hoursPerChapter, locale, 2)} h` },
          { label: "Total Study Hours", value: `${fmt(totalHours, locale, 1)} h` },
          { label: "Core Learning Days", value: `${studyDays} d` },
          { label: "Dedicated Review Days", value: `${revDays} d` },
        ],
        breakdown: [
          { label: "Core Learning", value: learnHours, color: "#0ea5e9" },
          { label: "Final Revision", value: revHours, color: "#10b981" },
        ],
        schedule: {
          headers: ["Phase", "Duration", "Hours", "Target"],
          rows,
        },
      };
    },
  },
  {
    slug: "test-score-percentage",
    category: "education",
    name: "Quiz & Exam Score Percentage (Negative Marking)",
    nameAr: "حاسبة درجة الاختبار والنسبة المئوية (مع الخصم)",
    description:
      "Calculate test scores, letter grades, pass/fail outcomes, and net scores for exams with optional negative marking per wrong answer.",
    descriptionAr:
      "احسب النسبة المئوية للاختبار والتقدير وحالة النجاح مع دعم نظام الخصم للإجابات الخاطئة في الاختبارات التنافسية.",
    formula: "Net Score = Correct − (Wrong × Penalty)",
    fields: [
      { key: "totalQuestions", label: "Total Questions", labelAr: "إجمالي الأسئلة", defaultValue: 50, min: 1 },
      { key: "wrongAnswers", label: "Wrong Answers", labelAr: "عدد الإجابات الخاطئة", defaultValue: 7, min: 0 },
      { key: "skippedAnswers", label: "Unanswered / Skipped", labelAr: "الأسئلة المتروكة", defaultValue: 2, min: 0 },
      { key: "wrongPenalty", label: "Penalty / Wrong Answer", labelAr: "الخصم لكل خطأ (0 للبدون خصم)", defaultValue: 0.25, step: "0.05", min: 0 },
      { key: "passThreshold", label: "Passing Score (%)", labelAr: "نسبة النجاح (%)", defaultValue: 60, min: 1, max: 100 },
    ],
    examples: [
      {
        slug: "competitive-exam-50q",
        title: "50-Question Exam with 0.25 Penalty",
        titleAr: "اختبار 50 سؤالاً بخصم 0.25 للخطأ",
        summary: "Shows raw percentage versus negative-marked net score.",
        summaryAr: "مقارنة الدرجة الخام بالدرجة الصافية بعد خصم الأخطاء.",
        inputs: { totalQuestions: 50, wrongAnswers: 7, skippedAnswers: 2, wrongPenalty: 0.25, passThreshold: 60 },
      },
    ],
    compute: (v, locale) => {
      const total = Math.max(1, Math.round(num(v.totalQuestions, 50)));
      const wrong = Math.min(total, Math.max(0, Math.round(num(v.wrongAnswers, 7))));
      const skipped = Math.min(total - wrong, Math.max(0, Math.round(num(v.skippedAnswers, 2))));
      const penalty = Math.max(0, num(v.wrongPenalty, 0.25));
      const passPct = Math.min(100, Math.max(1, num(v.passThreshold, 60)));

      const correct = Math.max(0, total - wrong - skipped);
      const rawPct = (correct / total) * 100;
      const penaltyPts = wrong * penalty;
      const netScore = Math.max(0, correct - penaltyPts);
      const netPct = (netScore / total) * 100;
      const status = netPct >= passPct ? "Pass" : "Below Passing";

      const rows = [0, 0.25, 0.33, 0.5, 1].map((pen) => {
        const net = Math.max(0, correct - wrong * pen);
        const p = (net / total) * 100;
        return [`-${pen}`, fmt(net, locale, 2), `${fmt(p, locale, 1)}%`, letterFromPct(p)];
      });

      return {
        metrics: [
          { label: "Net Score Percentage", value: `${fmt(netPct, locale, 1)}%`, highlight: true },
          { label: "Letter Grade", value: letterFromPct(netPct) },
          { label: "Net Points", value: `${fmt(netScore, locale, 2)} / ${total}` },
          { label: "Correct / Wrong / Skipped", value: `${correct} / ${wrong} / ${skipped}` },
          { label: "Raw Accuracy (No Penalty)", value: `${fmt(rawPct, locale, 1)}%` },
          { label: "Exam Outcome", value: status },
        ],
        breakdown: [
          { label: "Correct Answers", value: correct, color: "#10b981" },
          { label: "Wrong Answers", value: wrong, color: "#ef4444" },
          { label: "Skipped", value: skipped, color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Penalty", "Net Score", "Percent", "Grade"],
          rows,
        },
      };
    },
  },
  {
    slug: "attendance-percentage",
    category: "education",
    name: "School & University Attendance Calculator",
    nameAr: "حاسبة نسبة الحضور والغياب المسموح",
    description:
      "Track your attendance percentage and immediately see how many classes you can safely miss or must attend consecutively to meet requirements.",
    descriptionAr:
      "تابع نسبة حضورك واعرف فوراً عدد المحاضرات التي يمكنك غيابها بأمان أو التي تحتاج حضورها لتجاوز الحد الأدنى.",
    formula: "Attendance % = (Attended / Total Held) × 100",
    fields: [
      { key: "classesHeld", label: "Classes Held So Far", labelAr: "المحاضرات المنعقدة حتى الآن", defaultValue: 32, min: 1 },
      { key: "classesAttended", label: "Classes Attended", labelAr: "المحاضرات التي حضرتها", defaultValue: 26, min: 0 },
      { key: "requiredPct", label: "Required Minimum (%)", labelAr: "نسبة الحضور المطلوبة (%)", defaultValue: 75, min: 1, max: 100 },
    ],
    examples: [
      {
        slug: "check-75-percent",
        title: "26 of 32 Classes (75% Rule)",
        titleAr: "حضور 26 من 32 محاضرة (حد 75%)",
        summary: "Shows safe skip allowance above the 75% attendance rule.",
        summaryAr: "يوضح عدد الغيابات الآمنة قبل الهبوط تحت نسبة 75%.",
        inputs: { classesHeld: 32, classesAttended: 26, requiredPct: 75 },
      },
    ],
    compute: (v, locale) => {
      const held = Math.max(1, Math.round(num(v.classesHeld, 32)));
      const attended = Math.min(held, Math.max(0, Math.round(num(v.classesAttended, 26))));
      const reqPct = Math.min(99, Math.max(1, num(v.requiredPct, 75)));
      const reqFrac = reqPct / 100;

      const currentPct = (attended / held) * 100;
      const missed = held - attended;

      let actionLabel = "Classes Safe to Miss";
      let actionValue = "0";
      if (currentPct >= reqPct) {
        const canMiss = Math.max(0, Math.floor((attended - reqFrac * held) / reqFrac));
        actionValue = String(canMiss);
      } else {
        actionLabel = "Must Attend in a Row";
        const mustAttend = Math.max(0, Math.ceil((reqFrac * held - attended) / (1 - reqFrac)));
        actionValue = String(mustAttend);
      }

      const rows = [1, 2, 3, 5, 8, 10].map((k) => [
        `+${k}`,
        `${fmt(((attended + k) / (held + k)) * 100, locale, 1)}%`,
        `${fmt((attended / (held + k)) * 100, locale, 1)}%`,
      ]);

      return {
        metrics: [
          { label: "Current Attendance", value: pct(currentPct, locale, 2), highlight: true },
          { label: actionLabel, value: actionValue },
          { label: "Attendance Status", value: currentPct >= reqPct ? "On Track" : "Below Minimum" },
          { label: "Missed Classes", value: fmt(missed, locale, 0) },
          { label: "Target Threshold", value: pct(reqPct, locale, 0) },
        ],
        breakdown: [
          { label: "Attended", value: attended, color: "#10b981" },
          { label: "Missed", value: missed, color: "#ef4444" },
        ],
        schedule: {
          headers: ["Next k Classes", "If Attend All", "If Miss All"],
          rows,
        },
      };
    },
  },
  {
    slug: "cgpa-percentage-converter",
    category: "education",
    name: "CGPA ↔ Percentage ↔ Global Grade Scale Converter",
    nameAr: "محول المعدل التراكمي بين الأنظمة العالمية",
    description:
      "Convert academic scores seamlessly between 4.0 US GPA, 5.0 Saudi/Gulf GPA, 10.0 CGPA, 100% percentage, and ECTS letter grades.",
    descriptionAr:
      "حوّل معدلك الدراسي بين مقياس 4.0 و5.0 و10.0 والنسبة المئوية ونظام التقديرات الأوروبي ECTS بضغطة واحدة.",
    formula: "Normalized = Score / Max Scale  →  Scale × Normalized",
    fields: [
      { key: "gradeValue", label: "Your Score / GPA", labelAr: "درجتك أو معدلك", defaultValue: 8.6, step: "0.05", min: 0 },
      {
        key: "gradeScale",
        label: "Input Grading Scale",
        labelAr: "النظام الدراسي الحالي",
        type: "select",
        defaultValue: "10",
        options: [
          { value: "4", label: "4.0 Scale (US / International)", labelAr: "مقياس 4.0 (أمريكي / دولي)" },
          { value: "5", label: "5.0 Scale (Saudi / Gulf)", labelAr: "مقياس 5.0 (خليجي)" },
          { value: "10", label: "10.0 CGPA Scale (India / Europe)", labelAr: "مقياس 10.0 (CGPA)" },
          { value: "100", label: "Percentage (0–100%)", labelAr: "النسبة المئوية (0–100%)" },
        ],
      },
    ],
    examples: [
      {
        slug: "cgpa-86-to-40",
        title: "8.6 / 10 CGPA to 4.0 GPA & %",
        titleAr: "تحويل معدل 8.6 من 10 إلى 4.0 والنسبة",
        summary: "Instant cross-border academic equivalency table for applications.",
        summaryAr: "جدول معادلة عالمي مفيد للتقديم للجامعات والمنح.",
        inputs: { gradeValue: 8.6, gradeScale: "10" },
      },
    ],
    compute: (v, locale) => {
      const scale = Number(v.gradeScale || 10);
      const raw = Math.max(0, Math.min(scale, num(v.gradeValue, 8.6)));
      const norm = safeDiv(raw, scale);

      const g4 = norm * 4;
      const g5 = norm * 5;
      const g10 = norm * 10;
      const pctVal = norm * 100;
      const ects =
        pctVal >= 90 ? "A (Top 10%)" : pctVal >= 80 ? "B (Very Good)" : pctVal >= 70 ? "C (Good)" : pctVal >= 60 ? "D (Satisfactory)" : pctVal >= 50 ? "E (Sufficient)" : "F (Fail)";

      const rows = [
        ["4.0 Scale", fmt(g4, locale, 2), standingFromGpa4(g4)],
        ["5.0 Scale", fmt(g5, locale, 2), g5 >= 4.5 ? "Excellent" : g5 >= 3.75 ? "Very Good" : "Good"],
        ["10.0 CGPA", fmt(g10, locale, 2), pctVal >= 85 ? "Distinction" : "First Class"],
        ["Percentage", `${fmt(pctVal, locale, 1)}%`, letterFromPct(pctVal)],
        ["ECTS (EU)", ects.split(" ")[0], ects],
      ];

      return {
        metrics: [
          { label: "4.0 GPA Equivalent", value: fmt(g4, locale, 2), highlight: true },
          { label: "5.0 GPA Equivalent", value: fmt(g5, locale, 2) },
          { label: "10.0 CGPA Equivalent", value: fmt(g10, locale, 2) },
          { label: "Percentage Equivalent", value: `${fmt(pctVal, locale, 1)}%` },
          { label: "ECTS Grade", value: ects },
        ],
        schedule: {
          headers: ["System", "Score", "Classification"],
          rows,
        },
      };
    },
  },
  {
    slug: "pomodoro-focus-planner",
    category: "education",
    name: "Pomodoro Study & Focus Session Planner",
    nameAr: "مخطط جلسات التركيز وبومودورو",
    description:
      "Plan focused study or deep-work sessions using custom Pomodoro blocks, short breaks, and long recovery breaks with an exact schedule.",
    descriptionAr:
      "نظّم جلسات الدراسة والعمل العميق بأسلوب بومودورو مع حساب عدد الجلسات والاستراحات والزمن الكلي والجدول الزمني.",
    formula: "Total = Focus Time + Short Breaks + Long Breaks",
    fields: [
      { key: "focusGoalMin", label: "Target Deep Focus (Minutes)", labelAr: "هدف التركيز الصافي (دقائق)", defaultValue: 150, min: 15 },
      { key: "blockMin", label: "Focus Block Length (Min)", labelAr: "مدة الجلسة الواحدة (دقائق)", defaultValue: 25, min: 10, max: 90 },
      { key: "shortBreakMin", label: "Short Break (Min)", labelAr: "الاستراحة القصيرة (دقائق)", defaultValue: 5, min: 1, max: 30 },
      { key: "longBreakMin", label: "Long Break (Min)", labelAr: "الاستراحة الطويلة (دقائق)", defaultValue: 15, min: 5, max: 60 },
      { key: "cycleBlocks", label: "Blocks Before Long Break", labelAr: "الجلسات قبل الاستراحة الطويلة", defaultValue: 4, min: 2, max: 8 },
    ],
    examples: [
      {
        slug: "classic-6-pomodoros",
        title: "150 Min Focus (Classic 25/5)",
        titleAr: "150 دقيقة تركيز (نظام 25/5 الكلاسيكي)",
        summary: "Six 25-minute focus blocks with structured recovery breaks.",
        summaryAr: "6 جلسات تركيز مع استراحات قصيرة وطويلة محسوبة بدقة.",
        inputs: { focusGoalMin: 150, blockMin: 25, shortBreakMin: 5, longBreakMin: 15, cycleBlocks: 4 },
      },
    ],
    compute: (v, locale) => {
      const goal = Math.max(15, num(v.focusGoalMin, 150));
      const block = Math.max(10, num(v.blockMin, 25));
      const sBreak = Math.max(1, num(v.shortBreakMin, 5));
      const lBreak = Math.max(5, num(v.longBreakMin, 15));
      const cycle = Math.max(2, Math.round(num(v.cycleBlocks, 4)));

      const sessions = Math.ceil(goal / block);
      const actualFocus = sessions * block;
      const longBreaks = Math.floor((sessions - 1) / cycle);
      const shortBreaks = Math.max(0, sessions - 1 - longBreaks);
      const totalBreakMin = shortBreaks * sBreak + longBreaks * lBreak;
      const totalWallMin = actualFocus + totalBreakMin;
      const efficiency = (actualFocus / totalWallMin) * 100;

      const rows: string[][] = [];
      let clock = 0;
      const maxRows = Math.min(sessions, 12);
      for (let i = 1; i <= maxRows; i++) {
        const start = clock;
        clock += block;
        const isLast = i === sessions;
        const isLong = !isLast && i % cycle === 0;
        const brk = isLast ? 0 : isLong ? lBreak : sBreak;
        rows.push([
          `#${i}`,
          `${start}–${clock}m`,
          `${block}m`,
          isLast ? "Done" : isLong ? `${brk}m (Long)` : `${brk}m`,
        ]);
        clock += brk;
      }

      return {
        metrics: [
          { label: "Total Elapsed Time", value: formatMinSec(totalWallMin * 60), highlight: true },
          { label: "Focus Sessions Needed", value: fmt(sessions, locale, 0) },
          { label: "Total Focus Time", value: formatMinSec(actualFocus * 60) },
          { label: "Total Break Time", value: formatMinSec(totalBreakMin * 60) },
          { label: "Focus Efficiency", value: pct(efficiency, locale, 1) },
        ],
        breakdown: [
          { label: "Deep Focus", value: actualFocus, color: "#6366f1" },
          { label: "Breaks", value: totalBreakMin, color: "#10b981" },
        ],
        schedule: {
          headers: ["Block", "Timeline", "Focus", "Break"],
          rows,
        },
      };
    },
  },
  {
    slug: "spaced-repetition-planner",
    category: "education",
    name: "Spaced Repetition & Flashcard Deck Planner",
    nameAr: "مخطط البطاقات التعليمية والتكرار المتباعد",
    description:
      "Plan vocabulary or Anki flashcard learning with daily new cards, steady-state review load, total study minutes, and completion milestones.",
    descriptionAr:
      "خطط لتعلم اللغات أو بطاقات المراجعة بالتكرار المتباعد مع تقدير عدد المراجعات اليومية والوقت اللازم وموعد الإنجاز.",
    formula: "Daily Minutes ≈ (New × 3 + New × Review Factor) × Sec/Card / 60",
    fields: [
      { key: "totalCards", label: "Total Deck Size (Cards)", labelAr: "إجمالي البطاقات أو الكلمات", defaultValue: 1000, min: 10 },
      { key: "newPerDay", label: "New Cards / Day", labelAr: "بطاقات جديدة يومياً", defaultValue: 20, min: 1 },
      { key: "reviewFactor", label: "Review Multiplier (Anki ≈ 5–7×)", labelAr: "مضاعف المراجعة اليومية", defaultValue: 5.5, step: "0.5", min: 1 },
      { key: "secPerCard", label: "Avg Time / Card (Seconds)", labelAr: "متوسط الزمن لكل بطاقة (ثوانٍ)", defaultValue: 8, min: 2 },
    ],
    examples: [
      {
        slug: "language-deck-1000",
        title: "1,000 Vocabulary Cards (20 new/day)",
        titleAr: "1,000 كلمة لغة جديدة (20 كلمة يومياً)",
        summary: "Finishes new cards in 50 days at ~22 minutes per day.",
        summaryAr: "إنهاء جميع الكلمات الجديدة خلال 50 يوماً بوقت يومي مريح.",
        inputs: { totalCards: 1000, newPerDay: 20, reviewFactor: 5.5, secPerCard: 8 },
      },
    ],
    compute: (v, locale) => {
      const total = Math.max(10, Math.round(num(v.totalCards, 1000)));
      const newDay = Math.max(1, Math.round(num(v.newPerDay, 20)));
      const factor = Math.max(1, num(v.reviewFactor, 5.5));
      const sec = Math.max(2, num(v.secPerCard, 8));

      const daysToFinish = Math.ceil(total / newDay);
      const dailyReviews = Math.round(newDay * factor);
      const totalDailyReps = newDay * 2 + dailyReviews;
      const dailyMinutes = (totalDailyReps * sec) / 60;
      const totalHours = (daysToFinish * dailyMinutes) / 60;

      const paceOptions = [10, 15, 20, 30, 50];
      const rows = paceOptions.map((n) => {
        const d = Math.ceil(total / n);
        const rev = Math.round(n * factor);
        const m = ((n * 2 + rev) * sec) / 60;
        return [`${n} / day`, `${d} d`, `${rev}`, `${fmt(m, locale, 0)} min`];
      });

      return {
        metrics: [
          { label: "Days to Learn All New", value: `${daysToFinish} d`, highlight: true },
          { label: "Steady Daily Reviews", value: fmt(dailyReviews, locale, 0) },
          { label: "Peak Daily Study Time", value: `${fmt(dailyMinutes, locale, 1)} min` },
          { label: "Total Commitment Hours", value: `${fmt(totalHours, locale, 1)} h` },
        ],
        schedule: {
          headers: ["New Pace", "Finish In", "Reviews/Day", "Daily Time"],
          rows,
        },
      };
    },
  },
];
