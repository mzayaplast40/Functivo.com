import fs from "fs";

const filePath = "src/app/[locale]/calculators/[slug]/page.tsx";
let code = fs.readFileSync(filePath, "utf8");

// 1. In generateMetadata: seoDescription
const targetSeoDesc = `                                                                                                            ? getModernPhase8Bundle(locale).highYieldSavings.seoDescription
                                                                                                            : getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);`;

const replaceSeoDesc = `                                                                                                            ? getModernPhase8Bundle(locale).highYieldSavings.seoDescription
                                                                                                            : calc.slug === "roi-cagr"
                                                                                                              ? getModernPhase9Bundle(locale).roiCagr.seoDescription
                                                                                                              : calc.slug === "currency-converter"
                                                                                                                ? getModernPhase9Bundle(locale).currencyConverter.seoDescription
                                                                                                                : getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);`;

if (!code.includes(targetSeoDesc)) {
  console.error("Failed to find targetSeoDesc in page.tsx");
  process.exit(1);
}
code = code.replace(targetSeoDesc, replaceSeoDesc);

// 2. In CalculatorPage: expM9 definition
const targetExpM8 = `const expM8 = getModernPhase8Bundle(locale);`;
const replaceExpM8 = `const expM8 = getModernPhase8Bundle(locale);\n  const expM9 = getModernPhase9Bundle(locale);`;

if (!code.includes(targetExpM8)) {
  console.error("Failed to find targetExpM8 in page.tsx");
  process.exit(1);
}
code = code.replace(targetExpM8, replaceExpM8);

// 3. isRoiCagrUpgraded and isCurrencyConverterUpgraded
const targetCalcBooleans = `const isHighYieldSavingsUpgraded = calc.slug === "high-yield-savings-calculator";`;
const replaceCalcBooleans = `const isHighYieldSavingsUpgraded = calc.slug === "high-yield-savings-calculator";
  const isRoiCagrUpgraded = calc.slug === "roi-cagr";
  const isCurrencyConverterUpgraded = calc.slug === "currency-converter";`;

if (!code.includes(targetCalcBooleans)) {
  console.error("Failed to find targetCalcBooleans in page.tsx");
  process.exit(1);
}
code = code.replace(targetCalcBooleans, replaceCalcBooleans);

// 4. isExpansionEnhanced
const targetExpansion = `    isNetWorthUpgraded ||
    isHighYieldSavingsUpgraded;`;
const replaceExpansion = `    isNetWorthUpgraded ||
    isHighYieldSavingsUpgraded ||
    isRoiCagrUpgraded ||
    isCurrencyConverterUpgraded;`;

if (!code.includes(targetExpansion)) {
  console.error("Failed to find targetExpansion in page.tsx");
  process.exit(1);
}
code = code.replace(targetExpansion, replaceExpansion);

// 5. faqs
const targetFaqs = `                                                                                                        : isHighYieldSavingsUpgraded
                                                                                                          ? expM8.highYieldSavings.faqs
                                                                                                          : guide.faqs;`;
const replaceFaqs = `                                                                                                        : isHighYieldSavingsUpgraded
                                                                                                          ? expM8.highYieldSavings.faqs
                                                                                                          : isRoiCagrUpgraded
                                                                                                            ? expM9.roiCagr.faqs
                                                                                                            : isCurrencyConverterUpgraded
                                                                                                              ? expM9.currencyConverter.faqs
                                                                                                              : guide.faqs;`;

if (!code.includes(targetFaqs)) {
  console.error("Failed to find targetFaqs in page.tsx");
  process.exit(1);
}
code = code.replace(targetFaqs, replaceFaqs);

// 6. jsonLd @type
const targetJsonLdType = `isNetWorthUpgraded || isHighYieldSavingsUpgraded ? "WebApplication" : "SoftwareApplication"`;
const replaceJsonLdType = `isNetWorthUpgraded || isHighYieldSavingsUpgraded || isRoiCagrUpgraded || isCurrencyConverterUpgraded ? "WebApplication" : "SoftwareApplication"`;

