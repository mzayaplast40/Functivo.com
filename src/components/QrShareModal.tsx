"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrShareModalProps {
  url: string;
  title: string;
  onClose: () => void;
}

export function QrShareModal({ url, title, onClose }: QrShareModalProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toString(url, {
      type: "svg",
      width: 220,
      margin: 2,
      color: {
        dark: "#08111a",
        light: "#ffffff",
      },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup("");
      });
    return () => {
      active = false;
    };
  }, [url]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-[#0d1924]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Scan with your mobile camera to open this exact tool and inputs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        <div className="my-5 flex justify-center">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
            {svgMarkup ? (
              <div
                aria-label="QR Code"
                className="h-[220px] w-[220px]"
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            ) : (
              <div className="flex h-[220px] w-[220px] items-center justify-center text-xs text-slate-500">
                Generating QR...
              </div>
            )}
          </div>
        </div>

        <div className="truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300" dir="ltr">
          {url}
        </div>
      </div>
    </div>
  );
}
