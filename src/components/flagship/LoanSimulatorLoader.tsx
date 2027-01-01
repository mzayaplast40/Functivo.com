"use client";

import dynamic from "next/dynamic";

export const LoanSimulatorLoader = dynamic(
  () => import("@/loan/ui/LoanSimulator").then((m) => m.LoanSimulator),
  { ssr: false }
);
