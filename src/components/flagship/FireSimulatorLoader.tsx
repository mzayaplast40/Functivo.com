"use client";

import dynamic from "next/dynamic";

export const FireSimulatorLoader = dynamic(
  () => import("@/fire/ui/FireSimulator").then((m) => m.FireSimulator),
  { ssr: false }
);
