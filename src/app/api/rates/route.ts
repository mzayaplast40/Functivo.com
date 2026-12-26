import { NextResponse } from "next/server";

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  SAR: 3.75,
  AED: 3.6725,
  EGP: 49.5,
  KWD: 0.307,
  QAR: 3.64,
  JOD: 0.709,
  MAD: 9.85,
  JPY: 153.2,
  CNY: 7.24,
  HKD: 7.78,
  TWD: 32.4,
  INR: 84.4,
  BRL: 5.78,
  TRY: 34.8,
  RUB: 98.5,
  CAD: 1.39,
  AUD: 1.53,
  CHF: 0.88,
  SGD: 1.34,
  NZD: 1.68,
  ZAR: 18.1,
  NGN: 1650,
  MXN: 20.2,
  ARS: 1015,
  COP: 4380,
  CLP: 975,
  KRW: 1410,
  IDR: 15850,
  MYR: 4.44,
  THB: 34.3,
  VND: 25400,
  PHP: 58.6,
  PKR: 278,
  BDT: 119.5,
  PLN: 4.06,
  SEK: 10.9,
  NOK: 11.05,
  DKK: 6.86,
  CZK: 23.4,
  HUF: 386,
  RON: 4.58,
  UAH: 41.5,
  KES: 129,
};

export async function GET() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch("https://api.frankfurter.app/latest?from=USD", {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      date?: string;
      rates?: Record<string, number>;
    };

    if (!data?.rates || typeof data.rates !== "object") {
      throw new Error("Invalid upstream payload");
    }

    return NextResponse.json({
      source: "Frankfurter (ECB Reference)",
      live: true,
      date: data.date || new Date().toISOString().slice(0, 10),
      base: "USD",
      rates: { ...FALLBACK_RATES, ...data.rates, USD: 1 },
    });
  } catch {
    return NextResponse.json({
      source: "Offline Reference Snapshot",
      live: false,
      date: "2026-12-01",
      base: "USD",
      rates: FALLBACK_RATES,
    });
  }
}
