"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase7Bundle } from "@/i18n/viral/phase7";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { ResultCard } from "@/components/viral/ResultCard";
import { DateField } from "@/components/viral/DateField";
import { ShareButton } from "@/components/viral/ShareButton";
import { getTodayYmdInTimezone } from "@/lib/viral/countdownMath";
import {
  findCityByIana,
  findCityById,
  searchCities,
  type TimezonePairPreset,
  type WorldCity,
} from "@/lib/viral/timezoneCities";
import {
  calculateTimeDifference,
  classifyLocalHour,
  convertInstantToCities,
  findBestMeetingSlots,
  formatShortDate,
  formatTimeDisplay,
  formatUtcOffset,
  generateMeetingIcs,
  getDefaultUserTimeZone,
  getLocalizedCountryName,
  getZonedParts,
  resolveLocalDateTimeWithDstCheck,
  type HourBand,
  type MeetingParticipant,
  type WeekendPreset,
} from "@/lib/viral/timezoneMath";

type TzMode = "converter" | "planner" | "difference";

interface SavedCitySet {
  id: string;
  name: string;
  cityIds: string[];
}

const FAV_STORAGE_KEY = "functivo:viral:tz:favorites:v1";
const DEFAULT_CITY_IDS = ["new-york", "london", "riyadh", "dubai", "mumbai", "tokyo"];
const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120, 180, 240] as const;

interface CityAutocompleteProps {
  id: string;
  locale: LocaleCode;
  placeholder: string;
  onSelect: (city: WorldCity) => void;
}

