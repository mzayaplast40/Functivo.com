"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase2Bundle } from "@/i18n/viral/phase2";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import {
  TAX_COUNTRY_ORDER,
  TAX_BRACKETS_BY_COUNTRY,
  type TaxCountryCode,
} from "@/lib/viral/taxBracketsConfig";
import {
  computeSalaryBreakdown,
  QUICK_SALARY_STEPS,
  type SalaryPeriod,
  type SalaryPeriodRow,
} from "@/lib/viral/salaryMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { DonutChart } from "@/components/viral/SimpleChart";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";

const INPUT_PERIODS: readonly SalaryPeriod[] = [
  "yearly",
  "monthly",
  "semiMonthly",
  "biweekly",
  "weekly",
  "daily",
  "hourly",
];

interface SalaryHourlyEnhancedProps {
  locale: LocaleCode;
}

export function SalaryHourlyEnhanced({ locale }: SalaryHourlyEnhancedProps) {
  const shared = getViralBundle(locale).shared;
  const badge = getViralBundle(locale).section.badgeEnhanced;
  const t = getViralPhase2Bundle(locale).salary;
  const meta = LOCALES[locale];
  const intlTag = meta.intlTag;

  const [currency, setCurrency] = useState<string>(meta.defaultCurrency);
  const [amount, setAmount] = useState<string>("60000");
  const [period, setPeriod] = useState<SalaryPeriod>("yearly");
  const [hoursWeek, setHoursWeek] = useState<string>("40");
  const [daysWeek, setDaysWeek] = useState<string>("5");
  const [paidWeeks, setPaidWeeks] = useState<string>("52");
  const [unpaidVac, setUnpaidVac] = useState<string>("0");
  const [unpaidHolidays, setUnpaidHolidays] = useState<string>("0");
  const [otHours, setOtHours] = useState<string>("0");
  const [otMult, setOtMult] = useState<string>("1.5");
  const [taxMode, setTaxMode] = useState<"simple" | "country">("simple");
  const [countryCode, setCountryCode] = useState<TaxCountryCode>("us");
  const [customTaxPct, setCustomTaxPct] = useState<string>("20");
  const [usStateTaxPct, setUsStateTaxPct] = useState<string>("0");
  const [unpaidExtra, setUnpaidExtra] = useState<string>("0");
  const [commuteHrs, setCommuteHrs] = useState<string>("0");
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const [offerBAmount, setOfferBAmount] = useState<string>("72000");
  const [offerBHours, setOfferBHours] = useState<string>("45");
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const storedCur = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      if (storedCur) setCurrency(storedCur);
      const params = new URLSearchParams(window.location.search);
      const qa = params.get("amt");
      const qp = params.get("per") as SalaryPeriod | null;
      const qh = params.get("hrs");
      const qw = params.get("wks");
      const qt = params.get("tax");
      const qc = params.get("cc") as TaxCountryCode | null;
      if (qa) setAmount(qa);
      if (qp && INPUT_PERIODS.includes(qp)) setPeriod(qp);
      if (qh) setHoursWeek(qh);
      if (qw) setPaidWeeks(qw);
      if (qt) setCustomTaxPct(qt);
      if (qc && TAX_COUNTRY_ORDER.includes(qc)) {
        setCountryCode(qc);
        setTaxMode("country");
      }
    } catch {
      // ignore
    }
    const onCurChange = (ev: Event) => {
      const custom = ev as CustomEvent<string | null>;
      setCurrency(custom.detail || meta.defaultCurrency);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurChange);
    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurChange);
  }, [meta.defaultCurrency]);

  const activeCurrency =
    taxMode === "country" && countryCode !== "custom"
      ? TAX_BRACKETS_BY_COUNTRY[countryCode].currency
      : currency;

  const curFmt = useMemo(() => {
    try {
      return new Intl.NumberFormat(intlTag, {
        style: "currency",
        currency: activeCurrency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    } catch {
      return new Intl.NumberFormat(intlTag, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
  }, [intlTag, activeCurrency]);

  const curCompactFmt = useMemo(() => {
    try {
      return new Intl.NumberFormat(intlTag, {
        style: "currency",
        currency: activeCurrency,
        maximumFractionDigits: 0,
      });
    } catch {
      return new Intl.NumberFormat(intlTag, { maximumFractionDigits: 0 });
    }
  }, [intlTag, activeCurrency]);

  const pctFmt = useMemo(
    () => new Intl.NumberFormat(intlTag, { maximumFractionDigits: 2 }),
    [intlTag]
  );

  const result = useMemo(
    () =>
      computeSalaryBreakdown({
        amount: Number(amount),
        period,
        hoursPerWeek: Number(hoursWeek),
        daysPerWeek: Number(daysWeek),
        paidWeeksPerYear: Number(paidWeeks),
        unpaidVacationWeeks: Number(unpaidVac || 0),
        unpaidHolidaysDays: Number(unpaidHolidays || 0),
        overtimeHoursPerWeek: Number(otHours || 0),
        overtimeMultiplier: Number(otMult || 1.5),
        unpaidExtraHoursPerWeek: Number(unpaidExtra || 0),
        commuteHoursPerWeek: Number(commuteHrs || 0),
        taxMode,
        countryCode,
        customTaxPct: Number(customTaxPct || 0),
        usStateTaxPct: Number(usStateTaxPct || 0),
      }),
    [amount, period, hoursWeek, daysWeek, paidWeeks, unpaidVac, unpaidHolidays, otHours, otMult, unpaidExtra, commuteHrs, taxMode, countryCode, customTaxPct, usStateTaxPct]
  );

  const offerBResult = useMemo(
    () =>
      compareOpen
        ? computeSalaryBreakdown({
            amount: Number(offerBAmount),
            period: "yearly",
            hoursPerWeek: Number(offerBHours),
            daysPerWeek: Number(daysWeek),
            paidWeeksPerYear: Number(paidWeeks),
            unpaidVacationWeeks: Number(unpaidVac || 0),
            unpaidHolidaysDays: Number(unpaidHolidays || 0),
            overtimeHoursPerWeek: 0,
            overtimeMultiplier: 1.5,
            unpaidExtraHoursPerWeek: 0,
            commuteHoursPerWeek: Number(commuteHrs || 0),
            taxMode,
            countryCode,
            customTaxPct: Number(customTaxPct || 0),
            usStateTaxPct: Number(usStateTaxPct || 0),
          })
        : null,
    [compareOpen, offerBAmount, offerBHours, daysWeek, paidWeeks, unpaidVac, unpaidHolidays, commuteHrs, taxMode, countryCode, customTaxPct, usStateTaxPct]
  );

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("amt", amount);
    url.searchParams.set("per", period);
    url.searchParams.set("hrs", hoursWeek);
    url.searchParams.set("wks", paidWeeks);
    url.searchParams.set("tax", customTaxPct);
    if (taxMode === "country") url.searchParams.set("cc", countryCode);
    else url.searchParams.delete("cc");
    return url.toString();
  };

  const handleCopy = async () => {
    if (result.valid === false) return;
    const text = `${t.grossAnnualLabel}: ${curCompactFmt.format(result.annualGrossTotal)} | ${t.hourlyGrossLabel}: ${curFmt.format(result.baseHourlyGross)} | ${t.netAnnualLabel}: ${curCompactFmt.format(result.annualNetTotal)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setAmount("60000");
    setPeriod("yearly");
    setHoursWeek("40");
    setDaysWeek("5");
    setPaidWeeks("52");
    setUnpaidVac("0");
    setUnpaidHolidays("0");
    setOtHours("0");
    setOtMult("1.5");
    setTaxMode("simple");
    setCustomTaxPct("20");
    setUsStateTaxPct("0");
    setUnpaidExtra("0");
    setCommuteHrs("0");
  };

  const periodColumns = useMemo<DataTableColumn<SalaryPeriodRow>[]>(
    () => [
      {
        key: "period",
        header: t.colPeriod,
        sortValue: (r) => r.gross,
        csvValue: (r) => t.periodLabels[r.period],
        render: (r) => <span className="font-semibold">{t.periodLabels[r.period]}</span>,
      },
      {
        key: "gross",
        header: t.colGross,
        align: "end",
        sortValue: (r) => r.gross,
        csvValue: (r) => r.gross.toFixed(2),
        render: (r) => <bdi dir="ltr">{curFmt.format(r.gross)}</bdi>,
      },
      {
        key: "tax",
        header: t.colTax,
        align: "end",
        sortValue: (r) => r.tax,
        csvValue: (r) => r.tax.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="text-rose-600 dark:text-rose-400">
            −{curFmt.format(r.tax)}
          </bdi>
        ),
      },
      {
        key: "net",
        header: t.colNet,
        align: "end",
        sortValue: (r) => r.net,
        csvValue: (r) => r.net.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="font-bold text-emerald-700 dark:text-emerald-300">
            {curFmt.format(r.net)}
          </bdi>
        ),
      },
    ],
    [t, curFmt]
  );

  const quickRows = useMemo(
    () =>
      QUICK_SALARY_STEPS.map((annualVal) => {
        const res = computeSalaryBreakdown({
          amount: annualVal,
          period: "yearly",
          hoursPerWeek: Number(hoursWeek) || 40,
          daysPerWeek: Number(daysWeek) || 5,
          paidWeeksPerYear: Number(paidWeeks) || 52,
          unpaidVacationWeeks: 0,
          unpaidHolidaysDays: 0,
          overtimeHoursPerWeek: 0,
          overtimeMultiplier: 1.5,
          unpaidExtraHoursPerWeek: 0,
          commuteHoursPerWeek: 0,
          taxMode,
          countryCode,
          customTaxPct: Number(customTaxPct || 0),
          usStateTaxPct: Number(usStateTaxPct || 0),
        });
        return {
          annual: annualVal,
          hourly: res.valid ? res.baseHourlyGross : 0,
          monthlyNet: res.valid ? res.annualNetTotal / 12 : 0,
        };
      }),
    [hoursWeek, daysWeek, paidWeeks, taxMode, countryCode, customTaxPct, usStateTaxPct]
  );

  const quickColumns = useMemo<DataTableColumn<{ annual: number; hourly: number; monthlyNet: number }>[]>(
    () => [
      {
        key: "annual",
        header: t.colAnnual,
        sortValue: (r) => r.annual,
        csvValue: (r) => r.annual,
        render: (r) => <bdi dir="ltr" className="font-semibold">{curCompactFmt.format(r.annual)}</bdi>,
      },
      {
        key: "hourly",
        header: t.colHourly,
        align: "end",
        sortValue: (r) => r.hourly,
        csvValue: (r) => r.hourly.toFixed(2),
        render: (r) => <bdi dir="ltr">{curFmt.format(r.hourly)}</bdi>,
      },
      {
        key: "monthlyNet",
        header: t.colMonthlyNet,
        align: "end",
        sortValue: (r) => r.monthlyNet,
        csvValue: (r) => r.monthlyNet.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="font-bold text-emerald-700 dark:text-emerald-300">
            {curFmt.format(r.monthlyNet)}
          </bdi>
        ),
      },
    ],
    [t, curFmt, curCompactFmt]
  );

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={`${badge} · ${t.taxYearLabel} ${result.valid ? result.taxYear : "2026"}`}
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopy}
            disabled={result.valid === false}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copied ? shared.copied : shared.copy}
          </button>
          <ShareButton label={shared.share} copiedLabel={shared.copied} shareTitle={t.title} getShareUrl={getShareUrl} />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-300"
          >
            {shared.reset}
          </button>
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <NumberField
            id="sal-amount"
            label={t.payAmountLabel}
            value={amount}
            onChange={setAmount}
            min={0}
            prefix={activeCurrency}
          />

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {t.payPeriodLabel}
            </div>
            <SegmentedControl<SalaryPeriod>
              compact
              ariaLabel={t.payPeriodLabel}
              value={period}
              onChange={setPeriod}
              options={INPUT_PERIODS.map((p) => ({ value: p, label: t.periodLabels[p] }))}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <NumberField id="sal-hrs" label={t.hoursWeekLabel} value={hoursWeek} onChange={setHoursWeek} min={1} max={168} />
            <NumberField id="sal-days" label={t.daysWeekLabel} value={daysWeek} onChange={setDaysWeek} min={1} max={7} step="1" />
            <NumberField id="sal-wks" label={t.paidWeeksLabel} value={paidWeeks} onChange={setPaidWeeks} min={1} max={52} step="1" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <NumberField id="sal-vac" label={t.unpaidVacationLabel} value={unpaidVac} onChange={setUnpaidVac} min={0} max={51} />
            <NumberField id="sal-hol" label={t.unpaidHolidaysLabel} value={unpaidHolidays} onChange={setUnpaidHolidays} min={0} max={60} step="1" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <NumberField id="sal-ot-hrs" label={t.overtimeHoursLabel} value={otHours} onChange={setOtHours} min={0} />
            <NumberField id="sal-ot-mult" label={t.overtimeMultLabel} value={otMult} onChange={setOtMult} min={1} step="0.25" suffix="×" />
          </div>

          {/* Tax Mode */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <SegmentedControl<"simple" | "country">
              compact
              ariaLabel={t.taxModeLabel}
              value={taxMode}
              onChange={setTaxMode}
              options={[
                { value: "simple", label: t.taxModeSimple },
                { value: "country", label: t.taxModeCountry },
              ]}
            />
            {taxMode === "simple" ? (
              <NumberField id="sal-tax-flat" label={t.customTaxPctLabel} value={customTaxPct} onChange={setCustomTaxPct} min={0} max={100} suffix="%" />
            ) : (
              <div className="space-y-2.5">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t.countryLabel}
                  </span>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value as TaxCountryCode)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  >
                    {TAX_COUNTRY_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {t.countryNames[c]}
                      </option>
                    ))}
                  </select>
                </label>
                {countryCode === "us" && (
                  <NumberField id="sal-us-state" label={t.usStateTaxPctLabel} value={usStateTaxPct} onChange={setUsStateTaxPct} min={0} max={20} suffix="%" />
                )}
                {countryCode === "custom" && (
                  <NumberField id="sal-tax-custom" label={t.customTaxPctLabel} value={customTaxPct} onChange={setCustomTaxPct} min={0} max={100} suffix="%" />
                )}
              </div>
            )}
          </div>

          {/* Real Hourly Wage */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {t.realWageHeading}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <NumberField id="sal-unpaid-ext" label={t.unpaidExtraLabel} value={unpaidExtra} onChange={setUnpaidExtra} min={0} />
              <NumberField id="sal-commute" label={t.commuteHoursLabel} value={commuteHrs} onChange={setCommuteHrs} min={0} />
            </div>
          </div>

          {/* Offer Comparison Toggle */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={compareOpen}
                onChange={(e) => setCompareOpen(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 text-amber-500 focus:ring-amber-400"
              />
              <span>{t.compareToggle}</span>
            </label>
            {compareOpen && (
              <div className="grid grid-cols-2 gap-2.5">
                <NumberField id="sal-b-amt" label={t.offerBLabel} value={offerBAmount} onChange={setOfferBAmount} min={0} prefix={activeCurrency} />
                <NumberField id="sal-b-hrs" label={t.hoursWeekLabel} value={offerBHours} onChange={setOfferBHours} min={1} max={168} />
              </div>
            )}
          </div>
        </div>
      }
      resultsPanel={
        result.valid === false ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm font-medium text-rose-700 dark:text-rose-300">
            {t.errors[result.error]}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                highlight
                label={t.hourlyGrossLabel}
                value={curFmt.format(result.baseHourlyGross)}
                subtext={`${t.annualHoursLabel}: ${Math.round(result.annualBaseHours).toLocaleString(intlTag)}`}
              />
              <ResultCard
                tone="emerald"
                label={t.netAnnualLabel}
                value={curCompactFmt.format(result.annualNetTotal)}
                subtext={`${t.effectiveTaxLabel}: ${pctFmt.format(result.effectiveTaxRatePct)}%`}
              />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <ResultCard label={t.grossAnnualLabel} value={curCompactFmt.format(result.annualGrossTotal)} />
              <ResultCard tone="rose" label={t.totalTaxLabel} value={curCompactFmt.format(result.annualTotalTax)} />
              <ResultCard tone="sky" label={t.hourlyNetLabel} value={curFmt.format(result.annualNetTotal / Math.max(1, result.annualTotalPaidHours))} />
            </div>

            {(result.annualOvertimeGross > 0 || result.annualRealHours > result.annualTotalPaidHours) && (
              <div className="grid gap-2.5 sm:grid-cols-3">
                <ResultCard label={t.overtimePayLabel} value={curCompactFmt.format(result.annualOvertimeGross)} />
                <ResultCard label={t.realHourlyGrossLabel} value={curFmt.format(result.realHourlyGross)} />
                <ResultCard tone="amber" label={t.realHourlyNetLabel} value={curFmt.format(result.realHourlyNet)} />
              </div>
            )}

            <DonutChart
              ariaLabel={t.title}
              centerLabel={t.netAnnualLabel}
              centerValue={curCompactFmt.format(result.annualNetTotal)}
              segments={[
                {
                  label: t.chartGrossNet,
                  value: result.annualNetTotal,
                  displayValue: curCompactFmt.format(result.annualNetTotal),
                  color: "#10b981",
                },
                {
                  label: t.chartIncomeTax,
                  value: result.annualIncomeTax,
                  displayValue: curCompactFmt.format(result.annualIncomeTax),
                  color: "#ef4444",
                },
                ...(result.annualSocialTax > 0
                  ? [
                      {
                        label: t.chartSocialTax,
                        value: result.annualSocialTax,
                        displayValue: curCompactFmt.format(result.annualSocialTax),
                        color: "#f59e0b",
                      },
                    ]
                  : []),
                ...(result.annualStateTax > 0
                  ? [
                      {
                        label: t.chartStateTax,
                        value: result.annualStateTax,
                        displayValue: curCompactFmt.format(result.annualStateTax),
                        color: "#0ea5e9",
                      },
                    ]
                  : []),
              ]}
            />

            <DataTable
              caption={t.allPeriodsHeading}
              columns={periodColumns}
              rows={result.periods}
              rowKey={(r) => r.period}
              exportLabel={shared.exportCsv}
              exportFilename="salary-breakdown.csv"
            />

            {compareOpen && offerBResult && offerBResult.valid && (
              <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 p-4 text-xs">
                <div className="font-bold text-sky-900 dark:text-sky-300">
                  {t.compareHeading}
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.offerALabel}</div>
                    <bdi dir="ltr" className="font-bold text-slate-900 dark:text-white">
                      {curCompactFmt.format(result.annualNetTotal)} ({curFmt.format(result.realHourlyNet)}/h)
                    </bdi>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.offerBLabel}</div>
                    <bdi dir="ltr" className="font-bold text-slate-900 dark:text-white">
                      {curCompactFmt.format(offerBResult.annualNetTotal)} ({curFmt.format(offerBResult.realHourlyNet)}/h)
                    </bdi>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.offerHigherNet}</div>
                    <bdi
                      dir="ltr"
                      className={`font-extrabold ${
                        offerBResult.annualNetTotal >= result.annualNetTotal
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {offerBResult.annualNetTotal >= result.annualNetTotal ? "+" : ""}
                      {curCompactFmt.format(offerBResult.annualNetTotal - result.annualNetTotal)}
                    </bdi>
                  </div>
                </div>
              </div>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.disclaimer}</p>
          </div>
        )
      }
      footerSlot={
        <DataTable
          caption={t.quickTableHeading}
          columns={quickColumns}
          rows={quickRows}
          rowKey={(r) => String(r.annual)}
          exportLabel={shared.exportCsv}
          exportFilename="salary-to-hourly-table.csv"
        />
      }
    />
  );
}
