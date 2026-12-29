"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import {
  computeCountdownSnapshot,
  COUNTDOWN_PRESETS,
  decodeCustomEventFromParams,
  encodeCustomEventToParams,
  getNextPresetOccurrence,
  getPresetMeta,
  getSupportedTimezones,
  sanitizeEventText,
  sanitizeHexColor,
  zonedDateTimeToUtcMs,
  type CountdownPresetId,
  type CustomCountdownEvent,
} from "@/lib/viral/countdownMath";
import {
  HOLIDAY_DATA_YEAR_RANGE,
  SUPPORTED_COUNTRY_CODES,
  type SupportedCountryCode,
} from "@/lib/viral/holidayConfig";
import { buildIcsCalendar } from "@/lib/viral/pregnancyMath";
import { CalculatorShell } from "./CalculatorShell";
import { ResultCard } from "./ResultCard";
import { ShareButton } from "./ShareButton";
import { CountdownRing } from "./SimpleChart";

interface PinnedEntry {
  kind: "preset" | "custom";
  id: string; // presetId or custom event id
  country?: SupportedCountryCode;
}

const CUSTOM_EVENTS_KEY = "functivo_viral_countdown_custom_v1";
const PINNED_KEY = "functivo_viral_countdown_pinned_v1";
const MAX_PINNED = 6;
const EMOJI_CHOICES = ["🎉", "🎂", "✈️", "💍", "🎓", "🚀", "🌙", "🎄", "🏆", "❤️"] as const;
const COLOR_CHOICES = [
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#a855f7",
  "#f43f5e",
  "#ef4444",
  "#14b8a6",
  "#6366f1",
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatLocalizedDate(ymd: string, locale: LocaleCode): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return ymd;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(dt);
  } catch {
    return ymd;
  }
}

