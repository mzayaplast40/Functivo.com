import type { ModernPhase10Bundle } from "@/i18n/expansion/modern10/types";

export const MODERN10_ES: ModernPhase10Bundle = {
  "solarPv": {
    "navName": "Dimensionamiento Solar PV y Amortización",
    "shortDesc": "Size rooftop solar PV arrays, itemize performance ratio losses, evaluate batteries and compute lifetime payback.",
    "seoTitle": "Calculadora de Paneles Solares y Amortización",
    "seoDescription": "Dimensiona sistemas solares fotovoltaicos, pérdidas PR, baterías y retorno financiero.",
    "badge": "Renewable Energy • Solar Rooftop Sizing",
    "heading": "Solar PV System Sizing, Performance Ratio & Financial Payback",
    "subtitle": "Precision engineering sizing for solar rooftops, battery storage autonomy, itemized loss budgets and cash flow ROI.",
    "longSeoDesc": "Determine the exact DC array kWp, panel count, inverter capacity, monthly AC energy generation, battery bank sizing and LCOE for solar rooftop installations.",
    "howToTitle": "How to Size a Solar PV System & Calculate Payback",
    "howToSteps": [
      "Input monthly electricity bill kWh, daily consumption, or appliance usage schedule.",
      "Enter peak sun hours (PSH) directly or via the 12-month seasonal irradiance table.",
      "Configure panel wattage, roof area constraints, tilt/orientation and itemized loss budget (PR).",
      "Analyze monthly production vs consumption, battery autonomy, simple payback, NPV and IRR."
    ],
    "faqTitle": "Frequently Asked Questions About Solar PV Sizing",
    "faqs": [
      {
        "q": "How is the required solar array size (kWp) calculated?",
        "a": "The required DC array size is calculated as Daily AC Energy Target divided by the product of Peak Sun Hours (PSH) and Performance Ratio (PR): kWp = E_day / (PSH × PR)."
      },
      {
        "q": "What is a typical Performance Ratio (PR) for home rooftops?",
        "a": "A typical residential rooftop solar system achieves a PR between 0.75 and 0.80, accounting for temperature derating, wiring losses, soiling, and inverter efficiency."
      },
      {
        "q": "How do peak sun hours (PSH) differ from daylight hours?",
        "a": "Peak sun hours represent the equivalent number of hours per day with solar irradiance of 1,000 W/m², not total daylight duration."
      },
      {
        "q": "Do I need a battery storage system for a grid-tied setup?",
        "a": "No, standard grid-tied net-metering systems export surplus power to the grid without batteries. Batteries are used for backup resilience or off-grid independence."
      },
      {
        "q": "How is simple payback and LCOE calculated?",
        "a": "Simple payback is Net System Cost divided by Year-1 Annual Electricity Savings. LCOE is total discounted lifetime costs divided by lifetime AC energy production."
      }
    ],
    "tabs": {
      "sizing": "Array & Sizing",
      "lossBudget": "Loss Budget (PR)",
      "offGrid": "Battery & Off-Grid",
      "economics": "Economics & ROI",
      "compare": "A/B Compare"
    },
    "sections": {
      "energyNeed": "Energy Consumption & Target",
      "solarResource": "Solar Resource (Peak Sun Hours)",
      "arrayRoof": "Array & Roof Parameters",
      "lossBudget": "Itemized Loss Budget (Performance Ratio)",
      "systemType": "System Configuration & Battery",
      "economics": "Financial Assumptions & Tariffs",
      "results": "Core Performance Metrics",
      "charts": "Visualizations & Trajectory",
      "presets": "Quick System Presets"
    },
    "labels": {
      "currency": "Currency",
      "energySourceMode": "Energy Input Mode",
      "monthlyBillKwh": "Monthly Consumption (kWh)",
      "dailyKwhInput": "Daily Consumption (kWh)",
      "offsetTargetPct": "Bill Offset Target (%)",
      "futureLoadGrowthPct": "Future Load Growth (EV/Heat Pump) (%)",
      "pshMode": "Sun Hours Input Mode",
      "directPsh": "Annual Average Peak Sun Hours (PSH)",
      "panelWp": "Panel Power Rating (Wp)",
      "panelWidthM": "Panel Width (m)",
      "panelHeightM": "Panel Height (m)",
      "tiltOrientationLossPct": "Tilt & Orientation Loss (%)",
      "shadingLossPct": "Additional Shading Loss (%)",
      "roofAreaAvailableM2": "Available Roof Area (m²)",
      "installType": "Installation Type",
      "trackerGainPct": "Solar Tracker Gain (%)",
      "prMode": "PR Calculation Mode",
      "directPr": "Direct Performance Ratio (PR)",
      "systemType": "System Architecture",
      "autonomyDays": "Battery Autonomy (Days)",
      "batteryChemistry": "Battery Chemistry",
      "batteryDodPct": "Depth of Discharge (DoD) (%)",
      "systemVoltageV": "System Voltage (V)",
      "dcAcRatio": "DC/AC Inverter Loading Ratio",
      "costPerW": "Installed Cost per Watt ($/W)",
      "fixedPrice": "Or Fixed System Price ($)",
      "tariffPerKwh": "Electricity Tariff ($/kWh)",
      "tariffEscalationPct": "Annual Tariff Escalation (%)",
      "exportRatePerKwh": "Grid Export / Feed-in Rate ($/kWh)",
      "selfConsumptionPct": "Self-Consumption Ratio (%)",
      "incentives": "Rebates & Incentives ($)",
      "omCostPerYear": "Annual O&M Cost ($)",
      "discountRatePct": "Discount Rate (%)",
      "lifetimeYears": 25,
      "inverterReplaceYear": "Inverter Replacement Year",
      "inverterReplaceCost": "Inverter Replacement Cost ($)",
      "emissionFactorGCo2PerKwh": "Grid Emission Factor (g CO₂/kWh)",
      "copySummary": "Copy Summary",
      "copied": "Copied!",
      "reset": "Reset Defaults",
      "scenarioA": "Scenario A",
      "scenarioB": "Scenario B",
      "copyAToB": "Copy A → B",
      "showDataTable": "Show Monthly Table",
      "hideDataTable": "Hide Monthly Table",
      "planningDisclaimer": "Estimates are for planning purposes. Real rooftop installations require certified structural and electrical site surveys.",
      "privacyNote": "All computations execute securely inside your browser.",
      "formulaNote": "kWp = Daily AC kWh / (Peak Sun Hours × PR)"
    },
    "options": {
      "monthlyBill": "Monthly Utility Bill (kWh)",
      "dailyKwh": "Direct Daily kWh",
      "appliances": "Appliance Load Schedule",
      "offsetTarget": "Bill Offset Target %",
      "directPsh": "Direct Annual Average PSH",
      "seasonalPsh": "12-Month Seasonal Table",
      "fixedRoof": "Fixed Rooftop",
      "ground": "Ground Mounted",
      "tracker": "Single/Dual-Axis Tracker",
      "itemizedPr": "Itemized Loss Budget",
      "directPr": "Direct PR Entry",
      "gridTied": "Grid-Tied (Net Metering)",
      "gridTiedBattery": "Grid-Tied + Battery Backup",
      "offGrid": "Off-Grid Standalone",
      "liFePO4": "Lithium Iron Phosphate (LiFePO4)",
      "leadAcid": "Deep Cycle Lead-Acid"
    },
    "outputs": {
      "requiredKwP": "Required DC Array Size",
      "panelCount": "Required Panel Count",
      "installedKwP": "Installed DC Capacity",
      "requiredAreaM2": "Required Roof Area",
      "inverterSizeKwAc": "Recommended Inverter AC Size",
      "annualProductionYear1Kwh": "Year-1 AC Generation",
      "specificYield": "Specific Yield",
      "capacityFactor": "Capacity Factor",
      "offsetAchieved": "Bill Offset Achieved",
      "effectivePr": "Effective Performance Ratio (PR)",
      "batteryUsableWh": "Usable Battery Storage",
      "batteryAh": "Battery Ah Capacity",
      "chargeControllerAmps": "Charge Controller Rating",
      "grossCost": "Gross System Cost",
      "netCost": "Net Cost after Incentives",
      "year1Savings": "Year-1 Financial Savings",
      "simplePayback": "Simple Payback",
      "npv": "Net Present Value (NPV)",
      "irr": "Internal Rate of Return (IRR)",
      "lcoe": "Levelized Cost of Energy (LCOE)",
      "co2Avoided": "Lifetime CO₂ Avoided",
      "notApplicable": "—"
    },
    "presets": {
      "homeStandard": "Standard Residential (900 kWh/mo)",
      "commercialRooftop": "Commercial Rooftop (12,000 kWh/mo)",
      "offGridCabin": "Off-Grid Cabin (15 kWh/day)",
      "highEfficiencyPanels": "High-Efficiency 450W Panels"
    },
    "charts": {
      "monthlyProductionTitle": "Monthly Solar Production vs. Electricity Consumption",
      "lossWaterFallTitle": "Performance Ratio Loss Waterfall",
      "cashFlowTitle": "Cumulative Cash Flow & Payback Trajectory",
      "prodSeries": "Solar Generation (kWh)",
      "consSeries": "Utility Consumption (kWh)",
      "cashSeries": "Cumulative Net Cash Flow",
      "colMonth": "Month",
      "colPsh": "Peak Sun Hours",
      "colCons": "Consumption (kWh)",
      "colProd": "Generation (kWh)",
      "colSurplus": "Surplus / Deficit"
    },
    "compare": {
      "title": "Solar Scenario Comparison",
      "deltaTitle": "Scenario B vs. A Difference",
      "metricCol": "Performance Metric",
      "deltaCol": "Difference",
      "pctCol": "Change %",
      "statusCol": "Evaluation",
      "better": "Superior",
      "worse": "Inferior",
      "same": "Identical"
    },
    "csv": {
      "exportLabel": "Export Solar Analysis CSV",
      "sectionSummary": "SYSTEM SIZING & ECONOMICS SUMMARY",
      "sectionMonthly": "MONTHLY PRODUCTION & CONSUMPTION TABLE",
      "sectionCashFlow": "LIFETIME CASH FLOW PROJECTION"
    }
  },
  "travelBudget": {
    "navName": "Presupuesto de Viaje y Vacaciones",
    "shortDesc": "Plan flights, accommodation, daily food, local transit, currency exchange margins and contingency reserves.",
    "seoTitle": "Calculadora de Presupuesto de Viaje",
    "seoDescription": "Planifica el presupuesto de viajes con vuelos, hoteles, comidas y división de gastos.",
    "badge": "Travel Planning • Holiday Expense Splitter",
    "heading": "Complete Trip Budget, Per-Diem Expenses & Traveler Split Planner",
    "subtitle": "Precision budgeting for solo or group travel, featuring itemized category shares, FX margin calculations and automated savings plans.",
    "longSeoDesc": "Calculate total trip costs across flights, lodging, daily meals, activities, local transit, insurance and card fees with contingency safety buffers and traveler debt splitting.",
    "howToTitle": "How to Plan a Comprehensive Travel Budget",
    "howToSteps": [
      "Enter destination, travel dates (or manual duration), adult/child counts and travel style preset.",
      "Input transport costs, accommodation per night, daily food and activity estimates.",
      "Add insurance, visa fees, SIM data, pre-trip purchases and card FX transaction margins.",
      "Review category breakdown donuts, monthly savings needed and multi-traveler cost splitting."
    ],
    "faqTitle": "Frequently Asked Questions About Travel Budgeting",
    "faqs": [
      {
        "q": "How is the total trip cost calculated?",
        "a": "Total trip cost is the sum of flights, lodging, daily food and activities, local transport, insurance, miscellaneous items, and card FX fees, multiplied by the contingency buffer percentage."
      },
      {
        "q": "How does traveler cost splitting work?",
        "a": "Traveler costs can be split equally, weighted by adult/child status (with child discounts), or via custom percentage shares using largest-remainder rounding to avoid penny discrepancies."
      },
      {
        "q": "What is a recommended contingency buffer percentage?",
        "a": "A 10% buffer is standard for stable domestic destinations, while 15% to 20% is recommended for remote, multi-country, or developing nation itineraries."
      },
      {
        "q": "How are foreign transaction and FX margin fees factored in?",
        "a": "Card-paid expenses (lodging, dining, activities, shopping) are multiplied by the user-defined FX card margin percentage plus fixed ATM fees."
      },
      {
        "q": "How is the monthly savings target computed?",
        "a": "Monthly savings needed is Total Trip Budget minus Already Saved, divided by the number of months until departure, optionally adjusted for savings account yield."
      }
    ],
    "tabs": {
      "budget": "Budget Planner",
      "categories": "Category Breakdown",
      "savingsPlan": "Savings Plan",
      "travelerSplit": "Traveler Split",
      "compare": "A/B Compare"
    },
    "sections": {
      "tripBasics": "Trip Basics & Travelers",
      "transport": "Transport & Flights",
      "accommodation": "Accommodation & Lodging",
      "foodActivities": "Food, Dining & Activities",
      "miscOther": "Insurance, SIM & FX Fees",
      "savingsPlan": "Savings Goal & Timeline",
      "results": "Core Budget Metrics",
      "charts": "Visualizations & Share",
      "presets": "Travel Style Presets"
    },
    "labels": {
      "currency": "Currency",
      "destination": "Destination",
      "startDate": "Departure Date",
      "endDate": "Return Date",
      "useManualDays": "Use Manual Trip Duration Override",
      "manualDaysOverride": "Trip Duration (Days)",
      "adults": "Adult Travelers",
      "children": "Child Travelers",
      "childDiscountPct": "Child Cost Discount (%)",
      "travelStyle": "Travel Style Preset",
      "flightCostPerPerson": "Return Flight / Transport per Person",
      "baggageSeatFeesPerPerson": "Baggage & Seat Fees per Person",
      "airportTransfersTotal": "Airport Transfers Total",
      "localTransportPerDay": "Local Transit / Car Rental per Day",
      "hotelRatePerNight": "Hotel Rate per Night",
      "roomsCount": "Number of Rooms",
      "taxesResortFeesPct": "Taxes & Resort Fees (%)",
      "hotelExtrasPerDay": "Hotel Extras / Parking per Day",
      "foodPerPersonPerDay": "Food & Dining per Person / Day",
      "activitiesPerPersonPerDay": "Activities & Tours per Person / Day",
      "travelInsurancePerPerson": "Travel Insurance per Person",
      "visasAndEntryFeesTotal": "Visas & Entry Fees Total",
      "simAndDataTotal": "SIM & Roaming Data Total",
      "shoppingSouvenirsTotal": "Shopping & Souvenirs Total",
      "tipsAndGratuitiesTotal": "Tips & Gratuities Total",
      "preTripPurchasesTotal": "Pre-Trip Gear Purchases",
      "petHouseSittingTotal": "Pet / House Sitting Total",
      "cardFxMarginPct": "Card FX Margin & Markup (%)",
      "foreignAtmFeeTotal": "Foreign ATM Withdrawal Fees Total",
      "bufferPct": "Contingency Safety Buffer (%)",
      "alreadySaved": "Already Saved ($)",
      "savingsYieldPct": "Savings Account Annual Yield (%)",
      "splitMode": "Traveler Split Mode",
      "copySummary": "Copy Budget Summary",
      "copied": "Copied!",
      "reset": "Reset Defaults",
      "scenarioA": "Scenario A",
      "scenarioB": "Scenario B",
      "copyAToB": "Copy A → B",
      "showDataTable": "Show Expense Table",
      "hideDataTable": "Hide Expense Table",
      "planningDisclaimer": "Trip estimates reflect current price assumptions. Real travel costs vary by booking season, availability, and exchange rate fluctuations.",
      "privacyNote": "All calculations execute securely in your browser.",
      "formulaNote": "Total = [Transport + Lodging + (Food + Activities)×Days×Travelers + Transit + Insurance] × (1 + Buffer%)"
    },
    "options": {
      "budgetStyle": "Budget / Backpacker",
      "midRangeStyle": "Mid-Range Explorer",
      "comfortStyle": "Comfort / Premium",
      "luxuryStyle": "Luxury / 5-Star",
      "equalSplit": "Split Equally",
      "weightedSplit": "Weighted (Adult/Child)",
      "customSplit": "Custom Shares"
    },
    "outputs": {
      "grandTotal": "Total Trip Budget",
      "subtotal": "Expense Subtotal",
      "contingencyAmount": "Contingency Safety Buffer",
      "costPerDay": "Cost per Day",
      "costPerPerson": "Cost per Person",
      "costPerPersonPerDay": "Cost per Person per Day",
      "monthlySavingNeeded": "Monthly Savings Needed",
      "flightTotal": "Transport & Flights",
      "lodgingTotal": "Accommodation",
      "foodTotal": "Food & Dining",
      "activitiesTotal": "Activities & Tours",
      "localTransportTotal": "Local Transit",
      "insuranceTotal": "Insurance & Visas",
      "miscTotal": "Miscellaneous & Gear",
      "fxFeesTotal": "FX & Card Fees"
    },
    "presets": {
      "budgetBackpacker": "Budget Backpacker (7 Days, Solo)",
      "midRangeCouple": "Mid-Range Couple Getaway (10 Days, 2 Adults)",
      "comfortFamily": "Comfort Family Holiday (14 Days, 2 Adults, 2 Kids)",
      "luxuryGetaway": "Luxury Resort Retreat (7 Days, 2 Adults)"
    },
    "charts": {
      "categoryDonutTitle": "Budget Share by Category",
      "styleBarTitle": "Daily Cost Comparison Across Travel Styles",
      "dailySpendLineTitle": "Cumulative Trip Spending vs. Savings Timeline",
      "colCategory": "Expense Category",
      "colAmount": "Amount",
      "colShare": "Share %"
    },
    "compare": {
      "title": "Travel Scenario Comparison",
      "deltaTitle": "Scenario B vs. A Difference",
      "metricCol": "Budget Metric",
      "deltaCol": "Difference",
      "pctCol": "Change %",
      "statusCol": "Evaluation",
      "better": "Lower Cost",
      "worse": "Higher Cost",
      "same": "Identical"
    },
    "csv": {
      "exportLabel": "Export Travel Budget CSV",
      "sectionSummary": "TRIP BUDGET & EXPENSE SUMMARY",
      "sectionCategories": "ITEMIZED EXPENSE CATEGORIES",
      "sectionSplits": "TRAVELER COST SPLIT",
      "sectionDaily": "CUMULATIVE SPENDING TIMELINE"
    }
  }
};
