import { FUNCTIVO_LOGO_PATH } from "@/components/FunctivoLogo";

export interface ComparisonRowItem {
  label: string;
  valA: string;
  valB: string;
  diffFormatted: string;
  diff: number;
  pct: number | null;
  highlight?: boolean;
}

export interface ComparisonCardPayload {
  slug: string;
  title: string;
  category: string;
  url: string;
  dateLabel: string;
  dir: "ltr" | "rtl";
  theme: "dark" | "light";
  labels: {
    scenarioA: string;
    scenarioB: string;
    difference: string;
    metricCol: string;
    tagline: string;
  };
  rows: ComparisonRowItem[];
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

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

/**
 * Generates a high-resolution, social-ready PNG comparison card (Scenario A vs B)
 * styled with the Functivo logo and respecting dark/light mode and RTL/LTR direction.
 */
export async function exportComparisonCardPng(payload: ComparisonCardPayload): Promise<void> {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const isDark = payload.theme === "dark";
  const isRtl = payload.dir === "rtl";
  const scale = 2;
  const width = 960;
  const pad = 44;
  const innerW = width - pad * 2;

  const fontFamily = isRtl
    ? '"IBM Plex Sans Arabic", "Plus Jakarta Sans", system-ui, sans-serif'
    : '"Plus Jakarta Sans", system-ui, sans-serif';
  const monoFamily = '"JetBrains Mono", ui-monospace, monospace';

  const palette = isDark
    ? {
        bg: "#071019",
        headerBg: "#0d1924",
        cardBg: "#0e1d2b",
        cardBorder: "#1f3448",
        cardBBg: "#1a170c",
        cardBBorder: "rgba(245,158,11,0.55)",
        diffBg: "#0b1723",
        diffBorder: "rgba(251,191,36,0.45)",
        textMain: "#f8fafc",
        textMuted: "#94a3b8",
        accent: "#fbbf24",
        accentStrong: "#f59e0b",
        rowAlt: "rgba(255,255,255,0.03)",
        tableBorder: "#1d3042",
        footerBg: "#050b12",
        positive: "#34d399",
        negative: "#fb7185",
      }
    : {
        bg: "#f8fafc",
        headerBg: "#08111a",
        cardBg: "#ffffff",
        cardBorder: "#cbd5e1",
        cardBBg: "#fffbeb",
        cardBBorder: "#f59e0b",
        diffBg: "#0f172a",
        diffBorder: "#f59e0b",
        textMain: "#0f172a",
        textMuted: "#475569",
        accent: "#d97706",
        accentStrong: "#f59e0b",
        rowAlt: "#f1f5f9",
        tableBorder: "#e2e8f0",
        footerBg: "#08111a",
        positive: "#34d399",
        negative: "#fb7185",
      };

  const scratch = document.createElement("canvas").getContext("2d");
  if (!scratch) return;

  scratch.font = `700 28px ${fontFamily}`;
  const titleLines = wrapLines(scratch, payload.title, innerW).slice(0, 2);

  const primary = payload.rows.find((r) => r.highlight) || payload.rows[0];
  const tableRows = payload.rows.slice(0, 5);

  const headerH = 92;
  const titleH = 26 + titleLines.length * 36 + 18;
  const vsCardsH = 128;
  const diffBannerH = 94;
  const tableH = tableRows.length > 1 ? 40 + tableRows.length * 38 + 20 : 0;
  const footerH = 66;

  const totalH =
    headerH +
    28 +
    titleH +
    20 +
    vsCardsH +
    18 +
    diffBannerH +
    (tableH ? 24 + tableH : 0) +
    36 +
    footerH;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = totalH * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Canvas Background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, totalH);

  // Branded header
  ctx.fillStyle = palette.headerBg;
  ctx.fillRect(0, 0, width, headerH);
  ctx.fillStyle = palette.accentStrong;
  ctx.fillRect(0, headerH - 4, width, 4);

  // Draw Functivo logo badge
  ctx.save();
  const logoX = isRtl ? width - pad - 44 : pad;
  const logoY = 24;
  ctx.fillStyle = "#f59e0b";
  drawRoundedRect(ctx, logoX, logoY, 44, 44, 10);
  ctx.fill();
  ctx.translate(logoX + 6, logoY + 6);
  ctx.scale(32 / 100, 32 / 100);
  ctx.fillStyle = "#08111a";
  ctx.fill(new Path2D(FUNCTIVO_LOGO_PATH));
  ctx.restore();

