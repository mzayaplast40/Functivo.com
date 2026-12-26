import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

export const PUBLISHING_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "website-earnings",
    category: "publishing",
    name: "Website & Blog Net Earnings",
    nameAr: "حاسبة أرباح المواقع والمدونات الشاملة",
    description: "Combine display ads, affiliate commissions, sponsorships, and digital products minus monthly expenses.",
    descriptionAr: "اجمع عوائد الإعلانات والتسويق بالعمولة والرعاية والمنتجات الرقمية مع خصم التكاليف الشهرية.",
    formula: "Net Profit = Ads + Affiliates + Sponsors + Products − Monthly Costs",
    fields: [
      { key: "ads", label: "Display Ad Revenue", labelAr: "دخل الإعلانات", defaultValue: 2400, min: 0 },
      { key: "aff", label: "Affiliate Commissions", labelAr: "عمولات التسويق بالعمولة", defaultValue: 1150, min: 0 },
      { key: "spons", label: "Sponsorships", labelAr: "الرعايات والمقالات المدفوعة", defaultValue: 800, min: 0 },
      { key: "products", label: "Digital Products / Subs", labelAr: "المنتجات الرقمية والاشتراكات", defaultValue: 950, min: 0 },
      { key: "costs", label: "Hosting, Content & Tools", labelAr: "الاستضافة والمحتوى والأدوات", defaultValue: 1200, min: 0 },
    ],
    examples: [
      {
        slug: "multi-stream-blog",
        title: "Multi-Stream Publisher Model",
        titleAr: "نموذج أرباح موقع متعدد المصادر",
        summary: "5,300 monthly revenue minus 1,200 operating costs.",
        summaryAr: "إيرادات 5,300 شهرياً مع مصروفات تشغيلية 1,200.",
        inputs: { ads: 2400, aff: 1150, spons: 800, products: 950, costs: 1200 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const ads = Math.max(0, num(v.ads, 2400));
      const aff = Math.max(0, num(v.aff, 1150));
      const sp = Math.max(0, num(v.spons, 800));
      const pr = Math.max(0, num(v.products, 950));
      const costs = Math.max(0, num(v.costs, 1200));
      const gross = ads + aff + sp + pr;
      const net = gross - costs;
      return {
        metrics: [
          { label: pick(locale, "صافي الربح الشهري", "Net Monthly Profit"), value: cur(net, locale, pref), highlight: true },
          { label: pick(locale, "إجمالي الإيرادات الشهرية", "Gross Monthly Revenue"), value: cur(gross, locale, pref) },
          { label: pick(locale, "هامش الربح", "Profit Margin"), value: pct(safeDiv(net, gross, 0) * 100, locale) },
          { label: pick(locale, "صافي الدخل السنوي", "Annualized Net"), value: cur(net * 12, locale, pref) },
        ],
        breakdown: [
          { label: pick(locale, "الإعلانات", "Ads"), value: ads, color: "#0284c7" },
          { label: pick(locale, "العمولة", "Affiliate"), value: aff, color: "#10b981" },
          { label: pick(locale, "الرعاية والمنتجات", "Sponsors & Products"), value: sp + pr, color: "#f59e0b" },
        ],
      };
    },
  },
  {
    slug: "page-rpm",
    category: "publishing",
    name: "Page RPM & Revenue Estimator",
    nameAr: "حاسبة العائد لكل ألف مشاهدة (Page RPM)",
    description: "Calculate publisher Page RPM from revenue and pageviews, plus projected monthly and annual earnings.",
    descriptionAr: "احسب العائد لكل ألف مشاهدة صفحة (Page RPM) مع تقدير الدخل الشهري والسنوي.",
    formula: "Page RPM = (Revenue ÷ Pageviews) × 1,000",
    fields: [
      { key: "revenue", label: "Monthly Revenue", labelAr: "الإيرادات الشهرية", defaultValue: 1850, min: 0 },
      { key: "views", label: "Monthly Pageviews", labelAr: "مشاهدات الصفحات شهرياً", defaultValue: 220000, min: 1 },
    ],
    examples: [
      {
        slug: "220k-views-rpm",
        title: "220k Monthly Views RPM",
        titleAr: "عائد 220 ألف مشاهدة شهرية",
        summary: "1,850 revenue across 220,000 pageviews.",
        summaryAr: "إيراد 1,850 من 220,000 مشاهدة صفحة.",
        inputs: { revenue: 1850, views: 220000 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const rev = Math.max(0, num(v.revenue, 1850));
      const views = Math.max(1, num(v.views, 220000));
      const rpm = (rev / views) * 1000;
      return {
        metrics: [
          { label: pick(locale, "العائد لكل ألف مشاهدة (Page RPM)", "Page RPM"), value: cur(rpm, locale, pref), highlight: true },
          { label: pick(locale, "الدخل لكل مليون مشاهدة", "Revenue per 1M Views"), value: cur(rpm * 1000, locale, pref) },
          { label: pick(locale, "الدخل السنوي المقدر", "Annualized Revenue"), value: cur(rev * 12, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "adsense-revenue",
    category: "publishing",
    name: "AdSense & Display Ad Forecast",
    nameAr: "تقدير أرباح AdSense والإعلانات",
    description: "Project clicks, monthly earnings, and effective Page RPM from traffic, CTR, and average CPC.",
    descriptionAr: "قدّر عدد النقرات والأرباح الشهرية وPage RPM بناءً على الزيارات ومعدل النقر وسعر النقرة.",
    formula: "Revenue = Pageviews × CTR × CPC",
    fields: [
      { key: "views", label: "Monthly Pageviews", labelAr: "مشاهدات الصفحات شهرياً", defaultValue: 150000, min: 1 },
      { key: "ctrPct", label: "Click-Through Rate CTR (%)", labelAr: "نسبة النقر CTR (%)", defaultValue: 1.6, min: 0.01, step: "0.1" },
      { key: "cpc", label: "Average CPC", labelAr: "متوسط سعر النقرة CPC", defaultValue: 0.35, min: 0.01, step: "0.01" },
    ],
    examples: [
      {
        slug: "adsense-150k-site",
        title: "150k Pageviews Display Site",
        titleAr: "موقع بـ 150 ألف مشاهدة شهرية",
        summary: "1.6% CTR and 0.35 CPC estimate.",
        summaryAr: "نسبة نقر 1.6% ومتوسط سعر نقرة 0.35.",
        inputs: { views: 150000, ctrPct: 1.6, cpc: 0.35 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const views = Math.max(1, num(v.views, 150000));
      const ctr = Math.max(0, num(v.ctrPct, 1.6)) / 100;
      const cpc = Math.max(0, num(v.cpc, 0.35));
      const clicks = views * ctr;
      const rev = clicks * cpc;
      const rpm = (rev / views) * 1000;
      return {
        metrics: [
          { label: pick(locale, "الأرباح الشهرية المقدرة", "Estimated Monthly Revenue"), value: cur(rev, locale, pref), highlight: true },
          { label: pick(locale, "عدد النقرات الشهري", "Monthly Clicks"), value: fmt(clicks, locale, 0) },
          { label: pick(locale, "العائد لكل ألف مشاهدة", "Effective Page RPM"), value: cur(rpm, locale, pref) },
          { label: pick(locale, "الأرباح السنوية", "Annual Forecast"), value: cur(rev * 12, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "ad-ctr-cpm-cpc",
    category: "publishing",
    name: "Ad Metrics: CTR, CPM, CPC & eCPM",
    nameAr: "حاسبة مؤشرات الإعلانات (CTR / CPM / CPC / eCPM)",
    description: "Calculate click-through rate, cost per thousand impressions, cost per click, and eCPM in one view.",
    descriptionAr: "احسب معدل النقر والتكلفة لكل ألف ظهور وتكلفة النقرة والعائد الفعلي في شاشة واحدة.",
    formula: "CTR = Clicks ÷ Impr × 100  |  CPM = Spend ÷ Impr × 1,000",
    fields: [
      { key: "spend", label: "Campaign Spend / Ad Revenue", labelAr: "الإنفاق أو العائد الإعلاني", defaultValue: 1200, min: 0 },
      { key: "impr", label: "Ad Impressions", labelAr: "مرات الظهور الإعلانية", defaultValue: 250000, min: 1 },
      { key: "clicks", label: "Total Clicks", labelAr: "إجمالي النقرات", defaultValue: 3250, min: 0 },
    ],
    examples: [
      {
        slug: "campaign-250k-impr",
        title: "250k Impression Campaign",
        titleAr: "حملة بـ 250 ألف ظهور",
        summary: "1,200 spend generating 3,250 clicks.",
        summaryAr: "إنفاق 1,200 وتحقيق 3,250 نقرة.",
        inputs: { spend: 1200, impr: 250000, clicks: 3250 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const spend = Math.max(0, num(v.spend, 1200));
      const impr = Math.max(1, num(v.impr, 250000));
      const clicks = Math.max(0, num(v.clicks, 3250));
      const ctr = (clicks / impr) * 100;
      const cpm = (spend / impr) * 1000;
      const cpc = safeDiv(spend, clicks, 0);
      return {
        metrics: [
          { label: pick(locale, "التكلفة/العائد لكل 1000 ظهور (CPM)", "CPM / eCPM"), value: cur(cpm, locale, pref), highlight: true },
          { label: pick(locale, "معدل النقر (CTR)", "CTR (%)"), value: pct(ctr, locale, 2) },
          { label: pick(locale, "متوسط تكلفة النقرة (CPC)", "CPC"), value: cur(cpc, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "ad-fill-rate",
    category: "publishing",
    name: "Ad Inventory Fill Rate & Opportunity",
    nameAr: "حاسبة معدل ملء الإعلانات (Fill Rate)",
    description: "Evaluate ad fill efficiency, unfilled requests, and potential upside from optimizing waterfall or header bidding.",
    descriptionAr: "احسب نسبة امتلاء الطلبات الإعلانية وعدد الفرص المهدرة والقيمة المتوقعة لتحسينها.",
    formula: "Fill Rate = Served Impressions ÷ Ad Requests × 100",
    fields: [
      { key: "requests", label: "Total Ad Requests", labelAr: "إجمالي طلبات الإعلان", defaultValue: 500000, min: 1 },
      { key: "served", label: "Served Impressions", labelAr: "مرات الظهور الفعلية", defaultValue: 410000, min: 0 },
      { key: "refCpm", label: "Reference eCPM", labelAr: "متوسط eCPM المرجعي", defaultValue: 2.8, min: 0, step: "0.1" },
    ],
    examples: [
      {
        slug: "82pct-fill-audit",
        title: "82% Fill Rate Inventory Audit",
        titleAr: "فحص كفاءة مخزون إعلاني 82%",
        summary: "410k served out of 500k requests at 2.80 eCPM.",
        summaryAr: "410 آلاف ظهور من أصل 500 ألف طلب.",
        inputs: { requests: 500000, served: 410000, refCpm: 2.8 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const req = Math.max(1, num(v.requests, 500000));
      const served = Math.min(req, Math.max(0, num(v.served, 410000)));
      const cpm = Math.max(0, num(v.refCpm, 2.8));
      const fill = (served / req) * 100;
      const unfilled = req - served;
      const lostRev = (unfilled / 1000) * cpm;
      return {
        metrics: [
          { label: pick(locale, "معدل الامتلاء (Fill Rate)", "Fill Rate"), value: pct(fill, locale), highlight: true },
          { label: pick(locale, "طلبات غير مملوءة", "Unfilled Requests"), value: fmt(unfilled, locale, 0) },
          { label: pick(locale, "القيمة الممكن استردادها", "Unfilled Potential"), value: cur(lostRev, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "affiliate-epc",
    category: "publishing",
    name: "Affiliate Marketing Conversions & EPC",
    nameAr: "حاسبة أرباح التسويق بالعمولة (EPC)",
    description: "Calculate Earnings Per Click (EPC), conversion volume after refunds, and campaign ROI.",
    descriptionAr: "احسب الربح لكل نقرة (EPC) وصافي العمولات بعد المرتجعات وعائد الحملة.",
    formula: "EPC = Net Affiliate Commissions ÷ Outbound Clicks",
    fields: [
      { key: "clicks", label: "Outbound Affiliate Clicks", labelAr: "نقرات روابط العمولة", defaultValue: 4500, min: 1 },
      { key: "convPct", label: "Conversion Rate (%)", labelAr: "معدل التحويل (%)", defaultValue: 3.2, min: 0, step: "0.1" },
      { key: "commSale", label: "Commission per Sale", labelAr: "العمولة لكل مبيعة", defaultValue: 28, min: 0 },
      { key: "refundPct", label: "Refund / Cancel Rate (%)", labelAr: "نسبة الإلغاء والاسترداد (%)", defaultValue: 8, min: 0, max: 90 },
      { key: "adCost", label: "Traffic / Content Cost", labelAr: "تكلفة الترويج والمحتوى", defaultValue: 600, min: 0 },
    ],
    examples: [
      {
        slug: "affiliate-4500-clicks",
        title: "4,500 Clicks Affiliate Funnel",
        titleAr: "حملة تسويق بالعمولة 4,500 نقرة",
        summary: "3.2% conversion at 28 commission and 8% refund rate.",
        summaryAr: "تحويل 3.2% بعمولة 28 ومرتجعات 8%.",
        inputs: { clicks: 4500, convPct: 3.2, commSale: 28, refundPct: 8, adCost: 600 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const clicks = Math.max(1, num(v.clicks, 4500));
      const sales = clicks * (Math.max(0, num(v.convPct, 3.2)) / 100);
      const netSales = sales * (1 - Math.min(95, Math.max(0, num(v.refundPct, 8))) / 100);
      const grossComm = netSales * Math.max(0, num(v.commSale, 28));
      const cost = Math.max(0, num(v.adCost, 600));
      const net = grossComm - cost;
      const epc = grossComm / clicks;
      return {
        metrics: [
          { label: pick(locale, "الربح لكل نقرة (EPC)", "Earnings Per Click (EPC)"), value: cur(epc, locale, pref), highlight: true },
          { label: pick(locale, "صافي الربح بعد التكلفة", "Net Campaign Profit"), value: cur(net, locale, pref) },
          { label: pick(locale, "المبيعات الصافية", "Net Valid Sales"), value: fmt(netSales, locale, 1) },
          { label: pick(locale, "عائد الاستثمار (ROI)", "Campaign ROI"), value: pct(cost > 0 ? (net / cost) * 100 : 100, locale) },
        ],
      };
    },
  },
  {
    slug: "sponsored-post-pricing",
    category: "publishing",
    name: "Sponsored Post & Brand Deal Pricing",
    nameAr: "حاسبة تسعير المقالات المدفوعة والرعاية",
    description: "Price sponsored articles using reach CPM, production effort, exclusivity, and usage-rights premiums.",
    descriptionAr: "سعّر المقالات المدفوعة والعقود الإعلانية بناءً على الوصول وتكلفة الإنتاج وعلاوة الحصرية.",
    formula: "Quote = (Reach ÷ 1,000 × CPM + Production) × (1 + Rights %)",
    fields: [
      { key: "reach", label: "Expected Article Views", labelAr: "المشاهدات المتوقعة للمقال", defaultValue: 18000, min: 100 },
      { key: "cpm", label: "Base Sponsorship CPM", labelAr: "سعر الرعاية لكل 1000 مشاهدة", defaultValue: 35, min: 1 },
      { key: "prod", label: "Production & Writing Cost", labelAr: "تكلفة الكتابة والإنتاج", defaultValue: 250, min: 0 },
      { key: "rightsPct", label: "Exclusivity / Usage Premium (%)", labelAr: "علاوة الحصرية والحقوق (%)", defaultValue: 25, min: 0 },
    ],
    examples: [
      {
        slug: "sponsored-18k-reach",
        title: "Sponsored Deep-Dive Quote",
        titleAr: "تسعير مراجعة مدفوعة (18 ألف مشاهدة)",
        summary: "35 CPM plus 250 production and 25% exclusivity.",
        summaryAr: "35 لكل ألف ظهور + 250 إنتاج + 25% حصرية.",
        inputs: { reach: 18000, cpm: 35, prod: 250, rightsPct: 25 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const mediaVal = (Math.max(0, num(v.reach, 18000)) / 1000) * Math.max(0, num(v.cpm, 35));
      const base = mediaVal + Math.max(0, num(v.prod, 250));
      const quote = base * (1 + Math.max(0, num(v.rightsPct, 25)) / 100);
      return {
        metrics: [
          { label: pick(locale, "السعر المقترح للرعاية", "Recommended Quote"), value: cur(quote, locale, pref), highlight: true },
          { label: pick(locale, "قيمة الوصول الإعلامي", "Media Reach Value"), value: cur(mediaVal, locale, pref) },
          { label: pick(locale, "علاوة الحصرية المضافة", "Exclusivity Uplift"), value: cur(quote - base, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "media-kit-pricing",
    category: "publishing",
    name: "Creator Media Kit Bundle Pricing",
    nameAr: "حاسبة تسعير باقات Media Kit",
    description: "Bundle blog articles, social reels, and newsletter placements with package discount calculation.",
    descriptionAr: "سعّر حزم الظهور المتكاملة (مقال + سوشيال + نشرة بريدية) مع خصم الباقة.",
    formula: "Bundle Price = (Blog + Social + Newsletter) × (1 − Discount %)",
    fields: [
      { key: "blog", label: "Dedicated Blog Placement", labelAr: "باقة المقال المخصص", defaultValue: 750, min: 0 },
      { key: "social", label: "Social Reels / Posts", labelAr: "منشورات وفيديوهات السوشيال", defaultValue: 550, min: 0 },
      { key: "news", label: "Newsletter Spotlight", labelAr: "ظهور في النشرة البريدية", defaultValue: 400, min: 0 },
      { key: "discPct", label: "Bundle Discount (%)", labelAr: "خصم الباقة المجمعة (%)", defaultValue: 15, min: 0, max: 60 },
    ],
    examples: [
      {
        slug: "full-creator-bundle",
        title: "Full Omnichannel Sponsor Pack",
        titleAr: "باقة رعاية متكاملة",
        summary: "Blog + Social + Newsletter with 15% multi-channel discount.",
        summaryAr: "مقال + سوشيال + نشرة بخصم باقة 15%.",
        inputs: { blog: 750, social: 550, news: 400, discPct: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const sum = Math.max(0, num(v.blog, 750)) + Math.max(0, num(v.social, 550)) + Math.max(0, num(v.news, 400));
      const disc = Math.min(80, Math.max(0, num(v.discPct, 15))) / 100;
      const finalPrice = sum * (1 - disc);
      return {
        metrics: [
          { label: pick(locale, "سعر الباقة النهائي", "Final Bundle Price"), value: cur(finalPrice, locale, pref), highlight: true },
          { label: pick(locale, "إجمالي القيمة المنفردة", "A-La-Carte Value"), value: cur(sum, locale, pref) },
          { label: pick(locale, "قيمة الخصم للعميل", "Client Savings"), value: cur(sum - finalPrice, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "newsletter-revenue",
    category: "publishing",
    name: "Newsletter Sponsorship & Affiliates",
    nameAr: "حاسبة أرباح النشرة البريدية",
    description: "Estimate per-issue and monthly newsletter income from list size, open rate, sponsor CPM, and link clicks.",
    descriptionAr: "قدّر أرباح كل إصدار والربح الشهري للنشرة البريدية من حجم القائمة ونسبة الفتح والرعايات.",
    formula: "Issue Income = (Opens ÷ 1,000 × CPM) + Click Affiliate Revenue",
    fields: [
      { key: "subs", label: "Active Subscribers", labelAr: "عدد المشتركين النشطين", defaultValue: 25000, min: 1 },
      { key: "openPct", label: "Open Rate (%)", labelAr: "معدل الفتح (%)", defaultValue: 42, min: 1, max: 100 },
      { key: "sponsorCpm", label: "Sponsor CPM (per 1k opens)", labelAr: "عائد الرعاية لكل 1000 فتح", defaultValue: 28, min: 0 },
      { key: "issuesMonth", label: "Issues per Month", labelAr: "عدد الرسائل شهرياً", defaultValue: 4, min: 1 },
    ],
    examples: [
      {
        slug: "weekly-25k-newsletter",
        title: "Weekly 25k Subscriber Newsletter",
        titleAr: "نشرة أسبوعية لـ 25 ألف مشترك",
        summary: "42% open rate with 28 sponsor CPM across 4 issues/month.",
        summaryAr: "معدل فتح 42% مع 4 رسائل شهرياً.",
        inputs: { subs: 25000, openPct: 42, sponsorCpm: 28, issuesMonth: 4 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const opens = Math.max(1, num(v.subs, 25000)) * (Math.min(100, Math.max(1, num(v.openPct, 42))) / 100);
      const perIssue = (opens / 1000) * Math.max(0, num(v.sponsorCpm, 28));
      const monthly = perIssue * Math.max(1, num(v.issuesMonth, 4));
      return {
        metrics: [
          { label: pick(locale, "الدخل الشهري المقدر", "Monthly Newsletter Revenue"), value: cur(monthly, locale, pref), highlight: true },
          { label: pick(locale, "عائد كل رسالة", "Revenue per Issue"), value: cur(perIssue, locale, pref) },
          { label: pick(locale, "متوسط الفتح لكل رسالة", "Opens per Issue"), value: fmt(opens, locale, 0) },
        ],
      };
    },
  },
  {
    slug: "digital-product-profit",
    category: "publishing",
    name: "Digital Product Launch & Break-Even",
    nameAr: "حاسبة أرباح المنتجات الرقمية ونقطة التعادل",
    description: "Calculate net profit after payment gateway fees, fixed creation cost, and break-even units.",
    descriptionAr: "احسب صافي ربح الدورات أو القوالب الرقمية بعد عمولات الدفع ونقطة التعادل بالوحدات.",
    formula: "Break-Even Units = Fixed Costs ÷ [Price × (1 − Fee %) − Unit Cost]",
    fields: [
      { key: "price", label: "Product Price", labelAr: "سعر المنتج الرقمي", defaultValue: 49, min: 1 },
      { key: "units", label: "Expected Units Sold", labelAr: "المبيعات المتوقعة (وحدة)", defaultValue: 180, min: 1 },
      { key: "gatewayPct", label: "Payment Gateway Fee (%)", labelAr: "عمولة بوابة الدفع (%)", defaultValue: 4.5, min: 0, max: 50 },
      { key: "fixedCost", label: "Fixed Production & Launch Cost", labelAr: "تكلفة الإنتاج والإطلاق الثابتة", defaultValue: 2200, min: 0 },
    ],
    examples: [
      {
        slug: "course-180-sales",
        title: "$49 Digital Course Launch",
        titleAr: "إطلاق منتج رقمي بسعر 49",
        summary: "180 sales with 4.5% gateway fee and 2,200 launch cost.",
        summaryAr: "180 عملية بيع مع عمولة دفع 4.5% وتكلفة ثابتة 2,200.",
        inputs: { price: 49, units: 180, gatewayPct: 4.5, fixedCost: 2200 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(0.01, num(v.price, 49));
      const units = Math.max(0, num(v.units, 180));
      const fee = Math.min(90, Math.max(0, num(v.gatewayPct, 4.5))) / 100;
      const fixed = Math.max(0, num(v.fixedCost, 2200));
      const netPerUnit = price * (1 - fee);
      const gross = price * units;
      const netProfit = netPerUnit * units - fixed;
      const beUnits = Math.ceil(fixed / Math.max(0.01, netPerUnit));
      return {
        metrics: [
          { label: pick(locale, "صافي الربح", "Net Profit"), value: cur(netProfit, locale, pref), highlight: true },
          { label: pick(locale, "نقطة التعادل (بالوحدات)", "Break-Even Units"), value: `${beUnits}` },
          { label: pick(locale, "إجمالي المبيعات", "Gross Sales"), value: cur(gross, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "content-roi",
    category: "publishing",
    name: "SEO Content Marketing ROI",
    nameAr: "حاسبة عائد الاستثمار في المحتوى",
    description: "Measure attributed revenue, gross margin contribution, break-even visits, and ROI of content articles.",
    descriptionAr: "احسب العائد المنسوب للمحتوى وهامش المساهمة وعدد الزيارات المطلوبة للتعادل.",
    formula: "Content ROI = (Gross Contribution − Content Cost) ÷ Content Cost × 100",
    fields: [
      { key: "visits", label: "Organic Visits", labelAr: "الزيارات العضوية", defaultValue: 35000, min: 1 },
      { key: "convPct", label: "Lead / Sale Conversion (%)", labelAr: "نسبة التحويل (%)", defaultValue: 1.8, min: 0, step: "0.1" },
      { key: "orderVal", label: "Average Order Value", labelAr: "متوسط قيمة الطلب", defaultValue: 95, min: 0 },
      { key: "marginPct", label: "Gross Margin (%)", labelAr: "هامش الربح الإجمالي (%)", defaultValue: 65, min: 1, max: 100 },
      { key: "cost", label: "Content & SEO Cost", labelAr: "تكلفة المحتوى والتحسين", defaultValue: 4500, min: 1 },
    ],
    examples: [
      {
        slug: "seo-hub-roi",
        title: "35k Visits SEO Cluster ROI",
        titleAr: "عائد حزمة محتوى SEO بـ 35 ألف زيارة",
        summary: "1.8% conversion on 95 AOV at 65% gross margin.",
        summaryAr: "معدل تحويل 1.8% ومتوسط طلب 95 بهامش 65%.",
        inputs: { visits: 35000, convPct: 1.8, orderVal: 95, marginPct: 65, cost: 4500 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const visits = Math.max(1, num(v.visits, 35000));
      const conv = Math.max(0, num(v.convPct, 1.8)) / 100;
      const aov = Math.max(0, num(v.orderVal, 95));
      const margin = Math.min(1, Math.max(0.01, num(v.marginPct, 65) / 100));
      const cost = Math.max(1, num(v.cost, 4500));
      const contrib = visits * conv * aov * margin;
      const net = contrib - cost;
      const roi = (net / cost) * 100;
      const contribPerVisit = Math.max(0.0001, conv * aov * margin);
      return {
        metrics: [
          { label: pick(locale, "عائد الاستثمار في المحتوى (ROI)", "Content ROI"), value: pct(roi, locale), highlight: true },
          { label: pick(locale, "صافي الربح المنسوب", "Net Profit Contribution"), value: cur(net, locale, pref) },
          { label: pick(locale, "الزيارات المطلوبة للتعادل", "Break-Even Visits"), value: fmt(cost / contribPerVisit, locale, 0) },
        ],
      };
    },
  },
  {
    slug: "traffic-revenue-goal",
    category: "publishing",
    name: "Traffic & Revenue Growth Goal Planner",
    nameAr: "مخطط هدف الزيارات والإيرادات",
    description: "Find required monthly pageviews and estimated months to reach an income goal at a compound growth rate.",
    descriptionAr: "احسب مشاهدات الصفحات اللازمة وعدد الأشهر المطلوبة لتحقيق دخل شهري مستهدف وفق معدل النمو.",
    formula: "Required Views = (Target Revenue ÷ Page RPM) × 1,000",
    fields: [
      { key: "curViews", label: "Current Monthly Pageviews", labelAr: "المشاهدات الشهرية الحالية", defaultValue: 40000, min: 100 },
      { key: "targetRev", label: "Target Monthly Revenue", labelAr: "الدخل الشهري المستهدف", defaultValue: 3000, min: 1 },
      { key: "rpm", label: "Estimated Page RPM", labelAr: "متوسط العائد لكل ألف مشاهدة", defaultValue: 12, min: 0.5, step: "0.5" },
      { key: "growthPct", label: "Monthly Traffic Growth (%)", labelAr: "النمو الشهري للزيارات (%)", defaultValue: 10, min: 0.5, step: "0.5" },
    ],
    examples: [
      {
        slug: "grow-to-3000-mo",
        title: "Path to 3,000/mo Publisher Income",
        titleAr: "خطة الوصول لدخل 3,000 شهرياً",
        summary: "Growing from 40k views at 10%/mo and 12 RPM.",
        summaryAr: "نمو من 40 ألف مشاهدة بمعدل 10% شهرياً.",
        inputs: { curViews: 40000, targetRev: 3000, rpm: 12, growthPct: 10 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const curV = Math.max(100, num(v.curViews, 40000));
      const tgtRev = Math.max(1, num(v.targetRev, 3000));
      const rpm = Math.max(0.1, num(v.rpm, 12));
      const g = Math.max(0.001, num(v.growthPct, 10) / 100);
      const reqViews = (tgtRev / rpm) * 1000;
      const curRev = (curV / 1000) * rpm;
      const months = reqViews <= curV ? 0 : Math.ceil(Math.log(reqViews / curV) / Math.log(1 + g));
      return {
        metrics: [
          { label: pick(locale, "المشاهدات المطلوبة شهرياً", "Required Monthly Pageviews"), value: fmt(reqViews, locale, 0), highlight: true },
          { label: pick(locale, "المدة التقديرية للوصول", "Estimated Months to Goal"), value: `${months} ${pick(locale, "شهر", "mo")}` },
          { label: pick(locale, "الدخل الحالي المقدر", "Current Monthly Revenue"), value: cur(curRev, locale, pref) },
        ],
      };
    },
  },
];
