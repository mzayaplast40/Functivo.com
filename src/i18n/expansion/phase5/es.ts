import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";

export const EXPANSION_PHASE5_ES: ExpansionPhase5Bundle = {
  emergencyFund: {
    navName: "Emergency Fund & Cash Runway Planner",
    shortDesc:
      "Calculate your essential cash runway in months, personalized 3-to-12 month targets, HYSA compound yield, and tiered reserve strategies.",
    seoTitle: "Emergency Fund & Cash Runway Planner | Functivo",
    seoDescription:
      "Calculate exact months of emergency fund cash runway, stability targets, HYSA compound interest earnings, and multi-tier bank reserve allocations.",
    badge: "Upgraded · Safety Net Planner",
    heading: "Emergency Fund Runway & Safety Reserve Planner",
    subtitle:
      "Know exactly how long your money lasts in a crisis, discover your personalized 3-to-12 month reserve target, and compare HYSA yields.",
    lastUpdatedLabel: "Guidelines calibrated",
    privacyNote: "Your financial numbers are calculated in-browser and never saved to a server.",
    saveLocalLabel: "Save my emergency reserve inputs",
    shareLabel: "Share Plan",
    copiedLabel: "Link Copied",
    resetLabel: "Reset",
    exportCsvLabel: "Export Plan CSV",
    tabs: {
      runway: "Runway Calculator",
      target: "Stability Target",
      hysa: "HYSA vs Checking",
      tiered: "3-Tier Strategy",
    },
    presets: {
      stable_single: "Salaried Renter ($3.2k/mo)",
      family_dependents: "Family Homeowner ($5.4k/mo)",
      freelance_variable: "Freelance Variable ($4.2k/mo)",
    },
    stabilityOptions: {
      dual_salaried: "Dual Salaried Earners (3 Months Base)",
      single_salaried: "Single Salaried Earner (6 Months Base)",
      commission_freelance: "Freelance / Commission (9 Months Base)",
      business_volatile: "Business Owner / High Risk (12 Months Base)",
    },
    housingOptions: {
      renter: "Renter (No Home Repairs)",
      homeowner: "Homeowner (+1 Month Maintenance)",
    },
    dependentOptions: {
      none: "No Dependents (0)",
      one_two: "1–2 Dependents (+1 Month)",
      three_plus: "3+ Dependents (+2 Months)",
    },
    labels: {
      currency: "Currency",
      quickPreset: "Quick Profile Preset",
      monthlyExpenses: "Essential Monthly Expenses",
      currentSavings: "Current Emergency Savings",
      monthlyContribution: "Monthly Contribution",
      hysaApyPct: "High-Yield Savings APY (%)",
      checkingApyPct: "Standard Checking APY (%)",
      incomeStability: "Income Stability",
      dependents: "Household Dependents",
      housingType: "Housing Situation",
      targetMonths: "Coverage Goal (Months)",
      taxRatePct: "Marginal Tax Rate (%)",
    },
    results: {
      runwayMonths: "Cash Runway",
      runwayDays: "Estimated Survival Days",
      runwayStatus: "Safety Assessment",
      targetSafetyNet: "Target Reserve Amount",
      savingsShortfall: "Remaining Savings Gap",
      timeToGoal: "Months to Fully Funded",
      interestEarnedSaving: "Interest Earned While Saving",
      hysaExtraEarnings: "HYSA Extra Earnings (5 Yrs)",
      tier1Checking: "Tier 1: Instant Checking",
      tier2Hysa: "Tier 2: Liquid HYSA",
      tier3ShortCd: "Tier 3: Short CD / T-Bills",
      progressToGoal: "Progress to Goal",
    },
    statuses: {
      critical: "Critical (< 1 Month)",
      vulnerable: "Vulnerable (1–3 Months)",
      healthy: "Healthy (3–6 Months)",
      robust: "Robust (6–12 Months)",
      surplus: "Surplus (> 12 Months)",
    },
    subroutes: {
      runway: {
        title: "Cash Runway Calculator | Functivo",
        description: "Model how many days, weeks, and months your current liquid savings will support your essential household living costs.",
        heading: "Emergency Cash Runway Calculator",
        intro:
          "Model how many days, weeks, and months your current liquid savings will support your essential household living costs.",
      },
      "target-months": {
        title: "Emergency Fund Target Calculator | Functivo",
        description: "Determine your optimal reserve size—3, 6, 9, or 12 months—calibrated to career stability, dependents, and homeownership.",
        heading: "Personalized Emergency Fund Target Calculator",
        intro:
          "Determine your optimal reserve size—3, 6, 9, or 12 months—calibrated to career stability, dependents, and homeownership.",
      },
      "hysa-growth": {
        title: "HYSA vs Checking Growth Calculator | Functivo",
        description: "Compare compound interest and purchasing power protection when keeping your emergency cash in a 4%+ HYSA vs a 0.05% checking account.",
        heading: "High-Yield Savings vs. Checking Account Growth",
        intro:
          "Compare compound interest and purchasing power protection when keeping your emergency cash in a 4%+ HYSA vs a 0.05% checking account.",
      },
      "tiered-strategy": {
        title: "Tiered Emergency Reserve Strategy | Functivo",
        description: "Structure emergency funds across Tier 1 instant checking cash, Tier 2 liquid high-yield savings, and Tier 3 short-term treasury bills.",
        heading: "3-Tier Emergency Reserve Allocation Strategy",
        intro:
          "Structure emergency funds across Tier 1 instant checking cash, Tier 2 liquid high-yield savings, and Tier 3 short-term treasury bills.",
      },
    },
    howToTitle: "How to Build and Optimize an Emergency Fund",
    howToSteps: [
      "Audit your essential baseline expenses (rent/mortgage, utilities, food, insurance, debt minimums).",
      "Calculate your personal runway and select a 3 to 12-month target based on income stability.",
      "Place 1 month of expenses in checking for immediate debit card access and the rest in an FDIC-insured HYSA.",
      "Automate a fixed monthly transfer on payday until reaching 100% of your target reserve.",
    ],
    faqTitle: "Frequently Asked Questions: Emergency Funds",
    faqs: [
      {
        q: "How many months of expenses should I save for an emergency?",
        a: "The classic rule is 3 to 6 months of essential expenses for dual-income salaried households. Single earners, commission workers, freelancers, and small business owners should aim for 9 to 12 months to absorb unpredictable dry spells.",
      },
      {
        q: "Where should I keep my emergency fund?",
        a: "Keep 1 month of expenses in your regular checking account for instant ATM/debit card emergencies. Store the rest in a high-yield savings account (HYSA) paying 4% to 5%+ APY with FDIC insurance and 1-business-day transfer availability.",
      },
      {
        q: "Should I pay off high-interest debt before building an emergency fund?",
        a: "Build a starter emergency fund of 1 month of essential expenses ($1,000 to $3,000) first to avoid taking on new debt during minor emergencies. Then aggressively pay down high-APR credit cards before funding your full 3-to-6 month reserve.",
      },
      {
        q: "What qualifies as a genuine emergency?",
        a: "Genuine emergencies are unexpected, urgent, and necessary—such as sudden job loss, major medical deductibles, essential car repairs, or critical home systems failures. Vacations, holiday gifts, and predictable annual expenses are not emergencies.",
      },
      {
        q: "Can I invest my emergency fund in index funds or stocks?",
        a: "No. Stock markets can drop 20% to 40% during recessions—precisely when layoffs and emergencies spike. Emergency funds exist for capital preservation and liquidity, not investment growth.",
      },
    ],
  },
  retirementFire: {
    navName: "Retirement, 401(k) & FIRE Planner",
    shortDesc:
      "Calculate your FIRE retirement number, years to financial independence, Safe Withdrawal Rates, and Coast, Lean, and Fat FIRE milestones.",
    seoTitle: "Retirement, 401(k) & FIRE Planner | Functivo",
    seoDescription:
      "Calculate your FIRE retirement number using safe withdrawal rates, project years to financial independence, and model Coast, Lean, and Fat FIRE tiers.",
    badge: "Upgraded · Financial Independence",
    heading: "Retirement / 401(k) & FIRE Number Planner",
    subtitle:
      "Model your path to Financial Independence and Early Retirement with real compounding, SWR stress-testing, and Coast FIRE analytics.",
    lastUpdatedLabel: "Trinity study calibrated",
    privacyNote: "Calculations run client-side in your browser; your net worth and savings stay completely private.",
    saveLocalLabel: "Save my FIRE projection inputs",
    shareLabel: "Share Plan",
    copiedLabel: "Link Copied",
    resetLabel: "Reset",
    exportCsvLabel: "Export Schedule CSV",
    tabs: {
      "fire-number": "FIRE Number",
      "coast-fire": "Coast FIRE",
      "lean-fat": "Lean vs Fat FIRE",
      drawdown: "Drawdown & SWR",
    },
    presets: {
      young_accumulator: "Young Accumulator (Age 28, $2.2k/mo)",
      mid_career_family: "Mid-Career Family (Age 38, $3.5k/mo)",
      coast_fire_achiever: "Coast FIRE Milestone (Age 32)",
    },
    labels: {
      currency: "Currency",
      quickPreset: "Quick Profile Preset",
      currentAge: "Current Age",
      targetRetirementAge: "Target Retirement Age",
      currentInvested: "Current Invested Portfolio",
      annualExpenses: "Annual Retirement Expenses",
      monthlySavings: "Monthly Investment Amount",
      expectedReturnPct: "Real Annual Return (% after inflation)",
      safeWithdrawalRatePct: "Safe Withdrawal Rate (%)",
      inflationRatePct: "Post-Retirement Inflation (%)",
      drawdownYears: "Retirement Horizon (Years)",
    },
    results: {
      targetNestEgg: "Target FIRE Nest Egg",
      fireMultiple: "Expense Multiple",
      yearsToFire: "Years Until FIRE",
      fireTargetAge: "Target FIRE Age",
      totalContributed: "Total Money Invested",
      compoundGains: "Compound Investment Growth",
      coastFireNumber: "Coast FIRE Target Today",
      coastStatus: "Coast FIRE Status",
      leanFireTarget: "Lean FIRE Target (75%)",
      regularFireTarget: "Regular FIRE Target (100%)",
      fatFireTarget: "Fat FIRE Target (150%)",
      baristaFireTarget: "Barista FIRE Target (50%)",
      drawdownSurvival: "Portfolio Survival Horizon",
    },
    subroutes: {
      "fire-number": {
        title: "FIRE Number Calculator: 4% SWR Rule | Functivo",
        description: "Compute your exact financial independence target using the 25x rule or custom Safe Withdrawal Rates from 3.0% to 5.0%.",
        heading: "FIRE Number & Safe Withdrawal Rate Calculator",
        intro:
          "Compute your exact financial independence target using the 25x rule or custom Safe Withdrawal Rates from 3.0% to 5.0%.",
      },
      "coast-fire": {
        title: "Coast FIRE Calculator: Early Savings Growth | Functivo",
        description: "Discover how much invested capital you need today so compound interest alone will fully fund your traditional retirement without another penny saved.",
        heading: "Coast FIRE Milestone & Growth Projection",
        intro:
          "Discover how much invested capital you need today so compound interest alone will fully fund your traditional retirement without another penny saved.",
      },
      "lean-vs-fat": {
        title: "Lean vs Fat FIRE Lifestyle Comparison | Functivo",
        description: "Compare four distinct financial independence lifestyle budgets side by side to see how expenses affect your retirement timeline.",
        heading: "Lean, Regular, Fat & Barista FIRE Tiers",
        intro:
          "Compare four distinct financial independence lifestyle budgets side by side to see how expenses affect your retirement timeline.",
      },
      "withdrawal-strategy": {
        title: "Retirement Drawdown & SWR Longevity | Functivo",
        description: "Simulate a 30-year to 50-year retirement drawdown schedule factoring in annual inflation adjustments and market volatility.",
        heading: "Portfolio Drawdown & Withdrawal Stress-Test",
        intro:
          "Simulate a 30-year to 50-year retirement drawdown schedule factoring in annual inflation adjustments and market volatility.",
      },
    },
    howToTitle: "How to Plan for Financial Independence and FIRE",
    howToSteps: [
      "Calculate your anticipated annual retirement living expenses in today's dollars.",
      "Divide annual expenses by your Safe Withdrawal Rate (e.g. 4% = 25x expenses, 3.5% = 28.6x expenses) to find your target nest egg.",
      "Invest monthly in diversified, low-cost broad-market index funds (stocks and bonds).",
      "Track your Coast FIRE milestone to understand when your baseline retirement is guaranteed.",
    ],
    faqTitle: "Frequently Asked Questions: Retirement & FIRE",
    faqs: [
      {
        q: "What is the FIRE 4% Rule?",
        a: "Originating from the 1998 Trinity Study, the 4% rule states that an investor with a 50/50 to 75/25 stock/bond portfolio can withdraw 4% of their initial portfolio in Year 1, adjusted for inflation each subsequent year, with a 95%+ probability of lasting 30 years.",
      },
      {
        q: "Is a 4% withdrawal rate safe for early retirees with a 40+ year horizon?",
        a: "For retirements spanning 40 to 50 years, most financial researchers recommend a more conservative Safe Withdrawal Rate between 3.25% and 3.5% (approx. 28x to 31x annual expenses) or adopting flexible spending rules during market downturns.",
      },
      {
        q: "What is Coast FIRE?",
        a: "Coast FIRE is the milestone where your current invested assets are already large enough that, without investing another dollar, compound growth will naturally grow to your full retirement nest egg by traditional retirement age (e.g. age 65).",
      },
      {
        q: "What is the difference between Lean FIRE and Fat FIRE?",
        a: "Lean FIRE targets a minimalist lifestyle covering bare essential expenses (typically under $40,000/year). Fat FIRE provides an abundant budget ($100,000+/year) accommodating extensive travel, dining, and luxury comforts.",
      },
      {
        q: "Should I include home equity in my FIRE number?",
        a: "Generally, no—unless you plan to downsize, relocate to a lower-cost area, or take a reverse mortgage. Your primary residence does not generate liquid income to pay for daily food, utilities, and healthcare.",
      },
    ],
  },
  highYieldSavings: {
    navName: "High-Yield Savings vs. Traditional Bank APY",
    shortDesc:
      "Compare interest earnings in a High-Yield Savings Account (HYSA) versus a traditional bank account, including taxes and compounding.",
  },
  downPaymentGoal: {
    navName: "Home Down Payment & Cash-to-Close Savings Goal",
    shortDesc:
      "Calculate total cash needed for a home purchase (down payment and closing fees) and project monthly savings timeline in an HYSA.",
  },
};
