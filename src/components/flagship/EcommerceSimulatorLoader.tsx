"use client";

import dynamic from "next/dynamic";

export const EcommerceSimulatorLoader = dynamic(
  () =>
    import("@/ecommerce/ui/EcommerceSimulatorPage").then(
      (m) => m.EcommerceSimulatorPage
    ),
  { ssr: false }
);
