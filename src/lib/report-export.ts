import { FUNCTIVO_LOGO_PATH } from "@/components/FunctivoLogo";

export interface ReportExportPayload {
  slug: string;
  title: string;
  category: string;
  formula: string;
  url: string;
  dateLabel: string;
  dir: "ltr" | "rtl";
  headings: {
    inputs: string;
    results: string;
    formula: string;
    breakdown: string;
    table: string;
    generatedOn: string;
    moreRows: (shown: number, total: number) => string;
  };
  inputs: { label: string; value: string }[];
  metrics: { label: string; value: string }[];
  breakdown?: { label: string; value: number; color: string }[];
  schedule?: { headers: string[]; rows: string[][] };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${line} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateToWidth(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

/**
 * Generates a high-DPI PNG report styled with the Functivo logo and identity,
 * containing inputs, metrics, breakdown bar chart, and optional schedule table.
 */
export async function exportCalculatorReportPng(payload: ReportExportPayload): Promise<void> {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 960;
  const pad = 40;
  const innerW = width - pad * 2;
  const isRtl = payload.dir === "rtl";
  const scale = 2;

  const fontFamily = isRtl
    ? '"IBM Plex Sans Arabic", "Plus Jakarta Sans", system-ui, sans-serif'
    : '"Plus Jakarta Sans", system-ui, sans-serif';
  const monoFamily = '"JetBrains Mono", ui-monospace, monospace';

  // Compute dynamic height using a scratch canvas context
  const scratch = document.createElement("canvas").getContext("2d");
  if (!scratch) return;

  scratch.font = `700 28px ${fontFamily}`;
  const titleLines = wrapText(scratch, payload.title, innerW);

  const metricCols = Math.min(3, Math.max(1, payload.metrics.length));
  const metricRows = Math.ceil(payload.metrics.length / metricCols);
  const metricCardH = 82;
  const metricGap = 14;
  const metricsBlockH = metricRows * metricCardH + Math.max(0, metricRows - 1) * metricGap;

  const inputCols = 2;
  const inputRows = Math.ceil(payload.inputs.length / inputCols);
  const inputRowH = 34;
  const inputsBlockH = inputRows > 0 ? 34 + inputRows * inputRowH + 16 : 0;

  const breakdownTotal = payload.breakdown
    ? payload.breakdown.reduce((acc, s) => acc + Math.max(0, s.value), 0)
    : 0;
  const breakdownBlockH =
    payload.breakdown && payload.breakdown.length > 0 && breakdownTotal > 0
      ? 40 + 20 + 24 + Math.ceil(payload.breakdown.length / 2) * 26 + 16
      : 0;

  const maxScheduleRows = 12;
  const shownRows = payload.schedule ? payload.schedule.rows.slice(0, maxScheduleRows) : [];
  const hasMoreRows = payload.schedule ? payload.schedule.rows.length > maxScheduleRows : false;
  const tableBlockH =
    payload.schedule && shownRows.length > 0
      ? 36 + 34 + shownRows.length * 30 + (hasMoreRows ? 26 : 0) + 18
      : 0;

  const headerH = 98;
  const titleBlockH = 32 + titleLines.length * 36 + 16;
  const formulaBlockH = 62;
  const footerH = 62;

  const totalH =
    headerH +
    28 +
    titleBlockH +
    12 +
    formulaBlockH +
    24 +
    28 +
    metricsBlockH +
    (breakdownBlockH ? 24 + breakdownBlockH : 0) +
    (inputsBlockH ? 24 + inputsBlockH : 0) +
    (tableBlockH ? 24 + tableBlockH : 0) +
    32 +
    footerH;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = totalH * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Clean crisp white background
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, width, totalH);

  // Branded top header bar
  ctx.fillStyle = "#08111a";
  ctx.fillRect(0, 0, width, headerH);
  // Subtle amber accent rule
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, headerH - 4, width, 4);

  // Render Functivo SVG vector emblem via Path2D
  ctx.save();
  const logoScale = 0.44;
  ctx.translate(pad, 22);
  ctx.scale(logoScale, logoScale);
  ctx.fillStyle = "#ffffff";
  try {
    const logoPath = new Path2D(FUNCTIVO_LOGO_PATH);
    ctx.fill(logoPath);
  } catch {
    // Path2D fallback if unsupported
  }
  ctx.restore();

