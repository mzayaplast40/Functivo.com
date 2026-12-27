"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events";

const LazyGlobalCommandSearch = dynamic(
  () => import("@/components/GlobalCommandSearch").then((m) => m.GlobalCommandSearch),
  { ssr: false }
);

export function GlobalCommandSearchLoader() {
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (activated) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setActivated(true);
      }
    };
    const onOpenEvent = () => setActivated(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_GLOBAL_SEARCH_EVENT, onOpenEvent);
    };
  }, [activated]);

  if (!activated) return null;
  return <LazyGlobalCommandSearch initialOpen />;
}