if (!code.includes(targetJsonLdType)) {
  console.error("Failed to find targetJsonLdType in page.tsx");
  process.exit(1);
}
code = code.replace(targetJsonLdType, replaceJsonLdType);

// 7. jsonLd name
const targetJsonLdName = `                                                                                                              : isHighYieldSavingsUpgraded
                                                                                                                ? expM8.highYieldSavings.heading
                                                                                                                : localizedTitle,`;
const replaceJsonLdName = `                                                                                                              : isHighYieldSavingsUpgraded
                                                                                                                ? expM8.highYieldSavings.heading
                                                                                                                : isRoiCagrUpgraded
                                                                                                                  ? expM9.roiCagr.heading
                                                                                                                  : isCurrencyConverterUpgraded
                                                                                                                    ? expM9.currencyConverter.heading
                                                                                                                    : localizedTitle,`;

if (!code.includes(targetJsonLdName)) {
  console.error("Failed to find targetJsonLdName in page.tsx");
  process.exit(1);
}
code = code.replace(targetJsonLdName, replaceJsonLdName);

// 8. jsonLd dateModified
const targetDateModified = `|| isHighYieldSavingsUpgraded ? { dateModified: "2027-01-01" }`;
const replaceDateModified = `|| isHighYieldSavingsUpgraded || isRoiCagrUpgraded || isCurrencyConverterUpgraded ? { dateModified: "2027-01-01" }`;

if (!code.includes(targetDateModified)) {
  console.error("Failed to find targetDateModified in page.tsx");
  process.exit(1);
}
code = code.replace(targetDateModified, replaceDateModified);

// 9. jsonLd applicationCategory
const targetAppCategory = `|| isHighYieldSavingsUpgraded
              ? "FinanceApplication"`;
const replaceAppCategory = `|| isHighYieldSavingsUpgraded || isRoiCagrUpgraded || isCurrencyConverterUpgraded
              ? "FinanceApplication"`;

if (!code.includes(targetAppCategory)) {
  console.error("Failed to find targetAppCategory in page.tsx");
  process.exit(1);
}
code = code.replace(targetAppCategory, replaceAppCategory);

// 10. jsonLd description
const targetJsonLdDesc = `                                                                                                                ? expM8.highYieldSavings.seoDescription
                                                                                                                : localizedDescription,`;
const replaceJsonLdDesc = `                                                                                                                ? expM8.highYieldSavings.seoDescription
                                                                                                                : isRoiCagrUpgraded
                                                                                                                  ? expM9.roiCagr.seoDescription
                                                                                                                  : isCurrencyConverterUpgraded
                                                                                                                    ? expM9.currencyConverter.seoDescription
                                                                                                                    : localizedDescription,`;

if (!code.includes(targetJsonLdDesc)) {
  console.error("Failed to find targetJsonLdDesc in page.tsx");
  process.exit(1);
}
code = code.replace(targetJsonLdDesc, replaceJsonLdDesc);

// 11. Header badge, heading, subtitle
const targetBadge = `                                                                                    : isHighYieldSavingsUpgraded
                                                                                      ? expM8.highYieldSavings.badge
                                                                                      : exp10.carbonFootprint.badge}`;
const replaceBadge = `                                                                                    : isHighYieldSavingsUpgraded
                                                                                      ? expM8.highYieldSavings.badge
                                                                                      : isRoiCagrUpgraded
                                                                                        ? expM9.roiCagr.badge
                                                                                        : isCurrencyConverterUpgraded
                                                                                          ? expM9.currencyConverter.badge
                                                                                          : exp10.carbonFootprint.badge}`;

if (!code.includes(targetBadge)) {
  console.error("Failed to find targetBadge in page.tsx");
  process.exit(1);
}
code = code.replace(targetBadge, replaceBadge);

