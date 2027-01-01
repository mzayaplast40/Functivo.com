"use client";

import dynamic from "next/dynamic";

export const TdeeSimulatorLoader = dynamic(
  () => import("@/tdee/ui/TdeeSimulatorPage").then((m) => m.TdeeSimulatorPage),
  { ssr: false }
);
