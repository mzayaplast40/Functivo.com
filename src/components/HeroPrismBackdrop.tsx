"use client";

import React, { useEffect, useRef } from "react";

/**
 * Lightweight, GPU-accelerated interactive prism centerpiece with smooth
 * mouse-tracking backlight glow for the Functivo homepage hero section.
 * Zero React re-renders per pointer frame; stops rAF loop once settled.
 */
export function HeroPrismBackdrop() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;
    if (!layer || !host) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Normalized pointer state (-1..1 around center) and angle (deg)
    let targetX = 0;
    let targetY = -0.15;
    let currentX = 0;
    let currentY = -0.15;

    let targetAngle = 215;
    let currentAngle = 215;
    let targetGlowOpacity = 0.78;
    let currentGlowOpacity = 0.78;

    let rafId: number | null = null;

    const applyVars = () => {
      const gx = 50 + currentX * 26;
      const gy = 50 + currentY * 22;
      const tx = currentX * 14;
      const ty = currentY * 10;
      const rx = -currentY * 4.5;
      const ry = currentX * 5.5;

      layer.style.setProperty("--fx-glow-x", `${gx.toFixed(2)}%`);
      layer.style.setProperty("--fx-glow-y", `${gy.toFixed(2)}%`);
      layer.style.setProperty("--fx-prism-angle", `${currentAngle.toFixed(2)}deg`);
      layer.style.setProperty("--fx-prism-tx", `${tx.toFixed(2)}px`);
      layer.style.setProperty("--fx-prism-ty", `${ty.toFixed(2)}px`);
      layer.style.setProperty("--fx-prism-rx", `${rx.toFixed(2)}deg`);
      layer.style.setProperty("--fx-prism-ry", `${ry.toFixed(2)}deg`);
      layer.style.setProperty("--fx-glow-opacity", currentGlowOpacity.toFixed(3));
    };

    applyVars();
    if (prefersReduced) return;

    const tick = () => {
      const lerp = 0.085;
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;
      currentGlowOpacity += (targetGlowOpacity - currentGlowOpacity) * lerp;

      // Shortest-arc angular interpolation prevents jumps across 360 -> 0 deg
      const angleDelta = ((targetAngle - currentAngle + 540) % 360) - 180;
      currentAngle += angleDelta * 0.095;

      applyVars();

      const settled =
        Math.abs(targetX - currentX) < 0.002 &&
        Math.abs(targetY - currentY) < 0.002 &&
        Math.abs(angleDelta) < 0.08 &&
        Math.abs(targetGlowOpacity - currentGlowOpacity) < 0.005;

      if (settled) {
        rafId = null;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      targetX = nx;
      targetY = ny;
      targetAngle = (Math.atan2(ny, nx) * 180) / Math.PI + 90;
      targetGlowOpacity = 1;
      ensureLoop();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = -0.15;
      targetAngle = 215;
      targetGlowOpacity = 0.78;
      ensureLoop();
    };

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="fx-hero-prism-stage fx-no-print pointer-events-none select-none"
    >
      {/* Atmospheric mouse-tracking backlight field */}
      <div className="fx-hero-backlight" />

      {/* Centered 3D-tilting faceted geometric prism */}
      <div className="fx-hero-prism-anchor">
        <div className="fx-hero-prism-halo" />
        <div className="fx-hero-prism-rim">
          <div className="fx-hero-prism-core">
            <svg
              viewBox="0 0 360 320"
              className="h-full w-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="fxPrismTopDark" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="fxPrismLeftFacet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="fxPrismRightFacet" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.13" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="fxPrismBaseFacet" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" stopOpacity="0.02" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {/* Facet planes meeting at central centroid vertex (180, 198) */}
              <polygon points="180,18 22,294 180,198" fill="url(#fxPrismLeftFacet)" />
              <polygon points="180,18 338,294 180,198" fill="url(#fxPrismRightFacet)" />
              <polygon points="22,294 338,294 180,198" fill="url(#fxPrismBaseFacet)" />

              {/* Subtle inner inverted triangle frame */}
              <polygon
                points="180,104 100,248 260,248"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />

              {/* Architectural edge ridges */}
              <line x1="180" y1="18" x2="180" y2="198" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
              <line x1="22" y1="294" x2="180" y2="198" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
              <line x1="338" y1="294" x2="180" y2="198" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />

              {/* Crisp center vertex glint */}
              <circle cx="180" cy="198" r="2.2" fill="#f59e0b" fillOpacity="0.6" />
              <circle cx="180" cy="198" r="6" fill="url(#fxPrismTopDark)" />
            </svg>
          </div>
        </div>
      </div>

      {/* Subtle legibility veil behind text (prevents glow or dark edges from reducing contrast) */}
      <div className="fx-hero-legibility-veil" />
    </div>
  );
}
