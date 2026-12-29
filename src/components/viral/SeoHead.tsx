import React from "react";
import { safeJsonLd } from "@/lib/seo";

interface SeoHeadProps {
  jsonLd: Record<string, unknown>;
}

/** Emits safely escaped structured data JSON-LD for App Router pages. */
export function SeoHead({ jsonLd }: SeoHeadProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
    />
  );
}
