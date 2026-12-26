import type { MetadataRoute } from "next";
import { getPublicOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const origin = getPublicOrigin() || "https://functivo.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
