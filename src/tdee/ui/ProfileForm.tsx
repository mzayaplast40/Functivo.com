"use client";

import React, { useEffect, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import { BMR_EQUATION_LIST } from "../engine/constants";
import { estimateBodyFatDeurenberg } from "../engine/bmr";
import { parseLocalizedNumber } from "../engine/digits";
import { cmToFtIn, ftInToCm, kgToLb, lbToKg } from "../engine/units";
import type {
  BiologicalSex,
  BmrEquation,
  BmrSummary,
  TdeeProfileInput,
  TrainingStatus,
  UnitSystem,
} from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatKcalValue } from "../charts/svg";

const fieldCls =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";
const labelCls = "block text-xs font-semibold text-slate-700 dark:text-slate-300";

export function ProfileForm({
  input,
  bmrSummary,
  onChange,
  locale,
  copy,
}: {
  input: TdeeProfileInput;
  bmrSummary: BmrSummary;
  onChange: (patch: Partial<TdeeProfileInput>) => void;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const isImp = input.unitSystem === "imperial";
  const isRtl = LOCALES[locale].dir === "rtl";
  const ftIn = cmToFtIn(input.heightCm);

  const [ageText, setAgeText] = useState(String(input.age));
  const [heightText, setHeightText] = useState(String(Math.round(input.heightCm)));
  const [ftText, setFtText] = useState(String(ftIn.feet));
  const [inText, setInText] = useState(String(ftIn.inches.toFixed(1)));
  const [weightText, setWeightText] = useState(
    isImp ? kgToLb(input.weightKg).toFixed(1) : input.weightKg.toFixed(1)
  );
  const [bfText, setBfText] = useState(
    input.bodyFatPct !== null ? String(input.bodyFatPct) : ""
  );
  const [lbmText, setLbmText] = useState(
    input.leanMassOverrideKg !== null ? String(input.leanMassOverrideKg) : ""
  );

  useEffect(() => {
    setAgeText(String(Math.round(input.age)));
    setHeightText(String(Math.round(input.heightCm)));
    const nextFtIn = cmToFtIn(input.heightCm);
    setFtText(String(nextFtIn.feet));
    setInText(String(Number(nextFtIn.inches.toFixed(1))));
    setWeightText(
      isImp ? kgToLb(input.weightKg).toFixed(1) : Number(input.weightKg.toFixed(1)).toString()
    );
    setBfText(input.bodyFatPct !== null ? String(Number(input.bodyFatPct.toFixed(1))) : "");
    setLbmText(
      input.leanMassOverrideKg !== null
        ? String(Number(input.leanMassOverrideKg.toFixed(1)))
        : ""
    );
  }, [
    input.unitSystem,
    input.age,
    input.heightCm,
    input.weightKg,
    input.bodyFatPct,
    input.leanMassOverrideKg,
    isImp,
  ]);

  const hasKnownBodyComp =
    input.bodyFatPct !== null || input.leanMassOverrideKg !== null;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.profileHeading)}
        </h2>
        <div
          role="group"
          aria-label={copy.unitSystemLabel}
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-[#08111a]"
        >
          {(["metric", "imperial"] as UnitSystem[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onChange({ unitSystem: u })}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                input.unitSystem === u
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              {renderRtlBidi(u === "metric" ? copy.unitMetric : copy.unitImperial)}
            </button>
          ))}
        </div>
      </div>

      {/* Sex & Age */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <span className={labelCls}>{renderRtlBidi(copy.sexLabel)}</span>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(["male", "female"] as BiologicalSex[]).map((sx) => (
              <button
                key={sx}
                type="button"
                onClick={() => onChange({ sex: sx })}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                  input.sex === sx
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                }`}
              >
                {renderRtlBidi(sx === "male" ? copy.sexMale : copy.sexFemale)}
              </button>
            ))}
          </div>
        </div>

        <label className={labelCls}>
          {renderRtlBidi(copy.ageLabel)}
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={ageText}
            onChange={(e) => {
              setAgeText(e.target.value);
              const n = parseLocalizedNumber(e.target.value, NaN);
              if (Number.isFinite(n) && n >= 10 && n <= 100) {
                onChange({ age: Math.round(n) });
              }
            }}
            className={fieldCls}
          />
        </label>
      </div>

      {/* Height & Weight (synced Metric/Imperial) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {isImp ? (
          <div className="grid grid-cols-2 gap-2">
            <label className={labelCls}>
              {renderRtlBidi(copy.heightFtLabel)}
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={ftText}
                onChange={(e) => {
                  setFtText(e.target.value);
                  const f = parseLocalizedNumber(e.target.value, NaN);
                  const inc = parseLocalizedNumber(inText, 0);
                  if (Number.isFinite(f) && f >= 3 && f <= 8) {
                    onChange({ heightCm: ftInToCm(f, inc) });
                  }
                }}
                className={fieldCls}
              />
            </label>
            <label className={labelCls}>
              {renderRtlBidi(copy.heightInLabel)}
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={inText}
                onChange={(e) => {
                  setInText(e.target.value);
                  const f = parseLocalizedNumber(ftText, 5);
                  const inc = parseLocalizedNumber(e.target.value, NaN);
                  if (Number.isFinite(inc) && inc >= 0 && inc < 12) {
                    onChange({ heightCm: ftInToCm(f, inc) });
                  }
                }}
                className={fieldCls}
              />
            </label>
          </div>
        ) : (
          <label className={labelCls}>
            {renderRtlBidi(copy.heightCmLabel)}
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={heightText}
              onChange={(e) => {
                setHeightText(e.target.value);
                const h = parseLocalizedNumber(e.target.value, NaN);
                if (Number.isFinite(h) && h >= 120 && h <= 240) {
                  onChange({ heightCm: h });
                }
              }}
              className={fieldCls}
            />
          </label>
        )}

        <label className={labelCls}>
          {renderRtlBidi(isImp ? copy.weightLbLabel : copy.weightKgLabel)}
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={weightText}
            onChange={(e) => {
              setWeightText(e.target.value);
              const w = parseLocalizedNumber(e.target.value, NaN);
              if (Number.isFinite(w) && w > 20) {
                const kg = isImp ? lbToKg(w) : w;
                if (kg >= 30 && kg <= 300) onChange({ weightKg: kg });
              }
            }}
            className={fieldCls}
          />
        </label>
      </div>

      {/* Body Fat %, BMI Estimate Button, Lean Mass Override */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>
            {renderRtlBidi(copy.bodyFatLabel)}
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              placeholder="—"
              value={bfText}
              onChange={(e) => {
                setBfText(e.target.value);
                const raw = e.target.value.trim();
                if (!raw) {
                  onChange({ bodyFatPct: null });
                  return;
                }
                const bf = parseLocalizedNumber(raw, NaN);
                if (Number.isFinite(bf) && bf >= 3 && bf <= 65) {
                  onChange({ bodyFatPct: bf });
                }
              }}
              className={fieldCls}
            />
          </label>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {renderRtlBidi(copy.bodyFatUnknownHint)}
            </span>
            <button
              type="button"
              onClick={() => {
                const est = estimateBodyFatDeurenberg(
                  input.weightKg,
                  input.heightCm,
                  input.age,
                  input.sex
                );
                onChange({ bodyFatPct: Number(est.toFixed(1)) });
              }}
              className="text-[11px] font-semibold text-amber-700 underline hover:text-amber-600 dark:text-amber-300"
              title={isolateBidiPlainText(copy.deurenbergNote)}
            >
              {renderRtlBidi(copy.estimateBfBtn)}
            </button>
          </div>
        </div>

        <label className={labelCls}>
          {renderRtlBidi(copy.leanMassOverrideLabel)}
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            placeholder="—"
            value={lbmText}
            onChange={(e) => {
              setLbmText(e.target.value);
              const raw = e.target.value.trim();
              if (!raw) {
                onChange({ leanMassOverrideKg: null });
                return;
              }
              const lbm = parseLocalizedNumber(raw, NaN);
              if (Number.isFinite(lbm) && lbm >= 20 && lbm < input.weightKg) {
                onChange({ leanMassOverrideKg: lbm });
              }
            }}
            className={fieldCls}
          />
        </label>
      </div>

      {/* Sleep & Resistance Training Status */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={labelCls}>
          {renderRtlBidi(copy.sleepHoursLabel)}: <bdi dir="ltr">{input.sleepHours.toFixed(1)} h</bdi>
          <input
            type="range"
            min={4}
            max={10}
            step={0.5}
            value={input.sleepHours}
            onChange={(e) => onChange({ sleepHours: Number(e.target.value) })}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className={labelCls}>
          {renderRtlBidi(copy.trainingStatusLabel)}
          <select
            value={input.trainingStatus}
            onChange={(e) =>
              onChange({ trainingStatus: e.target.value as TrainingStatus })
            }
            className={fieldCls}
          >
            {(
              ["sedentary", "novice", "intermediate", "advanced"] as TrainingStatus[]
            ).map((st) => (
              <option key={st} value={st}>
                {isolateBidiPlainText(copy.trainingStatuses[st])}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* BMR Equation Selection + Side-by-Side 5 Formulas */}
      <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
          {renderRtlBidi(copy.bmrComparisonTitle)}
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {BMR_EQUATION_LIST.map((eq) => {
            const cmp = bmrSummary.comparisons.find((c) => c.equation === eq);
            const disabled = Boolean(cmp?.requiresBodyFat && !hasKnownBodyComp);
            const active = bmrSummary.selectedEquation === eq;
            return (
              <button
                key={eq}
                type="button"
                disabled={disabled}
                title={disabled ? isolateBidiPlainText(copy.bmrRequiresBfTooltip) : cmp?.sourceNote}
                onClick={() => onChange({ bmrEquation: eq as BmrEquation })}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-start text-xs transition ${
                  active
                    ? "border-amber-500 bg-amber-500/15 font-bold text-slate-950 dark:text-white"
                    : disabled
                      ? "cursor-not-allowed border-slate-200/60 bg-slate-100/60 text-slate-400 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-600"
                      : "border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200"
                }`}
              >
                <span className="truncate pe-2">{renderRtlBidi(copy.bmrEquations[eq], isRtl)}</span>
                <bdi dir="ltr" className="shrink-0 font-mono font-bold">
                  {cmp?.kcal !== null && cmp?.kcal !== undefined
                    ? `${formatKcalValue(cmp.kcal, locale)} kcal`
                    : "—"}
                </bdi>
              </button>
            );
          })}
        </div>
      </div>

      {/* Special Clinical Screening Checkboxes */}
      <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
          {renderRtlBidi(copy.specialConditionsLabel)}
        </div>
        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.conditions.pregnant}
              onChange={(e) =>
                onChange({ conditions: { ...input.conditions, pregnant: e.target.checked } })
              }
              className="h-4 w-4 accent-rose-500"
            />
            <span>{copy.condPregnant}</span>
          </label>
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.conditions.breastfeeding}
              onChange={(e) =>
                onChange({
                  conditions: { ...input.conditions, breastfeeding: e.target.checked },
                })
              }
              className="h-4 w-4 accent-rose-500"
            />
            <span>{copy.condBreastfeeding}</span>
          </label>
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.conditions.eatingDisorderHistory}
              onChange={(e) =>
                onChange({
                  conditions: {
                    ...input.conditions,
                    eatingDisorderHistory: e.target.checked,
                  },
                })
              }
              className="h-4 w-4 accent-rose-500"
            />
            <span>{copy.condEdHistory}</span>
          </label>
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.conditions.medicalCondition}
              onChange={(e) =>
                onChange({
                  conditions: { ...input.conditions, medicalCondition: e.target.checked },
                })
              }
              className="h-4 w-4 accent-amber-500"
            />
            <span>{copy.condMedical}</span>
          </label>
        </div>
      </div>
    </div>
  );
}
