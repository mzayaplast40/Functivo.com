"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import {
  DEFAULT_TDEE_INPUT,
  buildTdeeCsvExport,
  computeBmr,
  computeCalorieCarbCycling,
  computeHydration,
  computeMacroTargets,
  computeTdee,
  computeTornadoSensitivity,
  deserializeTdeeFromQuery,
  generateTdeeInsights,
  isClinicalHardBlocked,
  kgToLb,
  resolvePlannedDailyIntake,
  sanitizeTdeeInput,
  serializeTdeeToQuery,
  simulateBodyComposition,
  solveDailyIntakeForTargetBodyFat,
  solveDailyIntakeForTargetWeight,
  validateTdeeInput,
  type TdeeProfileInput,
} from "../engine";
import { getTdeeBundle } from "../i18n";
import { TrajectoryChart } from "../charts/TrajectoryChart";
import { TdeeBreakdown } from "../charts/TdeeBreakdown";
import { CyclingChart } from "../charts/CyclingChart";
import { TornadoChart } from "../charts/TornadoChart";
import {
  formatDecimal,
  formatKcalValue,
  formatMassValue,
  massUnitLabel,
} from "../charts/svg";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { ProfileForm } from "./ProfileForm";
import { ActivityForm } from "./ActivityForm";
import { GoalPanel } from "./GoalPanel";
import { MacroPanel } from "./MacroPanel";
import { WhatIfPanel } from "./WhatIfPanel";
import { ScenarioCompare } from "./ScenarioCompare";
import { InsightsPanel } from "./InsightsPanel";

type ActiveTab =
  | "overview"
  | "activity"
  | "macros"
  | "whatIf"
  | "compare"
  | "insights";

const LOCAL_STORAGE_KEY = "functivo.tdeeProfile.v1";