  ctx.textBaseline = "middle";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 22px ${fontFamily}`;
  ctx.fillText("Functivo", isRtl ? width - pad - 58 : pad + 58, 38);

  ctx.fillStyle = "#fbbf24";
  ctx.font = `600 12px ${fontFamily}`;
  ctx.fillText(payload.category, isRtl ? width - pad - 58 : pad + 58, 59);

  // Date & badge on opposite side
  ctx.textAlign = isRtl ? "left" : "right";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `500 12px ${monoFamily}`;
  ctx.fillText(payload.dateLabel, isRtl ? pad : width - pad, 46);

  // Title section
  let y = headerH + 28;
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = palette.accent;
  ctx.font = `700 12px ${fontFamily}`;
  ctx.fillText(
    `${payload.labels.scenarioA}  VS  ${payload.labels.scenarioB}`,
    isRtl ? width - pad : pad,
    y
  );
  y += 24;

  ctx.fillStyle = palette.textMain;
  ctx.font = `700 28px ${fontFamily}`;
  for (const line of titleLines) {
    ctx.fillText(line, isRtl ? width - pad : pad, y);
    y += 36;
  }
  y += 18;

  // Scenario A & Scenario B Cards
  const gap = 20;
  const colW = (innerW - gap) / 2;
  const leftX = pad;
  const rightX = pad + colW + gap;
  const cardAX = isRtl ? rightX : leftX;
  const cardBX = isRtl ? leftX : rightX;

  // Card A
  drawRoundedRect(ctx, cardAX, y, colW, vsCardsH, 16);
  ctx.fillStyle = palette.cardBg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = palette.cardBorder;
  ctx.stroke();

  // Badge A
  const badgeAX = isRtl ? cardAX + colW - 22 - 28 : cardAX + 22;
  drawRoundedRect(ctx, badgeAX, y + 20, 28, 28, 7);
  ctx.fillStyle = isDark ? "#e2e8f0" : "#0f172a";
  ctx.fill();
  ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
  ctx.font = `700 14px ${monoFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A", badgeAX + 14, y + 34);

  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillStyle = palette.textMuted;
  ctx.font = `700 14px ${fontFamily}`;
  ctx.fillText(
    payload.labels.scenarioA,
    isRtl ? badgeAX - 10 : badgeAX + 38,
    y + 34
  );

  if (primary) {
    ctx.fillStyle = palette.textMuted;
    ctx.font = `500 12px ${fontFamily}`;
    ctx.textBaseline = "top";
    ctx.fillText(
      truncateText(ctx, primary.label, colW - 44),
      isRtl ? cardAX + colW - 22 : cardAX + 22,
      y + 58
    );

    ctx.fillStyle = palette.textMain;
    ctx.font = `700 28px ${monoFamily}`;
    ctx.fillText(
      truncateText(ctx, primary.valA, colW - 44),
      isRtl ? cardAX + colW - 22 : cardAX + 22,
      y + 82
    );
  }

  // Card B (amber accented)
  drawRoundedRect(ctx, cardBX, y, colW, vsCardsH, 16);
  ctx.fillStyle = palette.cardBBg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = palette.cardBBorder;
  ctx.stroke();

  const badgeBX = isRtl ? cardBX + colW - 22 - 28 : cardBX + 22;
  drawRoundedRect(ctx, badgeBX, y + 20, 28, 28, 7);
  ctx.fillStyle = palette.accentStrong;
  ctx.fill();
  ctx.fillStyle = "#08111a";
  ctx.font = `700 14px ${monoFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("B", badgeBX + 14, y + 34);

  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillStyle = isDark ? "#fbbf24" : "#b45309";
  ctx.font = `700 14px ${fontFamily}`;
  ctx.fillText(
    payload.labels.scenarioB,
    isRtl ? badgeBX - 10 : badgeBX + 38,
    y + 34
  );

  if (primary) {
    ctx.fillStyle = isDark ? "#fcd34d" : "#92400e";
    ctx.font = `500 12px ${fontFamily}`;
    ctx.textBaseline = "top";
    ctx.fillText(
      truncateText(ctx, primary.label, colW - 44),
      isRtl ? cardBX + colW - 22 : cardBX + 22,
      y + 58
    );

    ctx.fillStyle = isDark ? "#fbbf24" : "#b45309";
    ctx.font = `700 28px ${monoFamily}`;
    ctx.fillText(
      truncateText(ctx, primary.valB, colW - 44),
      isRtl ? cardBX + colW - 22 : cardBX + 22,
      y + 82
    );
  }

  y += vsCardsH + 18;

  // Difference Highlight Banner (always crisp high-contrast dark slate)
  drawRoundedRect(ctx, pad, y, innerW, diffBannerH, 16);
  ctx.fillStyle = palette.diffBg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = palette.diffBorder;
  ctx.stroke();

  if (primary) {
    ctx.textBaseline = "middle";
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.fillStyle = "#fbbf24";
    ctx.font = `700 13px ${fontFamily}`;
    ctx.fillText(`${payload.labels.difference} (B − A)`, isRtl ? width - pad - 26 : pad + 26, y + 32);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = `500 13px ${fontFamily}`;
    ctx.fillText(
      truncateText(ctx, primary.label, innerW * 0.48),
      isRtl ? width - pad - 26 : pad + 26,
      y + 60
    );

    const deltaColor =
      primary.diff > 0 ? palette.positive : primary.diff < 0 ? palette.negative : "#e2e8f0";
    const pctStr =
      primary.pct !== null
        ? `${primary.pct > 0 ? "+" : primary.pct < 0 ? "−" : ""}${Math.abs(primary.pct).toFixed(2)}%`
        : "";

    ctx.textAlign = isRtl ? "left" : "right";
    ctx.fillStyle = deltaColor;
    ctx.font = `800 30px ${monoFamily}`;
    const valueX = isRtl ? pad + 26 : width - pad - 26;
    ctx.fillText(primary.diffFormatted, valueX, y + (pctStr ? 36 : 47));

    if (pctStr) {
      ctx.font = `700 14px ${monoFamily}`;
      const pillW = Math.max(76, ctx.measureText(pctStr).width + 22);
      const pillX = isRtl ? pad + 26 : width - pad - 26 - pillW;
      drawRoundedRect(ctx, pillX, y + 54, pillW, 26, 7);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = deltaColor;
      ctx.fillText(pctStr, pillX + pillW / 2, y + 67);
    }
  }

  y += diffBannerH;

  // Compact multi-metric comparison table
  if (tableRows.length > 1) {
    y += 24;
    drawRoundedRect(ctx, pad, y, innerW, tableH, 14);
    ctx.fillStyle = palette.cardBg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.tableBorder;
    ctx.stroke();

    const cMetricW = innerW * 0.37;
    const cValW = innerW * 0.21;

    ctx.textBaseline = "middle";
    ctx.fillStyle = isDark ? "#132638" : "#0f172a";
    drawRoundedRect(ctx, pad + 1, y + 1, innerW - 2, 38, 12);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = `700 12px ${fontFamily}`;

    const drawCell = (text: string, colIdx: number, align: CanvasTextAlign, rowY: number, isHeader = false) => {
      let cellLeft = pad;
      let cellW = cMetricW;
      if (isRtl) {
        if (colIdx === 0) {
          cellLeft = pad + innerW - cMetricW;
          cellW = cMetricW;
        } else if (colIdx === 1) {
          cellLeft = pad + cValW * 2;
          cellW = cValW;
        } else if (colIdx === 2) {
          cellLeft = pad + cValW;
          cellW = cValW;
        } else {
          cellLeft = pad;
          cellW = cValW;
        }
      } else {
        if (colIdx === 0) {
          cellLeft = pad;
          cellW = cMetricW;
        } else if (colIdx === 1) {
          cellLeft = pad + cMetricW;
          cellW = cValW;
        } else if (colIdx === 2) {
          cellLeft = pad + cMetricW + cValW;
          cellW = cValW;
        } else {
          cellLeft = pad + cMetricW + cValW * 2;
          cellW = cValW;
        }
      }

      const xPos = align === "right" ? cellLeft + cellW - 14 : align === "left" ? cellLeft + 14 : cellLeft + cellW / 2;
      ctx.textAlign = align;
      ctx.fillText(truncateText(ctx, text, cellW - 24), xPos, rowY);
      if (isHeader) return;
    };

    drawCell(payload.labels.metricCol, 0, isRtl ? "right" : "left", y + 20, true);
    drawCell(payload.labels.scenarioA, 1, "center", y + 20, true);
    drawCell(payload.labels.scenarioB, 2, "center", y + 20, true);
    drawCell("B − A", 3, isRtl ? "left" : "right", y + 20, true);

    let ry = y + 40;
    tableRows.forEach((row, idx) => {
      if (idx % 2 === 1) {
        ctx.fillStyle = palette.rowAlt;
        ctx.fillRect(pad + 1, ry, innerW - 2, 38);
      }
      ctx.fillStyle = palette.textMain;
      ctx.font = `600 12px ${fontFamily}`;
      drawCell(row.label, 0, isRtl ? "right" : "left", ry + 19);

      ctx.fillStyle = palette.textMuted;
      ctx.font = `500 12px ${monoFamily}`;
      drawCell(row.valA, 1, "center", ry + 19);

      ctx.fillStyle = isDark ? "#fbbf24" : "#b45309";
      ctx.font = `600 12px ${monoFamily}`;
      drawCell(row.valB, 2, "center", ry + 19);

      const dColor =
        row.diff > 0
          ? isDark
            ? "#34d399"
            : "#059669"
          : row.diff < 0
            ? isDark
              ? "#fb7185"
              : "#e11d48"
            : palette.textMuted;
      ctx.fillStyle = dColor;
      ctx.font = `700 12px ${monoFamily}`;
      drawCell(row.diffFormatted, 3, isRtl ? "left" : "right", ry + 19);
      ry += 38;
    });
  }

  // Branded footer
  const fy = totalH - footerH;
  ctx.fillStyle = palette.footerBg;
  ctx.fillRect(0, fy, width, footerH);

  ctx.textBaseline = "middle";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.fillStyle = "#fbbf24";
  ctx.font = `700 13px ${fontFamily}`;
  ctx.fillText(payload.labels.tagline, isRtl ? width - pad : pad, fy + footerH / 2);

  ctx.textAlign = isRtl ? "left" : "right";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `400 11px ${monoFamily}`;
  ctx.fillText(
    truncateText(ctx, payload.url, innerW * 0.55),
    isRtl ? pad : width - pad,
    fy + footerH / 2
  );

  // Trigger PNG download
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas blob failed"));
        return;
      }
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `${payload.slug}-comparison-functivo.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
      resolve();
    }, "image/png");
  });
}
