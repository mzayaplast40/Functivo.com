"use client";

import React from "react";
import { hasRtlCharacters, renderRtlBidi } from "@/lib/bidi";

export function ChartDataTable({
  headers,
  rows,
  caption,
}: {
  headers: string[];
  rows: Array<Array<string | number>>;
  caption: string;
}) {
  return (
    <div className="max-h-72 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
      <table className="w-full border-collapse text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-[#08111a] dark:text-slate-200">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="border-b border-slate-200 px-3 py-2 text-start font-semibold dark:border-slate-700"
              >
                {renderRtlBidi(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((r, rIdx) => (
            <tr
              key={rIdx}
              className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              {r.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="whitespace-nowrap px-3 py-1.5 text-slate-700 dark:text-slate-300"
                >
                  {typeof cell === "string" && hasRtlCharacters(cell) ? (
                    renderRtlBidi(cell)
                  ) : (
                    <bdi dir="ltr" className="tabular-nums">
                      {cell}
                    </bdi>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