export function TdeeSimulatorPage({ locale }: { locale: LocaleCode }) {
  const copy = useMemo(() => getTdeeBundle(locale), [locale]);
  const meta = LOCALES[locale];
  const isRtl = meta.dir === "rtl";

  const [inputA, setInputA] = useState<TdeeProfileInput>(() => DEFAULT_TDEE_INPUT);
  const [baselineSnapshot, setBaselineSnapshot] = useState<TdeeProfileInput>(
    () => DEFAULT_TDEE_INPUT
  );
  const [scenarioB, setScenarioB] = useState<TdeeProfileInput>(() => ({
    ...DEFAULT_TDEE_INPUT,
    dailyCalorieDeltaKcal: -250,
    goalMode: "recomp",
    trainingStatus: "intermediate",
  }));

  const [tab, setTab] = useState<ActiveTab>("overview");
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Hydrate URL query state or saved localStorage profile (opt-in) on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.search) {
      const parsed = deserializeTdeeFromQuery(window.location.search, DEFAULT_TDEE_INPUT);
      setInputA(parsed);
      setBaselineSnapshot(parsed);
      return;
    }
    try {
      const raw = window.localStorage?.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizeTdeeInput({ ...DEFAULT_TDEE_INPUT, ...JSON.parse(raw) });
        setInputA(parsed);
        setBaselineSnapshot(parsed);
      }
    } catch {
      // ignore storage failure
    }
  }, []);

  const safeA = useMemo(() => sanitizeTdeeInput(inputA), [inputA]);
  const safeB = useMemo(() => sanitizeTdeeInput(scenarioB), [scenarioB]);

  const updateA = useCallback((patch: Partial<TdeeProfileInput>) => {
    setInputA((prev) => ({ ...prev, ...patch }));
  }, []);

  const hardBlocked = useMemo(() => isClinicalHardBlocked(safeA), [safeA]);
  const bmr = useMemo(() => computeBmr(safeA), [safeA]);
  const tdee = useMemo(() => computeTdee(safeA, bmr.selectedKcal), [safeA, bmr.selectedKcal]);

  const planned = useMemo(
    () =>
      hardBlocked
        ? { nominalTargetIntakeKcal: tdee.tdeeKcal, effectiveDailyIntakeKcal: tdee.tdeeKcal }
        : resolvePlannedDailyIntake(safeA, tdee.tdeeKcal),
    [hardBlocked, safeA, tdee.tdeeKcal]
  );

  // When blocked, keep simulation strictly at maintenance so no deficit/surplus runs
  const simInput: TdeeProfileInput = useMemo(
    () =>
      hardBlocked
        ? { ...safeA, goalMode: "maintain", dailyCalorieDeltaKcal: 0 }
        : safeA,
    [hardBlocked, safeA]
  );

  const simulation = useMemo(() => simulateBodyComposition(simInput), [simInput]);
  const baselineSim = useMemo(
    () => simulateBodyComposition(sanitizeTdeeInput(baselineSnapshot)),
    [baselineSnapshot]
  );

  const solverResult = useMemo(() => {
    if (hardBlocked) return null;
    if (safeA.targetMode === "targetBodyFat") {
      return solveDailyIntakeForTargetBodyFat(safeA, safeA.targetBodyFatPct, safeA.horizonWeeks);
    }
    return solveDailyIntakeForTargetWeight(safeA, safeA.targetWeightKg, safeA.horizonWeeks);
  }, [hardBlocked, safeA]);

  const macros = useMemo(
    () =>
      computeMacroTargets({
        targetCalories: planned.effectiveDailyIntakeKcal,
        weightKg: safeA.weightKg,
        leanMassKg: bmr.leanMassKg,
        isDeficit: planned.effectiveDailyIntakeKcal < tdee.tdeeKcal - 50,
        config: safeA.macros,
      }),
    [planned.effectiveDailyIntakeKcal, safeA.weightKg, bmr.leanMassKg, tdee.tdeeKcal, safeA.macros]
  );

  const totalTrainingDays = useMemo(() => {
    const sumSessions = safeA.exercises.reduce((acc, ex) => acc + ex.sessionsPerWeek, 0);
    return Math.min(6, Math.max(1, Math.round(sumSessions || 3)));
  }, [safeA.exercises]);

  const cycling = useMemo(
    () =>
      computeCalorieCarbCycling({
        weeklyAverageKcal: planned.effectiveDailyIntakeKcal,
        trainingDaysPerWeek: totalTrainingDays,
        trainingDayBoostPct: safeA.macros.trainingDayCalorieBoostPct,
        baseMacros: macros,
      }),
    [planned.effectiveDailyIntakeKcal, totalTrainingDays, safeA.macros.trainingDayCalorieBoostPct, macros]
  );

  const hydration = useMemo(() => computeHydration(safeA), [safeA]);
  const tornado = useMemo(
    () => (hardBlocked ? [] : computeTornadoSensitivity(safeA)),
    [hardBlocked, safeA]
  );

  const issues = useMemo(
    () =>
      validateTdeeInput(safeA, {
        tdeeKcal: tdee.tdeeKcal,
        bmrKcal: bmr.selectedKcal,
        plannedIntakeKcal: planned.effectiveDailyIntakeKcal,
        weeklyWeightChangeKg: simulation.weightChangeKg / Math.max(1, safeA.horizonWeeks),
        projectedFinalBfPct: simulation.finalBodyFatPct,
        carbConflict: macros.carbConflict,
        proteinPerKg: macros.proteinG / safeA.weightKg,
        fatPerKg: macros.fatG / safeA.weightKg,
      }),
    [safeA, tdee.tdeeKcal, bmr.selectedKcal, planned.effectiveDailyIntakeKcal, simulation, macros]
  );

  const insights = useMemo(
    () =>
      generateTdeeInsights({
        input: safeA,
        bmr,
        tdee,
        simulation,
        macros,
        issues,
        plannedDailyIntakeKcal: planned.effectiveDailyIntakeKcal,
      }),
    [safeA, bmr, tdee, simulation, macros, issues, planned.effectiveDailyIntakeKcal]
  );

  const handleSaveLocal = () => {
    try {
      window.localStorage?.setItem(LOCAL_STORAGE_KEY, JSON.stringify(safeA));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleClearLocal = () => {
    try {
      window.localStorage?.removeItem(LOCAL_STORAGE_KEY);
      setSavedNotice(false);
    } catch {
      // ignore
    }
  };

  const handleCopyShareUrl = async () => {
    if (typeof window === "undefined") return;
    const qs = serializeTdeeToQuery(safeA);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${qs}`;
    window.history.replaceState(null, "", `?${qs}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildTdeeCsvExport({
      simulation,
      macros,
      hydration,
      unitSystem: safeA.unitSystem,
      headers: {
        week: copy.colWeek,
        day: copy.colDay,
        weight: copy.colWeight,
        fatMass: copy.colFatMass,
        leanMass: copy.colLeanMass,
        bodyFatPct: copy.colBodyFatPct,
        bmrKcal: copy.colBmr,
        tdeeKcal: copy.colTdee,
        intakeKcal: copy.colIntake,
        energyBalanceKcal: copy.colBalance,
        adaptiveThermogenesisKcal: copy.colAt,
        proteinG: copy.colProtein,
        carbsG: copy.colCarbs,
        fatG: copy.colFat,
        fiberG: copy.colFiber,
        waterMl: copy.colWater,
      },
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    a.href = url;
    a.download = `functivo-tdee-recomp-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const unit = massUnitLabel(safeA.unitSystem);
  const toDisp = (kg: number) =>
    safeA.unitSystem === "imperial" ? kgToLb(kg) : kg;

  const tabs: Array<{ id: ActiveTab; label: string }> = [
    { id: "overview", label: copy.tabOverview },
    { id: "activity", label: copy.tabActivityGoal },
    { id: "macros", label: copy.tabMacrosHydration },
    { id: "whatIf", label: copy.tabWhatIf },
    { id: "compare", label: copy.tabCompare },
    { id: "insights", label: copy.tabInsights },
  ];

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              {renderRtlBidi(copy.badge)}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {renderRtlBidi(copy.heading)}
            </h1>
            <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300">
              {renderRtlBidi(copy.subtitle)}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveLocal}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(savedNotice ? copy.localSavedNote : copy.saveLocalBtn)}
            </button>
            <button
              type="button"
              onClick={handleClearLocal}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copy.clearLocalBtn)}
            </button>
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copied ? copy.copiedToast : copy.copyShareBtn)}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              {renderRtlBidi(copy.exportCsvBtn)}
            </button>
          </div>
        </div>
      </section>

      {/* Clinical Safety & Educational Disclaimers */}
      <DisclaimerBanner
        copy={copy}
        issues={issues}
        isHardBlocked={hardBlocked}
        medicalConditionActive={safeA.conditions.medicalCondition}
      />

      {/* Live KPI Summary Strip */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50/60 p-3.5 dark:border-amber-500/30 dark:bg-amber-950/20">
          <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
            {renderRtlBidi(copy.kpiTdee)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr">{formatKcalValue(tdee.tdeeKcal, locale)} kcal</bdi>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            <bdi dir="ltr">
              {formatKcalValue(tdee.bandLowKcal, locale)}–
              {formatKcalValue(tdee.bandHighKcal, locale)}
            </bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiBmr)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr">{formatKcalValue(bmr.selectedKcal, locale)} kcal</bdi>
          </div>
          <div className="truncate text-[11px] text-slate-500">
            {renderRtlBidi(copy.bmrEquations[bmr.selectedEquation], isRtl)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiPlannedIntake)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-teal-700 dark:text-teal-300">
            <bdi dir="ltr">
              {formatKcalValue(planned.effectiveDailyIntakeKcal, locale)} kcal
            </bdi>
          </div>
          <div className="text-[11px] text-slate-500">
            <bdi dir="ltr">
              {Math.round(planned.effectiveDailyIntakeKcal - tdee.tdeeKcal) >= 0 ? "+" : ""}
              {Math.round(planned.effectiveDailyIntakeKcal - tdee.tdeeKcal)} kcal/d
            </bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiEndWeight)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr">
              {formatMassValue(simulation.finalWeightKg, safeA.unitSystem, locale)} {unit}
            </bdi>
          </div>
          <div className="text-[11px] text-slate-500">
            <bdi dir="ltr">
              {formatMassValue(simulation.bandFinalLowKg, safeA.unitSystem, locale)}–
              {formatMassValue(simulation.bandFinalHighKg, safeA.unitSystem, locale)} {unit}
            </bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiFatChange)} / {renderRtlBidi(copy.kpiLeanChange)}
          </div>
          <div className="mt-1 text-sm font-extrabold text-rose-600 dark:text-rose-300">
            <bdi dir="ltr">
              {toDisp(simulation.fatChangeKg) >= 0 ? "+" : ""}
              {formatDecimal(toDisp(simulation.fatChangeKg), locale, 2)} {unit}
            </bdi>
          </div>
          <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-300">
            <bdi dir="ltr">
              {toDisp(simulation.leanChangeKg) >= 0 ? "+" : ""}
              {formatDecimal(toDisp(simulation.leanChangeKg), locale, 2)} {unit}
            </bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>
              {locale === "ar"
                ? "البروتين / الكربوهيدرات / الدهون"
                : `${copy.kpiProtein} / ${copy.kpiCarbs} / ${copy.kpiFat}`}
            </span>
            <bdi
              dir="ltr"
              className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              P / C / F
            </bdi>
          </div>
          <div className="mt-1 text-base font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr">
              {Math.round(macros.proteinG)}P / {Math.round(macros.carbsG)}C /{" "}
              {Math.round(macros.fatG)}F
            </bdi>
          </div>
          <div className="text-[11px] text-sky-700 dark:text-sky-300">
            <bdi dir="ltr">
              {hydration.totalLiters} L · {Math.round(macros.fiberG)} g
            </bdi>{" "}
            <span>{renderRtlBidi(copy.kpiFiber)}</span>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label={copy.heading}
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              tab === t.id
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-200"
            }`}
          >
            {renderRtlBidi(t.label)}
          </button>
        ))}
      </div>

      {/* Tab Views */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <ProfileForm
              input={safeA}
              bmrSummary={bmr}
              onChange={updateA}
              locale={locale}
              copy={copy}
            />
          </div>
          <div className="space-y-6 lg:col-span-7">
            <TdeeBreakdown tdee={tdee} locale={locale} copy={copy} />
            {!hardBlocked && (
              <TrajectoryChart
                weeklyPoints={simulation.weeklyPoints}
                unitSystem={safeA.unitSystem}
                locale={locale}
                copy={copy}
              />
            )}
            <InsightsPanel insights={insights} copy={copy} />
          </div>
        </div>
      )}

      {tab === "activity" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ActivityForm input={safeA} onChange={updateA} locale={locale} copy={copy} />
          {!hardBlocked && (
            <GoalPanel
              input={safeA}
              solverResult={solverResult}
              onChange={updateA}
              onApplySolved={(solvedDelta) =>
                updateA({ targetMode: "rate", dailyCalorieDeltaKcal: solvedDelta })
              }
              locale={locale}
              copy={copy}
            />
          )}
        </div>
      )}

      {tab === "macros" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <MacroPanel
              input={safeA}
              macros={macros}
              cycling={cycling}
              hydration={hydration}
              onChange={updateA}
              locale={locale}
              copy={copy}
            />
          </div>
          <div className="space-y-6 lg:col-span-5">
            <CyclingChart cycling={cycling} locale={locale} copy={copy} />
            <TdeeBreakdown tdee={tdee} locale={locale} copy={copy} />
          </div>
        </div>
      )}

      {tab === "whatIf" && !hardBlocked && (
        <div className="space-y-6">
          <WhatIfPanel
            input={safeA}
            onApply={updateA}
            onReset={() => setInputA(baselineSnapshot)}
            locale={locale}
            copy={copy}
          />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <TrajectoryChart
              weeklyPoints={simulation.weeklyPoints}
              ghostPoints={baselineSim.weeklyPoints}
              unitSystem={safeA.unitSystem}
              locale={locale}
              copy={copy}
            />
            <TornadoChart
              drivers={tornado}
              unitSystem={safeA.unitSystem}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>
      )}

      {tab === "compare" && !hardBlocked && (
        <div className="space-y-6">
          <ScenarioCompare
            scenarioA={safeA}
            scenarioB={safeB}
            onCopyAtoB={() => setScenarioB(safeA)}
            onResetB={() =>
              setScenarioB({
                ...safeA,
                dailyCalorieDeltaKcal: -250,
                goalMode: "recomp",
                trainingStatus: "intermediate",
              })
            }
            onApplyPresetB={(preset) => {
              if (preset === "aggressive") {
                setScenarioB({
                  ...safeA,
                  goalMode: "lose",
                  dailyCalorieDeltaKcal: -Math.round(tdee.tdeeKcal * 0.25),
                  adherencePct: 90,
                });
              } else {
                setScenarioB({
                  ...safeA,
                  goalMode: "recomp",
                  dailyCalorieDeltaKcal: -Math.round(tdee.tdeeKcal * 0.1),
                  trainingStatus: "intermediate",
                  macros: {
                    ...safeA.macros,
                    useProteinAnchor: true,
                    proteinGramsPerKg: 2.0,
                  },
                });
              }
            }}
            locale={locale}
            copy={copy}
          />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GoalPanel
              input={safeB}
              solverResult={null}
              onChange={(p) => setScenarioB((prev) => ({ ...prev, ...p }))}
              onApplySolved={() => {}}
              locale={locale}
              copy={copy}
            />
            <TrajectoryChart
              weeklyPoints={simulateBodyComposition(safeB).weeklyPoints}
              ghostPoints={simulation.weeklyPoints}
              unitSystem={safeA.unitSystem}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>
      )}

      {tab === "insights" && <InsightsPanel insights={insights} copy={copy} />}
    </div>
  );
}