  // Brand wordmark
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 24px ${fontFamily}`;
  ctx.fillText("Functivo", pad + 58, 39);
  ctx.fillStyle = "#fbbf24";
  ctx.font = `500 12px ${monoFamily}`;
  ctx.fillText(payload.category, pad + 58, 63);

  // Report date top-right
  ctx.textAlign = "right";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `500 12px ${fontFamily}`;
  ctx.fillText(`${payload.headings.generatedOn}: ${payload.dateLabel}`, width - pad, 41);
  ctx.fillStyle = "#94a3b8";
  ctx.font = `400 11px ${monoFamily}`;
  ctx.fillText(payload.slug, width - pad, 62);

  let y = headerH + 28;

  // Title
  ctx.textBaseline = "top";
  ctx.textAlign = isRtl ? "right" : "left";
  const anchorX = isRtl ? width - pad : pad;

  ctx.fillStyle = "#d97706";
  ctx.font = `600 12px ${fontFamily}`;
  ctx.fillText(payload.category, anchorX, y);
  y += 24;

  ctx.fillStyle = "#0f172a";
  ctx.font = `700 28px ${fontFamily}`;
  for (const line of titleLines) {
    ctx.fillText(line, anchorX, y);
    y += 36;
  }
  y += 16;

  // Formula bar
  drawRoundedRect(ctx, pad, y, innerW, formulaBlockH, 10);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.font = `600 11px ${fontFamily}`;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillText(payload.headings.formula.toUpperCase(), isRtl ? width - pad - 16 : pad + 16, y + 12);

  ctx.fillStyle = "#0f172a";
  ctx.font = `500 13px ${monoFamily}`;
  ctx.textAlign = "left";
  ctx.fillText(truncateToWidth(ctx, payload.formula, innerW - 32), pad + 16, y + 32);
  y += formulaBlockH + 24;

  // Results section
  ctx.fillStyle = "#475569";
  ctx.font = `700 12px ${fontFamily}`;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillText(payload.headings.results.toUpperCase(), anchorX, y);
  y += 28;

  const cardW = (innerW - metricGap * (metricCols - 1)) / metricCols;
  payload.metrics.forEach((m, idx) => {
    const col = idx % metricCols;
    const row = Math.floor(idx / metricCols);
    const drawCol = isRtl ? metricCols - 1 - col : col;
    const cx = pad + drawCol * (cardW + metricGap);
    const cy = y + row * (metricCardH + metricGap);

    drawRoundedRect(ctx, cx, cy, cardW, metricCardH, 12);
    ctx.fillStyle = idx === 0 ? "#0d1924" : "#ffffff";
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? "#f59e0b" : "#e2e8f0";
    ctx.lineWidth = idx === 0 ? 1.5 : 1;
    ctx.stroke();

    ctx.textAlign = isRtl ? "right" : "left";
    const textX = isRtl ? cx + cardW - 16 : cx + 16;
    ctx.fillStyle = idx === 0 ? "#cbd5e1" : "#64748b";
    ctx.font = `500 12px ${fontFamily}`;
    ctx.fillText(truncateToWidth(ctx, m.label, cardW - 32), textX, cy + 18);

    ctx.fillStyle = idx === 0 ? "#fbbf24" : "#0f172a";
    ctx.font = `700 22px ${monoFamily}`;
    ctx.fillText(truncateToWidth(ctx, m.value, cardW - 32), textX, cy + 44);
  });
  y += metricsBlockH;

  // Breakdown bar chart
  if (breakdownBlockH > 0 && payload.breakdown) {
    y += 24;
    drawRoundedRect(ctx, pad, y, innerW, breakdownBlockH, 12);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = isRtl ? "right" : "left";
    ctx.fillStyle = "#475569";
    ctx.font = `700 12px ${fontFamily}`;
    ctx.fillText(payload.headings.breakdown.toUpperCase(), isRtl ? width - pad - 18 : pad + 18, y + 16);

    const barX = pad + 18;
    const barY = y + 44;
    const barW = innerW - 36;
    const barH = 18;

    ctx.save();
    drawRoundedRect(ctx, barX, barY, barW, barH, 9);
    ctx.clip();
    let segX = barX;
    for (const s of payload.breakdown) {
      const pct = Math.max(0, s.value) / breakdownTotal;
      const segW = pct * barW;
      ctx.fillStyle = s.color;
      ctx.fillRect(segX, barY, segW + 0.5, barH);
      segX += segW;
    }
    ctx.restore();

    let ly = barY + 34;
    const legColW = barW / 2;
    payload.breakdown.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * legColW;
      const rY = ly + row * 26;
      const pct = ((Math.max(0, s.value) / breakdownTotal) * 100).toFixed(1);

      ctx.fillStyle = s.color;
      drawRoundedRect(ctx, lx, rY + 3, 10, 10, 3);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = "#334155";
      ctx.font = `500 12px ${fontFamily}`;
      ctx.fillText(truncateToWidth(ctx, `${s.label}`, legColW - 90), lx + 18, rY + 1);

      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = `600 12px ${monoFamily}`;
      ctx.fillText(`${pct}%`, lx + legColW - 18, rY + 1);
    });

    y += breakdownBlockH;
  }

  // Inputs summary
  if (inputsBlockH > 0) {
    y += 24;
    drawRoundedRect(ctx, pad, y, innerW, inputsBlockH, 12);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = isRtl ? "right" : "left";
    ctx.fillStyle = "#475569";
    ctx.font = `700 12px ${fontFamily}`;
    ctx.fillText(payload.headings.inputs.toUpperCase(), isRtl ? width - pad - 18 : pad + 18, y + 14);

    const colW = (innerW - 54) / 2;
    payload.inputs.forEach((inp, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = pad + 18 + col * (colW + 18);
      const iy = y + 40 + row * inputRowH;

      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = `500 12px ${fontFamily}`;
      ctx.fillText(truncateToWidth(ctx, inp.label, colW - 120), ix, iy);

      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = `600 12px ${monoFamily}`;
      ctx.fillText(truncateToWidth(ctx, inp.value, 115), ix + colW, iy);

      if (row < inputRows - 1) {
        ctx.strokeStyle = "#f1f5f9";
        ctx.beginPath();
        ctx.moveTo(ix, iy + 22);
        ctx.lineTo(ix + colW, iy + 22);
        ctx.stroke();
      }
    });

    y += inputsBlockH;
  }

  // Schedule / summary table
  if (tableBlockH > 0 && payload.schedule) {
    y += 24;
    drawRoundedRect(ctx, pad, y, innerW, tableBlockH, 12);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = isRtl ? "right" : "left";
    ctx.fillStyle = "#475569";
    ctx.font = `700 12px ${fontFamily}`;
    ctx.fillText(payload.headings.table.toUpperCase(), isRtl ? width - pad - 18 : pad + 18, y + 14);

    const headers = payload.schedule.headers;
    const tX = pad + 14;
    const tW = innerW - 28;
    const colCount = Math.max(1, headers.length);
    const colW = tW / colCount;

    let ty = y + 38;
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(tX, ty, tW, 30);

    ctx.fillStyle = "#334155";
    ctx.font = `700 11px ${fontFamily}`;
    ctx.textAlign = "left";
    headers.forEach((h, cIdx) => {
      ctx.fillText(truncateToWidth(ctx, h, colW - 14), tX + cIdx * colW + 8, ty + 9);
    });
    ty += 30;

    shownRows.forEach((row, rIdx) => {
      if (rIdx % 2 === 1) {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(tX, ty, tW, 30);
      }
      ctx.fillStyle = "#0f172a";
      ctx.font = `500 11px ${monoFamily}`;
      row.forEach((cell, cIdx) => {
        ctx.fillText(truncateToWidth(ctx, cell, colW - 14), tX + cIdx * colW + 8, ty + 9);
      });
      ty += 30;
    });

    if (hasMoreRows) {
      ctx.fillStyle = "#64748b";
      ctx.font = `400 11px ${fontFamily}`;
      ctx.textAlign = isRtl ? "right" : "left";
      ctx.fillText(
        payload.headings.moreRows(shownRows.length, payload.schedule.rows.length),
        isRtl ? width - pad - 18 : pad + 18,
        ty + 6
      );
    }
  }

  // Footer
  const fy = totalH - footerH;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, fy, width, footerH);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#fbbf24";
  ctx.font = `700 13px ${fontFamily}`;
  ctx.fillText("Functivo", pad, fy + footerH / 2);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `400 11px ${monoFamily}`;
  ctx.textAlign = "right";
  ctx.fillText(truncateToWidth(ctx, payload.url, innerW - 130), width - pad, fy + footerH / 2);

  // Download PNG
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas blob failed"));
        return;
      }
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `${payload.slug}-functivo-report.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
      resolve();
    }, "image/png");
  });
}