export function EventCountdownEnhanced({
  locale,
  initialPreset = "new-year",
}: {
  locale: LocaleCode;
  initialPreset?: CountdownPresetId;
}) {
  const copy = getViralPhase5Bundle(locale).countdown;
  const dir = LOCALES[locale].dir;

  const [selectedKind, setSelectedKind] = useState<"preset" | "custom">("preset");
  const [selectedPreset, setSelectedPreset] = useState<CountdownPresetId>(initialPreset);
  const [selectedCustomId, setSelectedCustomId] = useState<string | null>(null);
  const [country, setCountry] = useState<SupportedCountryCode>("US");
  const [timeZone, setTimeZone] = useState<string>("UTC");
  const [nowMs, setNowMs] = useState<number>(0);

  const [customEvents, setCustomEvents] = useState<CustomCountdownEvent[]>([]);
  const [sharedEvent, setSharedEvent] = useState<CustomCountdownEvent | null>(null);
  const [pinned, setPinned] = useState<PinnedEntry[]>([
    { kind: "preset", id: initialPreset, country: "US" },
  ]);

  // Creator form
  const [evName, setEvName] = useState("");
  const [evDate, setEvDate] = useState("2027-06-15");
  const [evTime, setEvTime] = useState("09:00");
  const [evEmoji, setEvEmoji] = useState("🎉");
  const [evColor, setEvColor] = useState("#f59e0b");

  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [embedOrigin, setEmbedOrigin] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const timezones = useMemo(() => getSupportedTimezones(), []);

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);

  const getCountryLabel = (code: SupportedCountryCode): string => {
    try {
      return regionNames?.of(code) ?? code;
    } catch {
      return code;
    }
  };

  // Mount hydration: browser timezone, localStorage, shared URL params (XSS-safe)
  useEffect(() => {
    setNowMs(Date.now());
    setEmbedOrigin(window.location.origin);

    try {
      const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (browserTz) setTimeZone(browserTz);
    } catch {
      // keep UTC fallback
    }

    let loadedCustom: CustomCountdownEvent[] = [];
    try {
      const rawCustom = window.localStorage.getItem(CUSTOM_EVENTS_KEY);
      if (rawCustom) {
        const parsed = JSON.parse(rawCustom) as unknown;
        if (Array.isArray(parsed)) {
          loadedCustom = parsed
            .filter(
              (item): item is CustomCountdownEvent =>
                Boolean(item) &&
                typeof item === "object" &&
                typeof (item as CustomCountdownEvent).id === "string" &&
                typeof (item as CustomCountdownEvent).name === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test((item as CustomCountdownEvent).dateYmd ?? "")
            )
            .map((e) => ({
              ...e,
              name: sanitizeEventText(e.name, 60),
              emoji: sanitizeEventText(e.emoji || "🎉", 8) || "🎉",
              colorHex: sanitizeHexColor(e.colorHex),
            }));
          setCustomEvents(loadedCustom);
        }
      }
    } catch {
      // ignore storage errors
    }

    try {
      const rawPinned = window.localStorage.getItem(PINNED_KEY);
      if (rawPinned) {
        const parsed = JSON.parse(rawPinned) as unknown;
        if (Array.isArray(parsed)) {
          const validPinned = parsed
            .filter(
              (p): p is PinnedEntry =>
                Boolean(p) &&
                typeof p === "object" &&
                ((p as PinnedEntry).kind === "preset" || (p as PinnedEntry).kind === "custom") &&
                typeof (p as PinnedEntry).id === "string"
            )
            .slice(0, MAX_PINNED);
          if (validPinned.length > 0) setPinned(validPinned);
        }
      }
    } catch {
      // ignore storage errors
    }

    // Check sanitized shared URL custom event params
    try {
      const sp = new URLSearchParams(window.location.search);
      const decoded = decodeCustomEventFromParams(sp);
      if (decoded) {
        setSharedEvent(decoded);
        setSelectedKind("custom");
        setSelectedCustomId(decoded.id);
        setTimeZone(decoded.timeZone);
      } else {
        const qPreset = sp.get("preset");
        if (qPreset && getPresetMeta(qPreset)) {
          setSelectedKind("preset");
          setSelectedPreset(qPreset as CountdownPresetId);
        }
      }
    } catch {
      // ignore URL errors
    }
  }, []);

  // Live 1s ticker that pauses when tab is hidden and cleans up cleanly
  useEffect(() => {
    let intervalId: number | null = null;

    const start = () => {
      if (intervalId !== null) return;
      setNowMs(Date.now());
      intervalId = window.setInterval(() => {
        if (!document.hidden) {
          setNowMs(Date.now());
        }
      }, 1000);
    };

    const stop = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const allCustomEvents = useMemo(() => {
    if (!sharedEvent) return customEvents;
    if (customEvents.some((e) => e.id === sharedEvent.id)) return customEvents;
    return [sharedEvent, ...customEvents];
  }, [customEvents, sharedEvent]);

  const activeCustom =
    selectedKind === "custom"
      ? allCustomEvents.find((e) => e.id === selectedCustomId) ?? null
      : null;

  const activePresetMeta = getPresetMeta(selectedPreset) ?? COUNTDOWN_PRESETS[0];

  const effectiveNow = nowMs || Date.UTC(2026, 0, 1);

  const activeDetails = useMemo(() => {
    if (activeCustom) {
      const targetUtcMs = zonedDateTimeToUtcMs(
        activeCustom.dateYmd,
        activeCustom.timeHHMM,
        activeCustom.timeZone || timeZone
      );
      const snapshot = computeCountdownSnapshot({
        targetYmd: activeCustom.dateYmd,
        targetUtcMs,
        nowMs: effectiveNow,
        timeZone: activeCustom.timeZone || timeZone,
      });
      return {
        title: activeCustom.name,
        emoji: activeCustom.emoji,
        colorHex: activeCustom.colorHex,
        targetYmd: activeCustom.dateYmd,
        targetTime: activeCustom.timeHHMM,
        targetTz: activeCustom.timeZone || timeZone,
        isLunarEstimated: false,
        snapshot,
      };
    }

    const occ = getNextPresetOccurrence(selectedPreset, effectiveNow, timeZone, country);
    const snapshot = computeCountdownSnapshot({
      targetYmd: occ.targetYmd,
      targetUtcMs: occ.targetUtcMs,
      prevUtcMs: occ.prevUtcMs,
      nowMs: effectiveNow,
      timeZone,
    });
    return {
      title: copy.presets[selectedPreset],
      emoji: activePresetMeta.emoji,
      colorHex: activePresetMeta.accentHex,
      targetYmd: occ.targetYmd,
      targetTime: "00:00",
      targetTz: timeZone,
      isLunarEstimated: activePresetMeta.isLunarEstimated,
      snapshot,
    };
  }, [
    activeCustom,
    selectedPreset,
    activePresetMeta,
    effectiveNow,
    timeZone,
    country,
    copy.presets,
  ]);

  // Throttled ARIA live announcement (updates only when title/status changes, NOT every second)
  useEffect(() => {
    if (!nowMs) return;
    if (activeDetails.snapshot.status === "today") {
      setAnnouncement(`${activeDetails.title}: ${copy.todayBanner}`);
    } else if (activeDetails.snapshot.status === "passed") {
      setAnnouncement(
        `${activeDetails.title}: ${copy.passedPrefix} (${activeDetails.snapshot.days} ${copy.daysLabel})`
      );
    } else {
      setAnnouncement(
        `${activeDetails.title}: ${activeDetails.snapshot.days} ${copy.daysLabel}`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDetails.title, activeDetails.snapshot.status, activeDetails.snapshot.days, Boolean(nowMs)]);

  const persistPinned = (next: PinnedEntry[]) => {
    setPinned(next);
    try {
      window.localStorage.setItem(PINNED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const currentPinKey =
    activeCustom ? `custom:${activeCustom.id}` : `preset:${selectedPreset}`;
  const isCurrentPinned = pinned.some(
    (p) => `${p.kind}:${p.id}` === currentPinKey
  );

  const handleTogglePin = () => {
    if (isCurrentPinned) {
      persistPinned(pinned.filter((p) => `${p.kind}:${p.id}` !== currentPinKey));
      return;
    }
    if (pinned.length >= MAX_PINNED) return;
    const entry: PinnedEntry = activeCustom
      ? { kind: "custom", id: activeCustom.id }
      : { kind: "preset", id: selectedPreset, country };
    persistPinned([...pinned, entry]);
  };

  const handleSaveCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeEventText(evName, 60);
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(evDate)) return;
    const newEv: CustomCountdownEvent = {
      id: `ev-${Date.now()}`,
      name,
      dateYmd: evDate,
      timeHHMM: /^\d{2}:\d{2}$/.test(evTime) ? evTime : "00:00",
      timeZone,
      emoji: sanitizeEventText(evEmoji, 8) || "🎉",
      colorHex: sanitizeHexColor(evColor),
    };
    const next = [newEv, ...customEvents].slice(0, 20);
    setCustomEvents(next);
    try {
      window.localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSelectedKind("custom");
    setSelectedCustomId(newEv.id);
    setEvName("");
  };

  const handleDeleteCustomEvent = (id: string) => {
    const next = customEvents.filter((ev) => ev.id !== id);
    setCustomEvents(next);
    try {
      window.localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    if (selectedCustomId === id) {
      setSelectedKind("preset");
      setSelectedCustomId(null);
    }
    persistPinned(pinned.filter((p) => !(p.kind === "custom" && p.id === id)));
  };

  const handleExportIcs = () => {
    const ics = buildIcsCalendar(activeDetails.title, [
      {
        uid: `functivo-countdown-${activeDetails.targetYmd}-${Date.now()}`,
        title: `${activeDetails.emoji} ${activeDetails.title}`,
        startDateYmd: activeDetails.targetYmd,
        description: `${activeDetails.title} (${activeDetails.targetTz})`,
      },
    ]);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `functivo-countdown-${activeDetails.targetYmd}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getShareUrl = (): string => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.search = "";
    if (activeCustom) {
      const sp = encodeCustomEventToParams(activeCustom);
      sp.forEach((v, k) => url.searchParams.set(k, v));
    } else {
      url.searchParams.set("preset", selectedPreset);
    }
    return url.toString();
  };

  const embedSnippet = useMemo(() => {
    const base = embedOrigin || "https://functivo.com";
    const path = `/${locale}/calculators/countdown-to-event?embed=1&preset=${encodeURIComponent(
      selectedPreset
    )}`;
    return `<iframe src="${base}${path}" width="100%" height="460" style="border:0;border-radius:16px;" loading="lazy" title="${sanitizeEventText(
      activeDetails.title,
      50
    )}"></iframe>`;
  }, [embedOrigin, locale, selectedPreset, activeDetails.title]);

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedSnippet);
      setCopiedEmbed(true);
      window.setTimeout(() => setCopiedEmbed(false), 2000);
    } catch {
      // ignore
    }
  };

  const pinnedDashboardItems = useMemo(() => {
    return pinned
      .map((p) => {
        if (p.kind === "custom") {
          const ev = allCustomEvents.find((e) => e.id === p.id);
          if (!ev) return null;
          const tMs = zonedDateTimeToUtcMs(ev.dateYmd, ev.timeHHMM, ev.timeZone);
          const snap = computeCountdownSnapshot({
            targetYmd: ev.dateYmd,
            targetUtcMs: tMs,
            nowMs: effectiveNow,
            timeZone: ev.timeZone,
          });
          return {
            entry: p,
            title: ev.name,
            emoji: ev.emoji,
            colorHex: ev.colorHex,
            targetYmd: ev.dateYmd,
            targetUtcMs: tMs,
            snapshot: snap,
          };
        }
        const meta = getPresetMeta(p.id);
        if (!meta) return null;
        const occ = getNextPresetOccurrence(meta.id, effectiveNow, timeZone, p.country ?? country);
        const snap = computeCountdownSnapshot({
          targetYmd: occ.targetYmd,
          targetUtcMs: occ.targetUtcMs,
          prevUtcMs: occ.prevUtcMs,
          nowMs: effectiveNow,
          timeZone,
        });
        return {
          entry: p,
          title: copy.presets[meta.id],
          emoji: meta.emoji,
          colorHex: meta.accentHex,
          targetYmd: occ.targetYmd,
          targetUtcMs: occ.targetUtcMs,
          snapshot: snap,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.targetUtcMs - b.targetUtcMs);
  }, [pinned, allCustomEvents, effectiveNow, timeZone, country, copy.presets]);

  const numFmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const snap = activeDetails.snapshot;

  const inputsPanel = (
    <div className="space-y-4">
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {copy.presetHeading}
        </span>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">
          {COUNTDOWN_PRESETS.map((p) => {
            const active = selectedKind === "preset" && selectedPreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedKind("preset");
                  setSelectedPreset(p.id);
                  setSelectedCustomId(null);
                }}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:text-amber-200"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200"
                }`}
              >
                <span aria-hidden="true" className="shrink-0 text-sm">
                  {p.emoji}
                </span>
                <span className="truncate">{copy.presets[p.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div className="space-y-1.5">
          <label
            htmlFor="cd-country"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            {copy.countryPickerLabel}
          </label>
          <select
            id="cd-country"
            value={country}
            onChange={(e) => setCountry(e.target.value as SupportedCountryCode)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {SUPPORTED_COUNTRY_CODES.map((code) => (
              <option key={code} value={code}>
                {getCountryLabel(code)} ({code})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cd-tz"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            {copy.timezoneLabel}
          </label>
          <select
            id="cd-tz"
            dir="ltr"
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {timezones.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom Event Creator */}
      <form
        onSubmit={handleSaveCustomEvent}
        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70"
      >
        <h3 className="text-xs font-bold text-slate-900 dark:text-white">
          {copy.creatorHeading}
        </h3>
        <div className="space-y-1">
          <label
            htmlFor="cd-name"
            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
          >
            {copy.eventNameLabel}
          </label>
          <input
            id="cd-name"
            type="text"
            value={evName}
            onChange={(e) => setEvName(e.target.value)}
            placeholder={copy.eventNamePlaceholder}
            maxLength={60}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label
              htmlFor="cd-date"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              {copy.eventDateLabel}
            </label>
            <input
              id="cd-date"
              type="date"
              dir="ltr"
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white dark:[color-scheme:dark]"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="cd-time"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              {copy.eventTimeLabel}
            </label>
            <input
              id="cd-time"
              type="time"
              dir="ltr"
              value={evTime}
              onChange={(e) => setEvTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white dark:[color-scheme:dark]"
            />
          </div>
        </div>
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {copy.eventEmojiLabel}
          </span>
          <div className="flex flex-wrap gap-1">
            {EMOJI_CHOICES.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEvEmoji(em)}
                className={`rounded-md px-2 py-1 text-sm ${
                  evEmoji === em
                    ? "bg-amber-500/25 ring-2 ring-amber-500"
                    : "bg-white ring-1 ring-slate-200 dark:bg-[#0d1924] dark:ring-slate-700"
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {copy.eventColorLabel}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {COLOR_CHOICES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                onClick={() => setEvColor(hex)}
                style={{ backgroundColor: hex }}
                className={`h-6 w-6 rounded-full transition-transform ${
                  evColor === hex ? "scale-110 ring-2 ring-slate-900 dark:ring-white" : ""
                }`}
              />
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
        >
          {copy.saveEventButton}
        </button>

        {customEvents.length > 0 && (
          <div className="space-y-1.5 border-t border-slate-200 pt-2.5 dark:border-slate-800">
            {customEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-[#0d1924]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedKind("custom");
                    setSelectedCustomId(ev.id);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-start font-semibold"
                >
                  <span aria-hidden="true">{ev.emoji}</span>
                  <span className="truncate">{ev.name}</span>
                  <bdi dir="ltr" className="text-[10px] text-slate-500">
                    ({ev.dateYmd})
                  </bdi>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomEvent(ev.id)}
                  className="shrink-0 font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                  {copy.deleteEventLabel}
                </button>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      {/* Throttled accessibility status announcer */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      {sharedEvent && activeCustom?.id === sharedEvent.id && (
        <div className="rounded-xl border border-sky-400/50 bg-sky-500/10 px-3.5 py-2 text-xs font-medium text-sky-900 dark:text-sky-200">
          {copy.sharedBannerLabel}
        </div>
      )}

      {/* Hero Live Countdown Display */}
      <div
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/75 p-5 dark:border-slate-800 dark:bg-[#08111a]/80"
        style={{ borderTopWidth: 4, borderTopColor: activeDetails.colorHex }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
              <span aria-hidden="true" className="text-2xl">
                {activeDetails.emoji}
              </span>
              <span>{activeDetails.title}</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {formatLocalizedDate(activeDetails.targetYmd, locale)} ·{" "}
              <bdi dir="ltr" className="font-mono font-semibold">
                {activeDetails.targetYmd} {activeDetails.targetTime} ({activeDetails.targetTz})
              </bdi>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTogglePin}
            disabled={!isCurrentPinned && pinned.length >= MAX_PINNED}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
              isCurrentPinned
                ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
                : "border-slate-300 bg-white text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200"
            }`}
          >
            {isCurrentPinned ? copy.unpinButton : copy.pinButton}
          </button>
        </div>

        {snap.status === "today" && (
          <div className="rounded-xl border border-emerald-400/60 bg-emerald-500/15 px-4 py-3 text-center text-sm font-extrabold text-emerald-800 motion-reduce:animate-none dark:text-emerald-200">
            {copy.todayBanner} 🎉
          </div>
        )}

        {snap.status === "passed" && (
          <div className="rounded-xl border border-rose-400/50 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-800 dark:text-rose-200">
            {copy.passedPrefix} · {copy.nextInLabel}:{" "}
            <bdi dir="ltr" className="tabular-nums">
              {numFmt.format(snap.days)} {copy.daysLabel}
            </bdi>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 sm:gap-3" dir="ltr">
          {[
            { value: numFmt.format(snap.days), label: copy.daysLabel },
            { value: pad2(snap.hours), label: copy.hoursLabel },
            { value: pad2(snap.minutes), label: copy.minutesLabel },
            { value: pad2(snap.seconds), label: copy.secondsLabel },
          ].map((box) => (
            <div
              key={box.label}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-2 py-3 text-center shadow-sm dark:border-slate-800 dark:bg-[#0d1924]"
            >
              <span className="text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-amber-300 sm:text-3xl">
                {nowMs ? box.value : "--"}
              </span>
              <span className="mt-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {box.label}
              </span>
            </div>
          ))}
        </div>

        {!activeCustom && (
          <div className="flex flex-col items-center gap-4 pt-2 sm:flex-row">
            <CountdownRing
              progressPct={snap.progressPct}
              centerTop={`${Math.round(snap.progressPct)}%`}
              centerBottom={copy.progressSinceLastLabel}
              ariaLabel={`${copy.progressSinceLastLabel}: ${Math.round(snap.progressPct)}%`}
            />
            <div className="grid w-full flex-1 gap-3 sm:grid-cols-2">
              <ResultCard
                label={copy.businessDaysLeftLabel}
                value={numFmt.format(snap.businessDaysLeft)}
                tone="emerald"
              />
              <ResultCard
                label={copy.weeksRemainingLabel}
                value={`${numFmt.format(snap.weeks)}w ${numFmt.format(snap.extraDays)}d`}
                tone="sky"
              />
            </div>
          </div>
        )}

        {activeCustom && (
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              label={copy.businessDaysLeftLabel}
              value={numFmt.format(snap.businessDaysLeft)}
              tone="emerald"
            />
            <ResultCard
              label={copy.weeksRemainingLabel}
              value={`${numFmt.format(snap.weeks)}w ${numFmt.format(snap.extraDays)}d`}
              tone="sky"
            />
          </div>
        )}

        {activeDetails.isLunarEstimated && (
          <p className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
            {copy.lunarRangeNote} (<bdi dir="ltr">{HOLIDAY_DATA_YEAR_RANGE}</bdi>)
          </p>
        )}
      </div>

      {/* Multi-countdown Pinned Dashboard */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {copy.dashboardHeading}
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            <bdi dir="ltr">
              {pinnedDashboardItems.length} / {MAX_PINNED}
            </bdi>{" "}
            · {copy.dashboardLimitNote}
          </span>
        </div>

        {pinnedDashboardItems.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {copy.dashboardEmpty}
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {pinnedDashboardItems.map((item) => (
              <div
                key={`${item.entry.kind}:${item.entry.id}`}
                style={{ borderInlineStartWidth: 4, borderInlineStartColor: item.colorHex }}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0d1924]"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (item.entry.kind === "custom") {
                      setSelectedKind("custom");
                      setSelectedCustomId(item.entry.id);
                    } else {
                      setSelectedKind("preset");
                      setSelectedPreset(item.entry.id as CountdownPresetId);
                    }
                  }}
                  className="min-w-0 flex-1 text-start"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <span aria-hidden="true">{item.emoji}</span>
                    <span className="truncate">{item.title}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    <bdi dir="ltr">{item.targetYmd}</bdi>
                  </div>
                </button>
                <div className="shrink-0 text-end">
                  <div className="text-sm font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                    <bdi dir="ltr">
                      {nowMs ? `${numFmt.format(item.snapshot.days)}d` : "--"}
                    </bdi>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      persistPinned(
                        pinned.filter(
                          (p) =>
                            `${p.kind}:${p.id}` !== `${item.entry.kind}:${item.entry.id}`
                        )
                      )
                    }
                    className="text-[10px] font-semibold text-slate-400 hover:text-rose-500"
                  >
                    {copy.unpinButton}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={copy.pinnedBadge}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleExportIcs}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.exportIcsLabel}
          </button>
          <ShareButton
            label={copy.shareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={activeDetails.title}
            getShareUrl={getShareUrl}
            shareText={`${activeDetails.emoji} ${activeDetails.title} — ${activeDetails.targetYmd}`}
          />
        </>
      }
      inputsPanel={inputsPanel}
      resultsPanel={resultsPanel}
      footerSlot={
        <div className="space-y-4">
          <p className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-300">
            {copy.holidayInfoNote}
          </p>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {copy.embedHeading}
              </h3>
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
              >
                {copiedEmbed ? copy.copiedLabel : copy.copyEmbedLabel}
              </button>
            </div>
            <textarea
              readOnly
              dir="ltr"
              rows={2}
              value={embedSnippet}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300"
            />
          </div>
        </div>
      }
    />
  );
}