function CityAutocomplete({ id, locale, placeholder, onSelect }: CityAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchCities(query, 10), [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const choose = (city: WorldCity) => {
    onSelect(city);
    setQuery("");
    setOpen(false);
    setActiveIndex(0);
  };

  return (
    <div ref={wrapRef} className="relative">
      <input
        id={id}
        type="text"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            setOpen(true);
            return;
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) => Math.min(results.length - 1, prev + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) => Math.max(0, prev - 1));
          } else if (e.key === "Enter" && open && results[activeIndex]) {
            e.preventDefault();
            choose(results[activeIndex]!);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls={`${id}-listbox`}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:placeholder:text-slate-500"
      />
      {open && results.length > 0 && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-[#0d1924]"
        >
          {results.map((city, idx) => (
            <li key={city.id} role="option" aria-selected={idx === activeIndex}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => choose(city)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs transition-colors ${
                  idx === activeIndex
                    ? "bg-amber-500/20 text-slate-950 dark:text-amber-200"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <span className="truncate font-semibold">
                  {city.city}{" "}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    · {getLocalizedCountryName(city.countryCode, locale)}
                  </span>
                </span>
                <bdi dir="ltr" className="shrink-0 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {city.iana}
                </bdi>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function bandVisual(band: HourBand): { cls: string; code: string } {
  switch (band) {
    case "working":
      return {
        cls: "bg-emerald-500/25 border-emerald-500/50 text-emerald-950 dark:bg-emerald-500/25 dark:border-emerald-400/40 dark:text-emerald-200",
        code: "W",
      };
    case "fringe":
      return {
        cls: "bg-amber-500/20 border-amber-500/50 text-amber-950 dark:bg-amber-500/20 dark:border-amber-400/40 dark:text-amber-200",
        code: "E",
      };
    case "night":
      return {
        cls: "bg-slate-200/80 border-slate-300/80 text-slate-600 dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-400",
        code: "N",
      };
    case "weekend":
      return {
        cls: "bg-rose-500/15 border-rose-400/40 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/35 dark:text-rose-200",
        code: "X",
      };
  }
}

interface Props {
  locale: LocaleCode;
  initialPair?: TimezonePairPreset;
}

export function TimeZoneMeetingEnhanced({ locale, initialPair }: Props) {
  const copy = getViralPhase7Bundle(locale).timezone;
  const isRtl = LOCALES[locale].dir === "rtl";

  const [mode, setMode] = useState<TzMode>(initialPair ? "difference" : "converter");
  const [use24Hour, setUse24Hour] = useState<boolean>(true);
  const [sourceCityId, setSourceCityId] = useState<string>(initialPair?.fromCityId ?? "london");
  const [targetCityIds, setTargetCityIds] = useState<string[]>(
    initialPair
      ? [initialPair.fromCityId, initialPair.toCityId, "riyadh", "tokyo"]
      : DEFAULT_CITY_IDS
  );
  const [dateYmd, setDateYmd] = useState<string>("2026-07-01");
  const [timeHHMM, setTimeHHMM] = useState<string>("12:00");
  const [durationMin, setDurationMin] = useState<number>(60);
  const [nowMs, setNowMs] = useState<number>(0);

  // Difference mode cities
  const [cityAId, setCityAId] = useState<string>(initialPair?.fromCityId ?? "new-york");
  const [cityBId, setCityBId] = useState<string>(initialPair?.toCityId ?? "london");

  // Meeting participants
  const [participants, setParticipants] = useState<MeetingParticipant[]>([
    {
      id: "p-1",
      label: "London",
      cityId: "london",
      iana: "Europe/London",
      workStartHour: 9,
      workEndHour: 17,
      weekendPreset: "sat-sun",
    },
    {
      id: "p-2",
      label: "Riyadh",
      cityId: "riyadh",
      iana: "Asia/Riyadh",
      workStartHour: 9,
      workEndHour: 17,
      weekendPreset: "fri-sat",
    },
    {
      id: "p-3",
      label: "New York",
      cityId: "new-york",
      iana: "America/New_York",
      workStartHour: 9,
      workEndHour: 17,
      weekendPreset: "sat-sun",
    },
  ]);

  const [favorites, setFavorites] = useState<SavedCitySet[]>([]);
  const [favName, setFavName] = useState("");
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Initialize user timezone & today's date client-side (geolocation-free)
  useEffect(() => {
    const userTz = getDefaultUserTimeZone();
    const matched = findCityByIana(userTz);
    const now = Date.now();
    setNowMs(now);
    setDateYmd(getTodayYmdInTimezone(now, userTz));
    if (!initialPair && matched) {
      setSourceCityId(matched.id);
    }
    try {
      const raw = localStorage.getItem(FAV_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedCitySet[];
        if (Array.isArray(parsed)) setFavorites(parsed.slice(0, 8));
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialPair]);

  // Live ticking world clock — pauses when tab hidden, cleaned up on unmount
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (intervalId) return;
      intervalId = setInterval(() => {
        setNowMs(Date.now());
      }, 1000);
    };
    const stop = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else {
        setNowMs(Date.now());
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const sourceCity = findCityById(sourceCityId) ?? findCityById("london")!;
  const targetCities = useMemo(
    () =>
      targetCityIds
        .map((id) => findCityById(id))
        .filter((c): c is WorldCity => Boolean(c))
        .slice(0, 8),
    [targetCityIds]
  );

  const dstResolution = useMemo(
    () => resolveLocalDateTimeWithDstCheck(dateYmd, timeHHMM, sourceCity.iana),
    [dateYmd, timeHHMM, sourceCity.iana]
  );

  const convertedRows = useMemo(
    () => convertInstantToCities(dstResolution.utcMs, sourceCity.iana, targetCities),
    [dstResolution.utcMs, sourceCity.iana, targetCities]
  );

  const cityA = findCityById(cityAId) ?? findCityById("new-york")!;
  const cityB = findCityById(cityBId) ?? findCityById("london")!;

  const diffResult = useMemo(
    () => calculateTimeDifference(cityA.iana, cityB.iana, dateYmd, nowMs || dstResolution.utcMs),
    [cityA.iana, cityB.iana, dateYmd, nowMs, dstResolution.utcMs]
  );

  const bestSlotsResult = useMemo(
    () =>
      findBestMeetingSlots({
        participants,
        ymd: dateYmd,
        anchorTz: sourceCity.iana,
        durationMinutes: durationMin,
        stepMinutes: 30,
      }),
    [participants, dateYmd, sourceCity.iana, durationMin]
  );

  const selectedStartMinutes = useMemo(() => {
    const [h, m] = timeHHMM.split(":").map(Number);
    return ((h ?? 12) * 60 + (m ?? 0)) % (24 * 60);
  }, [timeHHMM]);

  const setMinutesOnSlider = (mins: number) => {
    const clamped = Math.max(0, Math.min(23 * 60 + 45, mins));
    const hh = String(Math.floor(clamped / 60)).padStart(2, "0");
    const mm = String(clamped % 60).padStart(2, "0");
    setTimeHHMM(`${hh}:${mm}`);
  };

  const buildSummaryText = (): string => {
    const activeCities =
      mode === "planner"
        ? participants.map((p) => ({ label: p.label, iana: p.iana }))
        : convertedRows.map((r) => ({ label: r.city.city, iana: r.city.iana }));
    const parts = activeCities.map((c) => {
      const t = formatTimeDisplay(dstResolution.utcMs, c.iana, locale, use24Hour);
      const d = formatShortDate(dstResolution.utcMs, c.iana, locale);
      return `${d} ${t} ${c.label}`;
    });
    return `${copy.title}: ${parts.join(" / ")}`;
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadIcs = () => {
    const ics = generateMeetingIcs({
      title: `${copy.title} (${sourceCity.city})`,
      description: buildSummaryText(),
      startUtcMs: dstResolution.utcMs,
      endUtcMs: dstResolution.utcMs + durationMin * 60_000,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `functivo-meeting-${dateYmd}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveFavorite = () => {
    const name = favName.trim() || `${sourceCity.city} (${targetCities.length})`;
    const next: SavedCitySet[] = [
      { id: `fav-${Date.now()}`, name, cityIds: targetCityIds },
      ...favorites,
    ].slice(0, 8);
    setFavorites(next);
    setFavName("");
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleReset = () => {
    setTargetCityIds(DEFAULT_CITY_IDS);
    setSourceCityId("london");
    setTimeHHMM("12:00");
    setDurationMin(60);
    setMode(initialPair ? "difference" : "converter");
  };

  const formatDiff = (h: number) => {
    const sign = h >= 0 ? "+" : "";
    const num = Number.isInteger(h) ? h.toFixed(0) : h.toFixed(2).replace(/\.?0+$/, "");
    return `${sign}${num}${copy.hoursUnit}`;
  };

  const activeHoursStrip = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    return isRtl ? hours.reverse() : hours;
  }, [isRtl]);

  const currentHourBucket = Math.floor(selectedStartMinutes / 60);

  return (
    <CalculatorShell
      dir={isRtl ? "rtl" : "ltr"}
      badge="Phase 7 · IANA / DST"
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<"12" | "24">
            ariaLabel="Clock format"
            compact
            value={use24Hour ? "24" : "12"}
            onChange={(v) => setUse24Hour(v === "24")}
            options={[
              { value: "12", label: copy.toggle12h },
              { value: "24", label: copy.toggle24h },
            ]}
          />
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copiedSummary ? copy.copiedLabel : copy.copySummaryLabel}
          </button>
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            {copy.downloadIcsLabel}
          </button>
          <ShareButton
            label={copy.shareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
          />
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
          >
            {copy.resetLabel}
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <SegmentedControl<TzMode>
            ariaLabel={copy.title}
            value={mode}
            onChange={setMode}
            options={[
              { value: "converter", label: copy.modeConverter },
              { value: "planner", label: copy.modePlanner },
              { value: "difference", label: copy.modeDifference },
            ]}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <DateField
              id="tz-date"
              label={copy.sourceDateLabel}
              value={dateYmd}
              onChange={setDateYmd}
            />
            <div className="space-y-1.5">
              <label
                htmlFor="tz-time"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {copy.sourceTimeLabel}
              </label>
              <input
                id="tz-time"
                type="time"
                dir="ltr"
                value={timeHHMM}
                onChange={(e) => setTimeHHMM(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
            </div>
          </div>

          {dstResolution.status === "gap" && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              {copy.dstGapWarning} (<bdi dir="ltr">{dstResolution.resolvedHHMM}</bdi>)
            </div>
          )}
          {dstResolution.status === "overlap" && (
            <div className="rounded-xl border border-sky-500/40 bg-sky-500/10 p-3 text-xs text-sky-900 dark:text-sky-200">
              {copy.dstOverlapWarning}
            </div>
          )}

          {mode !== "difference" && (
            <div className="space-y-1.5">
              <label
                htmlFor="tz-source-city"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {copy.sourceCityLabel}:{" "}
                <span className="text-amber-700 dark:text-amber-300">{sourceCity.city}</span>
              </label>
              <CityAutocomplete
                id="tz-source-city"
                locale={locale}
                placeholder={copy.searchCityPlaceholder}
                onSelect={(c) => setSourceCityId(c.id)}
              />
            </div>
          )}

          {mode === "converter" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <label
                htmlFor="tz-add-city"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {copy.addCityButton} ({targetCities.length}/8)
              </label>
              <CityAutocomplete
                id="tz-add-city"
                locale={locale}
                placeholder={copy.searchCityPlaceholder}
                onSelect={(c) => {
                  setTargetCityIds((prev) =>
                    prev.includes(c.id) || prev.length >= 8 ? prev : [...prev, c.id]
                  );
                }}
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={favName}
                  onChange={(e) => setFavName(e.target.value)}
                  placeholder={copy.favoriteNamePlaceholder}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleSaveFavorite}
                  className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  {copy.saveFavoriteLabel}
                </button>
              </div>
              {favorites.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {copy.favoritesHeading}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {favorites.map((f) => (
                      <div
                        key={f.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-[#0d1924]"
                      >
                        <button
                          type="button"
                          onClick={() => setTargetCityIds(f.cityIds)}
                          className="font-semibold text-slate-800 hover:text-amber-600 dark:text-slate-200"
                        >
                          {f.name}
                        </button>
                        <button
                          type="button"
                          aria-label={copy.removeLabel}
                          onClick={() => {
                            const next = favorites.filter((x) => x.id !== f.id);
                            setFavorites(next);
                            try {
                              localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
                            } catch {
                              // Ignore
                            }
                          }}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === "planner" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="tz-duration"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {copy.durationLabel}
                </label>
                <select
                  id="tz-duration"
                  dir="ltr"
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  {DURATION_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m} {copy.minutesShort}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                {participants.map((p) => (
                  <div
                    key={p.id}
                    className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-[#0d1924]"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={p.label}
                        onChange={(e) =>
                          setParticipants((prev) =>
                            prev.map((x) => (x.id === p.id ? { ...x, label: e.target.value } : x))
                          )
                        }
                        placeholder={copy.participantNamePlaceholder}
                        className="min-w-0 flex-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                      />
                      <bdi dir="ltr" className="text-[10px] text-slate-500 dark:text-slate-400">
                        {p.iana.split("/").pop()?.replace(/_/g, " ")}
                      </bdi>
                      {participants.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setParticipants((prev) => prev.filter((x) => x.id !== p.id))
                          }
                          aria-label={copy.removeLabel}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] text-slate-500">{copy.workHoursLabel}</span>
                      <input
                        type="number"
                        dir="ltr"
                        min={0}
                        max={22}
                        value={p.workStartHour}
                        onChange={(e) =>
                          setParticipants((prev) =>
                            prev.map((x) =>
                              x.id === p.id
                                ? { ...x, workStartHour: Math.max(0, Math.min(22, Number(e.target.value))) }
                                : x
                            )
                          )
                        }
                        className="w-12 rounded border border-slate-300 px-1 py-0.5 text-center text-[11px] tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                      />
                      <span>–</span>
                      <input
                        type="number"
                        dir="ltr"
                        min={1}
                        max={24}
                        value={p.workEndHour}
                        onChange={(e) =>
                          setParticipants((prev) =>
                            prev.map((x) =>
                              x.id === p.id
                                ? { ...x, workEndHour: Math.max(x.workStartHour + 1, Math.min(24, Number(e.target.value))) }
                                : x
                            )
                          )
                        }
                        className="w-12 rounded border border-slate-300 px-1 py-0.5 text-center text-[11px] tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                      />
                      <select
                        value={p.weekendPreset}
                        onChange={(e) =>
                          setParticipants((prev) =>
                            prev.map((x) =>
                              x.id === p.id
                                ? { ...x, weekendPreset: e.target.value as WeekendPreset }
                                : x
                            )
                          )
                        }
                        aria-label={copy.weekendLabel}
                        className="ms-auto rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] dark:border-slate-700 dark:bg-[#08111a]"
                      >
                        <option value="sat-sun">{copy.weekends["sat-sun"]}</option>
                        <option value="fri-sat">{copy.weekends["fri-sat"]}</option>
                        <option value="fri-only">{copy.weekends["fri-only"]}</option>
                        <option value="sun-only">{copy.weekends["sun-only"]}</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              {participants.length < 8 && (
                <CityAutocomplete
                  id="tz-add-participant"
                  locale={locale}
                  placeholder={`${copy.addParticipantButton} — ${copy.searchCityPlaceholder}`}
                  onSelect={(c) => {
                    setParticipants((prev) =>
                      prev.length >= 8
                        ? prev
                        : [
                            ...prev,
                            {
                              id: `p-${Date.now()}`,
                              label: c.city,
                              cityId: c.id,
                              iana: c.iana,
                              workStartHour: 9,
                              workEndHour: 17,
                              weekendPreset:
                                c.region === "middleEast" ? "fri-sat" : "sat-sun",
                            },
                          ]
                    );
                  }}
                />
              )}
            </div>
          )}

          {mode === "difference" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {copy.cityALabel}: <span className="text-amber-700 dark:text-amber-300">{cityA.city}</span>
                </label>
                <CityAutocomplete
                  id="tz-diff-a"
                  locale={locale}
                  placeholder={copy.searchCityPlaceholder}
                  onSelect={(c) => setCityAId(c.id)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {copy.cityBLabel}: <span className="text-amber-700 dark:text-amber-300">{cityB.city}</span>
                </label>
                <CityAutocomplete
                  id="tz-diff-b"
                  locale={locale}
                  placeholder={copy.searchCityPlaceholder}
                  onSelect={(c) => setCityBId(c.id)}
                />
              </div>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {copy.dstDisclaimer}
          </p>
        </div>
      }
      resultsPanel={
        <div className="space-y-4">
          {mode === "converter" && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[460px] text-start text-xs">
                <thead className="bg-slate-100 text-[11px] uppercase text-slate-600 dark:bg-[#08111a] dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 text-start">{copy.colCity}</th>
                    <th className="px-3 py-2 text-start">{copy.colLocalTime}</th>
                    <th className="px-3 py-2 text-start">{copy.colOffset}</th>
                    <th className="px-3 py-2 text-start">{copy.colDayDiff}</th>
                    <th className="px-2 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {convertedRows.map((row) => (
                    <tr key={row.city.id} className="hover:bg-slate-50/60 dark:hover:bg-[#112130]/50">
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {row.city.city}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {getLocalizedCountryName(row.city.countryCode, locale)}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <bdi dir="ltr" className="text-sm font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                          {formatTimeDisplay(dstResolution.utcMs, row.city.iana, locale, use24Hour)}
                        </bdi>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {formatShortDate(dstResolution.utcMs, row.city.iana, locale)}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <bdi dir="ltr" className="font-mono text-[11px] font-semibold">
                          {row.offsetLabel}
                        </bdi>
                        <div className="mt-0.5 flex items-center gap-1">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                              row.parts.isDst
                                ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                                : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                            }`}
                          >
                            {row.parts.isDst ? copy.dstBadge : copy.stdBadge}
                          </span>
                          {row.parts.abbr && (
                            <bdi dir="ltr" className="text-[10px] text-slate-500">
                              {row.parts.abbr}
                            </bdi>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                            row.dayDelta === 0
                              ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                              : "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                          }`}
                        >
                          {row.dayDelta === 0
                            ? copy.daySame
                            : row.dayDelta > 0
                              ? copy.dayNext
                              : copy.dayPrev}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 text-end">
                        <button
                          type="button"
                          onClick={() =>
                            setTargetCityIds((prev) => prev.filter((id) => id !== row.city.id))
                          }
                          aria-label={copy.removeLabel}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {mode === "planner" && (
            <div className="space-y-4">
              {/* Scrub Slider */}
              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <label htmlFor="tz-scrub-slider">{copy.scrubSliderLabel}</label>
                  <bdi dir="ltr" className="font-mono text-amber-700 dark:text-amber-300">
                    {timeHHMM} ({sourceCity.city}) · {durationMin} {copy.minutesShort}
                  </bdi>
                </div>
                <input
                  id="tz-scrub-slider"
                  type="range"
                  dir="ltr"
                  min={0}
                  max={23 * 60 + 45}
                  step={15}
                  value={selectedStartMinutes}
                  onChange={(e) => setMinutesOnSlider(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
                <div className="flex flex-wrap gap-3 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-block h-3 w-3 rounded border border-emerald-500/60 bg-emerald-500/30 text-center leading-3">W</span>
                    {copy.legendWorking}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-block h-3 w-3 rounded border border-amber-500/60 bg-amber-500/25 text-center leading-3">E</span>
                    {copy.legendFringe}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-block h-3 w-3 rounded border border-slate-400/60 bg-slate-300/70 text-center leading-3 dark:bg-slate-700">N</span>
                    {copy.legendNight}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-block h-3 w-3 rounded border border-rose-500/50 bg-rose-500/20 text-center leading-3">X</span>
                    {copy.legendWeekend}
                  </span>
                </div>
              </div>

              {/* 24-hour Multi-Row Timeline (mirrored cleanly in RTL) */}
              <div className="space-y-2 overflow-x-auto rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                {participants.map((p) => {
                  const baseDayUtc = resolveLocalDateTimeWithDstCheck(dateYmd, "00:00", sourceCity.iana).utcMs;
                  return (
                    <div key={p.id} className="min-w-[560px] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-900 dark:text-white">{p.label}</span>
                        <bdi dir="ltr" className="font-mono text-[10px] text-amber-700 dark:text-amber-300">
                          {formatTimeDisplay(dstResolution.utcMs, p.iana, locale, use24Hour)}
                        </bdi>
                      </div>
                      <div className="grid grid-cols-24 gap-0.5" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                        {activeHoursStrip.map((h) => {
                          const cellUtc = baseDayUtc + h * 3_600_000;
                          const local = getZonedParts(cellUtc, p.iana);
                          const band = classifyLocalHour(
                            local.hour,
                            local.weekday,
                            p.workStartHour,
                            p.workEndHour,
                            p.weekendPreset
                          );
                          const vis = bandVisual(band);
                          const isSelected = h === currentHourBucket;
                          return (
                            <button
                              key={h}
                              type="button"
                              onClick={() => setMinutesOnSlider(h * 60)}
                              title={`${p.label}: ${String(local.hour).padStart(2, "0")}:00 (${band})`}
                              className={`flex flex-col items-center justify-center rounded border py-1 text-[9px] font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                                vis.cls
                              } ${isSelected ? "ring-2 ring-amber-500 scale-105 z-10" : ""}`}
                            >
                              <bdi dir="ltr">{local.hour}</bdi>
                              <span className="opacity-70">{vis.code}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Top 5 Recommended Slots */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {copy.bestSlotsHeading}
                </h3>
                {!bestSlotsResult.hasFullWorkingOverlap && (
                  <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-[11px] text-amber-900 dark:text-amber-200">
                    {copy.noOverlapWarning}
                  </div>
                )}
                <div className="space-y-2">
                  {bestSlotsResult.topSlots.map((slot, idx) => {
                    const outside = slot.statuses.filter((s) => !s.isFullyWorking);
                    return (
                      <button
                        key={slot.startUtcMs}
                        type="button"
                        onClick={() => {
                          const anchorParts = getZonedParts(slot.startUtcMs, sourceCity.iana);
                          setTimeHHMM(anchorParts.hhmm);
                        }}
                        className="flex w-full flex-col gap-1 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-start text-xs transition-colors hover:border-amber-500 dark:border-slate-800 dark:bg-[#08111a]/75 dark:hover:border-amber-400"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            #{idx + 1}{" "}
                            <bdi dir="ltr" className="text-amber-700 dark:text-amber-300">
                              {formatTimeDisplay(slot.startUtcMs, sourceCity.iana, locale, use24Hour)} –{" "}
                              {formatTimeDisplay(slot.endUtcMs, sourceCity.iana, locale, use24Hour)}
                            </bdi>{" "}
                            ({sourceCity.city})
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                              slot.allWorking
                                ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                                : "bg-amber-500/20 text-amber-900 dark:text-amber-200"
                            }`}
                          >
                            {slot.allWorking
                              ? copy.allInsideWorking
                              : `${copy.outsideHoursLabel}: ${outside.map((o) => o.label).join(", ")}`}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                          {slot.statuses.map((s) => (
                            <span key={s.participantId}>
                              {s.label}:{" "}
                              <bdi dir="ltr" className="font-semibold">
                                {formatTimeDisplay(slot.startUtcMs, s.iana, locale, use24Hour)}
                              </bdi>{" "}
                              ({bandVisual(s.worstBand).code})
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {mode === "difference" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  highlight
                  label={copy.diffNowLabel}
                  value={formatDiff(diffResult.nowDiffHours)}
                  subtext={`${cityA.city} → ${cityB.city}`}
                />
                <ResultCard
                  tone="sky"
                  label={copy.diffOnDateLabel}
                  value={formatDiff(diffResult.dateDiffHours)}
                  subtext={`${dateYmd} · ${formatUtcOffset(diffResult.srcParts.offsetMinutes)} → ${formatUtcOffset(diffResult.tgtParts.offsetMinutes)}`}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  label={`${cityA.city} (${diffResult.srcParts.isDst ? copy.dstBadge : copy.stdBadge})`}
                  value={formatTimeDisplay(dstResolution.utcMs, cityA.iana, locale, use24Hour)}
                  subtext={formatUtcOffset(diffResult.srcParts.offsetMinutes)}
                />
                <ResultCard
                  label={`${cityB.city} (${diffResult.tgtParts.isDst ? copy.dstBadge : copy.stdBadge})`}
                  value={formatTimeDisplay(dstResolution.utcMs, cityB.iana, locale, use24Hour)}
                  subtext={formatUtcOffset(diffResult.tgtParts.offsetMinutes)}
                />
              </div>

              {diffResult.dstChangeWithin30Days ? (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs font-medium text-amber-900 dark:text-amber-200">
                  {copy.dstMismatchWarning
                    .replace("{diff}", formatDiff(diffResult.mismatchDiffHours ?? diffResult.dateDiffHours))
                    .replace("{date}", diffResult.dstChangeDateYmd ?? dateYmd)}
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                  {copy.noDstChangeNote}
                </div>
              )}
            </div>
          )}
        </div>
      }
      footerSlot={
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {copy.clockStripHeading}
          </h3>
          {/* aria-live="off" prevents screen readers announcing every second */}
          <div aria-live="off" className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {targetCities.slice(0, 6).map((c) => {
              const clockTime = nowMs
                ? formatTimeDisplay(nowMs, c.iana, locale, use24Hour, true)
                : "--:--:--";
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]/80"
                >
                  <div className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {c.city}
                  </div>
                  <bdi
                    dir="ltr"
                    className="mt-0.5 block font-mono text-sm font-extrabold text-slate-900 tabular-nums dark:text-amber-300"
                  >
                    {clockTime}
                  </bdi>
                </div>
              );
            })}
          </div>
        </div>
      }
    />
  );
}