const targetHeading = `                                                                            : isHighYieldSavingsUpgraded
                                                                              ? expM8.highYieldSavings.heading
                                                                              : exp10.carbonFootprint.heading}`;
const replaceHeading = `                                                                            : isHighYieldSavingsUpgraded
                                                                              ? expM8.highYieldSavings.heading
                                                                              : isRoiCagrUpgraded
                                                                                ? expM9.roiCagr.heading
                                                                                : isCurrencyConverterUpgraded
                                                                                  ? expM9.currencyConverter.heading
                                                                                  : exp10.carbonFootprint.heading}`;

if (!code.includes(targetHeading)) {
  console.error("Failed to find targetHeading in page.tsx");
  process.exit(1);
}
code = code.replace(targetHeading, replaceHeading);

const targetSubtitle = `                                                                            : isHighYieldSavingsUpgraded
                                                                              ? expM8.highYieldSavings.subtitle
                                                                              : exp10.carbonFootprint.subtitle}`;
const replaceSubtitle = `                                                                            : isHighYieldSavingsUpgraded
                                                                              ? expM8.highYieldSavings.subtitle
                                                                              : isRoiCagrUpgraded
                                                                                ? expM9.roiCagr.subtitle
                                                                                : isCurrencyConverterUpgraded
                                                                                  ? expM9.currencyConverter.subtitle
                                                                                  : exp10.carbonFootprint.subtitle}`;

if (!code.includes(targetSubtitle)) {
  console.error("Failed to find targetSubtitle in page.tsx");
  process.exit(1);
}
code = code.replace(targetSubtitle, replaceSubtitle);

// 12. JSX Body
const targetJsxBody = `        {isHighYieldSavingsUpgraded && (
          <>
            <HighYieldSavingsEnhanced locale={locale} />
            <HowToUse
              heading={expM8.highYieldSavings.howToTitle}
              steps={expM8.highYieldSavings.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM8.highYieldSavings.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM8.highYieldSavings.faqTitle}
              items={expM8.highYieldSavings.faqs}
            />
          </>
        )}`;

const replaceJsxBody = `        {isHighYieldSavingsUpgraded && (
          <>
            <HighYieldSavingsEnhanced locale={locale} />
            <HowToUse
              heading={expM8.highYieldSavings.howToTitle}
              steps={expM8.highYieldSavings.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM8.highYieldSavings.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM8.highYieldSavings.faqTitle}
              items={expM8.highYieldSavings.faqs}
            />
          </>
        )}

        {isRoiCagrUpgraded && (
          <>
            <RoiCagrEnhanced locale={locale} />
            <HowToUse
              heading={expM9.roiCagr.howToTitle}
              steps={expM9.roiCagr.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM9.roiCagr.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM9.roiCagr.faqTitle}
              items={expM9.roiCagr.faqs}
            />
          </>
        )}

        {isCurrencyConverterUpgraded && (
          <>
            <CurrencyConverterEnhanced locale={locale} />
            <HowToUse
              heading={expM9.currencyConverter.howToTitle}
              steps={expM9.currencyConverter.howToSteps}
              exampleLabel={viralBundle.shared.exampleTitle}
              exampleText={expM9.currencyConverter.longSeoDesc}
              formulaLabel={viralBundle.shared.formulaTitle}
              formulaText={calc.formula}
            />
            <FaqAccordion
              heading={expM9.currencyConverter.faqTitle}
              items={expM9.currencyConverter.faqs}
            />
          </>
        )}`;

if (!code.includes(targetJsxBody)) {
  console.error("Failed to find targetJsxBody in page.tsx");
  process.exit(1);
}
code = code.replace(targetJsxBody, replaceJsxBody);

fs.writeFileSync(filePath, code, "utf8");
console.log("Successfully patched page.tsx with Phase 9 additions!");
