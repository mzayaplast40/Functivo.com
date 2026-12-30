export interface ExpansionFaqItem {
  q: string;
  a: string;
}

export interface ExpansionSubrouteSeo {
  title: string; // <= 60 chars
  description: string; // <= 155 chars
  h1: string;
  intro: string;
}

export interface CreatorEarningsCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  disclaimer: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exampleLabel: string;
  exportCsvLabel: string;
  tabs: {
    youtube: string;
    shorts: string;
    tiktok: string;
    instagram: string;
    mix: string;
  };
  viewModes: {
    daily: string;
    perVideo: string;
    monthly: string;
  };
  rateModes: {
    rpm: string;
    cpm: string;
  };
  geoTiers: {
    tier1: string;
    tier2: string;
    tier3: string;
  };
  niches: {
    finance: string;
    tech: string;
    education: string;
    beauty: string;
    gaming: string;
    entertainment: string;
    general: string;
  };
  labels: {
    currency: string;
    nichePreset: string;
    audienceGeo: string;
    dailyViews: string;
    viewsPerVideo: string;
    videosPerMonth: string;
    monthlyViews: string;
    rpmUsd: string;
    cpmUsd: string;
    monetizedShare: string;
    creatorShare: string;
    adBlockPct: string;
    shortsViews: string;
    shortsRpm: string;
    tiktokViews: string;
    tiktokQualifiedPct: string;
    tiktokRpm: string;
    igViews: string;
    igBonusRpm: string;
    igSponsorCpm: string;
    igDeals: string;
    fbCrosspost: string;
    monthlyGrowth: string;
    taxPct: string;
    targetMonthlyIncome: string;
    includePlatform: string;
    low: string;
    expected: string;
    high: string;
    monthlyGross: string;
    monthlyNet: string;
    yearlyGross: string;
    yearlyNet: string;
    perVideo: string;
    blendedRpm: string;
    growthChartTitle: string;
    platformMixTitle: string;
    goalHeading: string;
    viewsNeededSuffix: string;
    projectionTableTitle: string;
    monthCol: string;
    monthlyCol: string;
    cumulativeCol: string;
    youtubeLongLabel: string;
    youtubeShortsLabel: string;
    tiktokLabel: string;
    igBonusLabel: string;
    igSponsorLabel: string;
    fbCrosspostLabel: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: readonly string[];
  faqTitle: string;
  faqs: readonly ExpansionFaqItem[];
  subroutes: {
    youtube: ExpansionSubrouteSeo;
    tiktok: ExpansionSubrouteSeo;
    instagram: ExpansionSubrouteSeo;
    "youtube-shorts": ExpansionSubrouteSeo;
  };
}

export interface AiTokenCostCopy {
  navName: string;
  shortDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  badge: string;
  heading: string;
  subtitle: string;
  lastUpdatedLabel: string;
  disclaimer: string;
  unverifiedLabel: string;
  shareLabel: string;
  copiedLabel: string;
  resetLabel: string;
  exportCsvLabel: string;
  privacyNote: string;
  tabs: {
    cost: string;
    compare: string;
    estimator: string;
    chat: string;
    budget: string;
  };
  scenarios: {
    chatbot: string;
    summarizer: string;
    codingAssistant: string;
  };
  providers: {
    openai: string;
    anthropic: string;
    google: string;
    custom: string;
  };
  labels: {
    provider: string;
    model: string;
    customName: string;
    inputPrice: string;
    cachedPrice: string;
    outputPrice: string;
    batchMultiplier: string;
    inputTokens: string;
    outputTokens: string;
    requestsPerDay: string;
    cachedSharePct: string;
    useBatchApi: string;
    useLongContext: string;
    tierActiveNotice: string;
    costPerRequest: string;
    costPer1k: string;
    dailyCost: string;
    monthlyCost: string;
    yearlyCost: string;
    cacheSavings: string;
    blendedPrice: string;
    monthlyTokens: string;
    inputCostShare: string;
    outputCostShare: string;
    compareHeading: string;
    compareHint: string;
    cheapestBadge: string;
    diffLabel: string;
    estimatorLabel: string;
    estimatorPlaceholder: string;
    estimatorLang: string;
    characters: string;
    words: string;
    estTokens: string;
    estRange: string;
    useInCalculator: string;
    chatHeading: string;
    systemTokens: string;
    ragTokens: string;
    userTokens: string;
    assistantTokens: string;
    turns: string;
    sessionsPerDay: string;
    turnCol: string;
    totalConvoCost: string;
    monthlySessionsCost: string;
    budgetHeading: string;
    monthlyBudgetUsd: string;
    maxReqDay: string;
    maxReqMonth: string;
    modelCol: string;
    subroutesHeading: string;
  };
  howToTitle: string;
  howToSteps: readonly string[];
  faqTitle: string;
  faqs: readonly ExpansionFaqItem[];
  subroutes: {
    gpt: ExpansionSubrouteSeo;
    claude: ExpansionSubrouteSeo;
    gemini: ExpansionSubrouteSeo;
    "token-counter-estimator": ExpansionSubrouteSeo;
  };
}

export interface ApiRateLimitCopy {
  navName: string;
  shortDesc: string;
}

export interface ExpansionPhase1Bundle {
  creatorEarnings: CreatorEarningsCopy;
  aiTokenCost: AiTokenCostCopy;
  apiRateLimit: ApiRateLimitCopy;
  relatedHeading: string;
  exploreNewHeading: string;
  exploreNewDesc: string;
  categoryLabels: {
    ecommerce: string;
    tech: string;
    trending: string;
  };
}
