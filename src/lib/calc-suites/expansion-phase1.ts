import {
  calculateCreatorEarnings,
  convertUsdToCurrency,
} from "@/lib/expansion/creatorEarningsMath";
import { getNichePreset, TIKTOK_REWARDS_DEFAULTS, SHORTS_RPM_RANGE, INSTAGRAM_DEFAULTS } from "@/lib/expansion/creatorRates";
import {
  type CalculatorDefinition,
  cur,
  fmt,
  num,
  pick,
} from "./types";

/**
 * Expansion Series Phase 1 new catalog entries (+2 net over N0 = 330 -> 332):
 * 1. creator-earnings-calculator (category: "ecommerce", tags: ["trending"])
 * 2. api-rate-limit-capacity (substitute for upgraded ai-token-cost, category: "tech", tags: ["trending"])
 */
export const EXPANSION_PHASE1_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "creator-earnings-calculator",
    category: "ecommerce",
    tags: ["trending"],
    featured: true,
    keywords: [
      "youtube money calculator",
      "tiktok earnings calculator",
      "instagram reels earnings",
      "creator revenue",
      "youtube rpm cpm",
      "influencer sponsorship calculator",
      "shorts earnings",
    ],
    name: "YouTube, TikTok & Instagram Creator Earnings Calculator",
    nameAr: "حاسبة أرباح صناع المحتوى (يوتيوب، تيك توك، إنستغرام)",
    description:
      "Estimate YouTube long-form, Shorts, TikTok Creator Rewards, and Instagram Reels income from views, RPM/CPM, audience tier, and sponsorships.",
    descriptionAr:
      "قدّر أرباح يوتيوب وشورتس وتيك توك وإنستغرام ريلز من المشاهدات ومعدل RPM/CPM وشريحة الجمهور والرعايات.",
    formula: "Revenue = (Views / 1,000) × RPM  |  CPM Mode = (Views / 1,000) × CPM × Monetized × (1 − AdBlock) × Share",
    fields: [
      { key: "monthlyViews", label: "Monthly YouTube Views", labelAr: "مشاهدات يوتيوب الشهرية", defaultValue: 100000, min: 0, max: 1e12 },
      { key: "ytRpm", label: "YouTube RPM (USD)", labelAr: "معدل RPM ليوتيوب ($)", defaultValue: 3.5, step: "0.1", min: 0, max: 200 },
      { key: "shortsViews", label: "Shorts Views / Month", labelAr: "مشاهدات شورتس الشهرية", defaultValue: 250000, min: 0, max: 1e12 },
      { key: "tiktokViews", label: "TikTok Views / Month", labelAr: "مشاهدات تيك توك الشهرية", defaultValue: 300000, min: 0, max: 1e12 },
      { key: "igViews", label: "Instagram Reels Views / Month", labelAr: "مشاهدات إنستغرام ريلز الشهرية", defaultValue: 150000, min: 0, max: 1e12 },
      { key: "taxPct", label: "Estimated Tax (%)", labelAr: "الضريبة التقديرية (%)", defaultValue: 20, min: 0, max: 80 },
    ],
    examples: [
      {
        slug: "rising-creator",
        title: "Rising Multi-Platform Creator (100K YT views)",
        titleAr: "صانع محتوى صاعد (100 ألف مشاهدة يوتيوب)",
        summary: "100K long-form views at $3.50 RPM plus Shorts, TikTok, and Reels.",
        summaryAr: "100 ألف مشاهدة طويلة بمعدل RPM 3.50$ مع شورتس وتيك توك وريلز.",
        inputs: { monthlyViews: 100000, ytRpm: 3.5, shortsViews: 250000, tiktokViews: 300000, igViews: 150000, taxPct: 20 },
      },
      {
        slug: "finance-channel",
        title: "Finance YouTube Channel (250K views)",
        titleAr: "قناة مالية على يوتيوب (250 ألف مشاهدة)",
        summary: "Higher niche RPM at $12 with cross-platform distribution.",
        summaryAr: "معدل RPM مرتفع للمحتوى المالي بقيمة 12$.",
        inputs: { monthlyViews: 250000, ytRpm: 12, shortsViews: 400000, tiktokViews: 200000, igViews: 100000, taxPct: 25 },
      },
    ],
    compute: (v, locale, fxRates, preferredCurrency) => {
      const targetCurrency = preferredCurrency || "USD";
      const preset = getNichePreset("general");
      const result = calculateCreatorEarnings({
        includeYoutube: true,
        includeShorts: true,
        includeTiktok: true,
        includeInstagram: true,
        viewMode: "monthly",
        dailyViews: 0,
        viewsPerVideo: 0,
        videosPerMonth: 8,
        monthlyViews: num(v.monthlyViews, 100000),
        ytRateMode: "rpm",
        ytRpm: num(v.ytRpm, preset.rpmMid),
        ytCpm: preset.cpmMid,
        monetizedSharePct: 100,
        creatorSharePct: 55,
        adBlockPct: 0,
        shortsMonthlyViews: num(v.shortsViews, 250000),
        shortsRpm: SHORTS_RPM_RANGE.mid,
        tiktokMonthlyViews: num(v.tiktokViews, 300000),
        tiktokQualifiedPct: TIKTOK_REWARDS_DEFAULTS.qualifiedSharePct,
        tiktokRpm: TIKTOK_REWARDS_DEFAULTS.rpmMid,
        igMonthlyViews: num(v.igViews, 150000),
        igBonusRpm: INSTAGRAM_DEFAULTS.bonusRpmMid,
        igSponsorCpm: preset.igSponsorCpmMid,
        igDealsPerMonth: INSTAGRAM_DEFAULTS.sponsorDealsPerMonth,
        includeFacebookCrosspost: false,
        geoTier: "tier1",
        monthlyGrowthPct: 5,
        taxPct: num(v.taxPct, 20),
        targetMonthlyUsd: 3000,
      });

      const fx = (usd: number) => convertUsdToCurrency(usd, targetCurrency, fxRates);

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي الدخل الشهري المتوقع", "Expected Monthly Gross"),
            value: cur(fx(result.totalMonthlyGross.mid), locale, targetCurrency),
            highlight: true,
          },
          {
            label: pick(locale, "صافي الدخل الشهري بعد الضريبة", "Expected Monthly Net"),
            value: cur(fx(result.totalMonthlyNet.mid), locale, targetCurrency),
          },
          {
            label: pick(locale, "الدخل السنوي المتوقع", "Expected Yearly Gross"),
            value: cur(fx(result.totalYearlyGross.mid), locale, targetCurrency),
          },
          {
            label: pick(locale, "النطاق الشهري (أدنى – أعلى)", "Monthly Range (Low – High)"),
            value: `${cur(fx(result.totalMonthlyGross.low), locale, targetCurrency)} – ${cur(fx(result.totalMonthlyGross.high), locale, targetCurrency)}`,
          },
          {
            label: pick(locale, "معدل RPM المدمج", "Blended Effective RPM"),
            value: cur(fx(result.effectiveBlendedRpm), locale, targetCurrency),
          },
        ],
        breakdown: [
          { label: "YouTube Long", value: result.youtubeLong.mid, color: "#ef4444" },
          { label: "YouTube Shorts", value: result.youtubeShorts.mid, color: "#f97316" },
          { label: "TikTok Rewards", value: result.tiktok.mid, color: "#06b6d4" },
          { label: "Instagram Reels", value: result.instagramBonus.mid + result.instagramSponsor.mid, color: "#ec4899" },
        ],
      };
    },
  },
  {
    slug: "api-rate-limit-capacity",
    category: "tech",
    tags: ["trending"],
    featured: true,
    keywords: [
      "api rate limit calculator",
      "qps rps rpm calculator",
      "token bucket burst",
      "littles law concurrency",
      "api quota capacity",
      "429 retry backoff",
      "server replicas calculator",
    ],
    name: "API Rate Limit, QPS & Burst Capacity Calculator",
    nameAr: "حاسبة حدود معدل الـ API وسعة الطلبات (QPS / Burst)",
    description:
      "Convert RPS, RPM, RPH, and monthly API quotas, size token-bucket burst capacity, estimate concurrency via Little's Law, and plan worker replicas.",
    descriptionAr:
      "حوّل بين RPS وRPM وRPH وحصص الـ API الشهرية، واحسب سعة الدفعات (Burst) والتزامن بقانون ليتل وعدد النسخ المطلوبة.",
    formula: "L = λ × W  |  Monthly Quota = RPS × 86,400 × 30.4  |  Replicas = ceil((Peak RPS × (1 + Headroom)) / RPS per Instance)",
    fields: [
      { key: "targetRps", label: "Average Traffic (RPS)", labelAr: "متوسط الطلبات بالثانية (RPS)", defaultValue: 120, step: "1", min: 0.1, max: 1e7 },
      { key: "peakMultiplier", label: "Burst / Peak Multiplier (×)", labelAr: "معامل الذروة (×)", defaultValue: 3, step: "0.25", min: 1, max: 50 },
      { key: "avgLatencyMs", label: "Average Latency (ms)", labelAr: "متوسط زمن الاستجابة (مللي ثانية)", defaultValue: 180, step: "5", min: 1, max: 60000 },
      { key: "retryBufferPct", label: "429 Retry & Headroom Buffer (%)", labelAr: "هامش الأمان وإعادة المحاولة 429 (%)", defaultValue: 25, step: "5", min: 0, max: 200 },
      { key: "rpsPerInstance", label: "Capacity / Replica (RPS)", labelAr: "سعة كل خادم/نسخة (RPS)", defaultValue: 150, step: "5", min: 1, max: 1e6 },
    ],
    examples: [
      {
        slug: "saas-public-api",
        title: "Public SaaS API (120 RPS, 180ms)",
        titleAr: "واجهة SaaS عامة (120 طلب/ثانية)",
        summary: "Handles 3× traffic spikes with 25% safety buffer for retries.",
        summaryAr: "تستوعب ذروة 3 أضعاف مع هامش أمان 25%.",
        inputs: { targetRps: 120, peakMultiplier: 3, avgLatencyMs: 180, retryBufferPct: 25, rpsPerInstance: 150 },
      },
      {
        slug: "ai-webhook-gateway",
        title: "High-Latency AI Gateway (40 RPS, 1,200ms)",
        titleAr: "بوابة ذكاء اصطناعي (40 طلب/ثانية، 1.2 ثانية)",
        summary: "Shows how high latency drives up required concurrent connections.",
        summaryAr: "توضيح أثر زمن الاستجابة المرتفع على التزامن المطلوب.",
        inputs: { targetRps: 40, peakMultiplier: 2.5, avgLatencyMs: 1200, retryBufferPct: 30, rpsPerInstance: 30 },
      },
    ],
    compute: (v, locale) => {
      const avgRps = Math.max(0.01, num(v.targetRps, 120));
      const peakMult = Math.max(1, num(v.peakMultiplier, 3));
      const latencyMs = Math.max(1, num(v.avgLatencyMs, 180));
      const retryPct = Math.max(0, num(v.retryBufferPct, 25)) / 100;
      const capPerReplica = Math.max(1, num(v.rpsPerInstance, 150));

      const rpm = avgRps * 60;
      const rph = avgRps * 3600;
      const rpd = avgRps * 86400;
      const monthlyQuota = rpd * 30.4;

      const peakRps = avgRps * peakMult;
      const bufferedPeakRps = peakRps * (1 + retryPct);
      const tokenBucketBurst = Math.ceil(peakRps * 10); // 10-second burst window
      const avgConcurrency = avgRps * (latencyMs / 1000); // Little's Law: L = λW
      const peakConcurrency = bufferedPeakRps * (latencyMs / 1000);
      const requiredReplicas = Math.max(1, Math.ceil(bufferedPeakRps / capPerReplica));
      const minReplicasN1 = requiredReplicas + 1;

      const tiers = [1, 2, 3, 5, 10];
      const rows = tiers.map((m) => {
        const tierRps = avgRps * m;
        const tierConc = tierRps * (latencyMs / 1000);
        const tierRep = Math.max(1, Math.ceil((tierRps * (1 + retryPct)) / capPerReplica));
        return [
          `${m}×`,
          fmt(tierRps, locale, 0),
          fmt(tierRps * 60, locale, 0),
          fmt(tierConc, locale, 1),
          fmt(tierRep, locale, 0),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "ذروة الطلبات مع هامش الأمان", "Buffered Peak RPS"),
            value: `${fmt(bufferedPeakRps, locale, 0)} RPS`,
            highlight: true,
          },
          {
            label: pick(locale, "الطلبات بالدقيقة / الساعة", "RPM / RPH"),
            value: `${fmt(rpm, locale, 0)} / ${fmt(rph, locale, 0)}`,
          },
          {
            label: pick(locale, "الحصة الشهرية (30.4 يوم)", "Monthly Quota (30.4d)"),
            value: fmt(monthlyQuota, locale, 0),
          },
          {
            label: pick(locale, "التزامن (قانون ليتل L=λW)", "Concurrency (Avg / Peak)"),
            value: `${fmt(avgConcurrency, locale, 1)} / ${fmt(peakConcurrency, locale, 1)}`,
          },
          {
            label: pick(locale, "حجم دلو الرموز (نافذة 10 ثوانٍ)", "Token-Bucket Burst (10s)"),
            value: `${fmt(tokenBucketBurst, locale, 0)} tokens`,
          },
          {
            label: pick(locale, "عدد النسخ المطلوبة (مع N+1)", "Replicas Needed (N+1)"),
            value: `${fmt(requiredReplicas, locale, 0)} (${fmt(minReplicasN1, locale, 0)})`,
          },
        ],
        breakdown: [
          { label: "Base Avg RPS", value: avgRps, color: "#0ea5e9" },
          { label: "Peak Spike Delta", value: Math.max(0, peakRps - avgRps), color: "#f59e0b" },
          { label: "429 Retry Buffer", value: Math.max(0, bufferedPeakRps - peakRps), color: "#ef4444" },
        ],
        schedule: {
          headers: [
            pick(locale, "المضاعف", "Spike"),
            "RPS",
            "RPM",
            pick(locale, "التزامن", "Concurrency"),
            pick(locale, "النسخ", "Replicas"),
          ],
          rows,
        },
      };
    },
  },
];
