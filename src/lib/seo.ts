import type { Metadata } from "next";
import { LOCALE_CODES, type LocaleCode } from "@/i18n/translations";

export function getPublicOrigin(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.APP_URL,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw.trim());
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") continue;
      if (parsed.username || parsed.password) continue;
      return parsed.origin;
    } catch {
      continue;
    }
  }
  return null;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildLocaleAlternates(pathWithoutLocale: string, currentLocale: LocaleCode) {
  const origin = getPublicOrigin();
  const normalizedPath = pathWithoutLocale === "/" ? "" : pathWithoutLocale;
  const languages: Record<string, string> = {};

  for (const code of LOCALE_CODES) {
    const rel = `/${code}${normalizedPath}`;
    languages[code] = origin ? `${origin}${rel}` : rel;
  }
  languages["x-default"] = origin ? `${origin}/en${normalizedPath}` : `/en${normalizedPath}`;

  const canonicalRel = `/${currentLocale}${normalizedPath}`;
  return {
    canonical: origin ? `${origin}${canonicalRel}` : canonicalRel,
    languages,
  };
}

export function buildPageMetadata({
  title,
  description,
  locale,
  pathWithoutLocale,
  ogImage,
}: {
  title: string;
  description: string;
  locale: LocaleCode;
  pathWithoutLocale: string;
  ogImage?: string;
}): Metadata {
  const alternates = buildLocaleAlternates(pathWithoutLocale, locale);
  const origin = getPublicOrigin();
  const imageUrl = ogImage ? (origin ? `${origin}${ogImage}` : ogImage) : undefined;

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "website",
      locale,
      siteName: "Functivo",
      title,
      description,
      url: alternates.canonical,
      images: imageUrl ? [{ url: imageUrl, width: 1200, height: 630, alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}
