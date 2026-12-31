import { type CalculatorDefinition, fmt, num } from "@/lib/calc-suites/types";
import { getExpansionPhase7Bundle } from "@/i18n/expansion/phase7";
import {
  calculateFileTransfer,
  formatDurationDHMS,
} from "@/lib/expansion/fileTransferMath";
import {
  calculatePrint3dCost,
} from "@/lib/expansion/print3dMath";
import type { FileSizeUnit, SizeBaseMode, SpeedUnit, TransferOperation } from "@/lib/expansion/fileTransferConfig";
import type { FilamentDiameterMm, FilamentMaterialId, SupportedCurrencyCode, WasteMode } from "@/lib/expansion/print3dConfig";

/**
 * Expansion Series Phase 7 (+2 net over N0 = 342 -> 344):
 * 1. file-download-upload-time-calculator (category: "tech", tags: ["trending"])
 *    Note: Distinct from existing `download-time` [scientific] and `download-time-bandwidth` [tech] (kept untouched).
 * 2. 3d-printing-filament-electricity-cost-calculator (category: "tech", tags: ["trending"])
 *    Note: Zero existing 3D printing collisions; generic electricity calculators left untouched.
 */
export const EXPANSION_PHASE7_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "file-download-upload-time-calculator",
    category: "tech",
    tags: ["trending"],
    featured: true,
    keywords: [
      "file download time calculator",
      "file upload time calculator",
      "transfer time mbps to mb/s",
      "si vs binary gib download",
      "internet speed file transfer",
      "required bandwidth calculator",
    ],
    name: "File Download & Upload Time Calculator",
    nameAr: "حاسبة وقت تحميل ورفع الملفات",
    description:
      "Estimate realistic download/upload times with SI vs binary units, efficiency overhead, latency, concurrent users, and reverse speed solver.",
    descriptionAr:
      "احسب وقت تحميل ورفع الملفات الواقعي مع وحدات SI/الثنائية، كفاءة الشبكة، زمن الاستجابة، المستخدمين المتزامنين، والسرعة المطلوبة.",
    formula: "time = (bytes × 8 × files) / (bps × efficiency / users) + files × latency",
    fields: [
      { key: "fileSizeValue", label: "File Size", labelAr: "حجم الملف", defaultValue: 4, min: 0.001, max: 1000000, step: "any" },
      {
        key: "fileSizeUnit",
        label: "Size Unit",
        labelAr: "وحدة الحجم",
        type: "select",
        defaultValue: "GB",
        options: [
          { value: "B", label: "B", labelAr: "B" },
          { value: "KB", label: "KB / KiB", labelAr: "KB / KiB" },
          { value: "MB", label: "MB / MiB", labelAr: "MB / MiB" },
          { value: "GB", label: "GB / GiB", labelAr: "GB / GiB" },
          { value: "TB", label: "TB / TiB", labelAr: "TB / TiB" },
        ],
      },
      {
        key: "baseMode",
        label: "Unit Base",
        labelAr: "نظام الوحدات",
        type: "select",
        defaultValue: "decimal",
        options: [
          { value: "decimal", label: "Decimal SI (1000)", labelAr: "عشري SI (1000)" },
          { value: "binary", label: "Binary IEC (1024)", labelAr: "ثنائي IEC (1024)" },
        ],
      },
      { key: "fileCount", label: "File Count", labelAr: "عدد الملفات", defaultValue: 1, min: 1, max: 100000 },
      {
        key: "operation",
        label: "Operation",
        labelAr: "العملية",
        type: "select",
        defaultValue: "download",
        options: [
          { value: "download", label: "Download", labelAr: "تحميل" },
          { value: "upload", label: "Upload", labelAr: "رفع" },
          { value: "both", label: "Both (DL + UL)", labelAr: "كلاهما" },
        ],
      },
      { key: "downloadSpeed", label: "Download Speed (Mbps)", labelAr: "سرعة التحميل (Mbps)", defaultValue: 100, min: 0.01, max: 1000000, step: "any" },
      { key: "uploadSpeed", label: "Upload Speed (Mbps)", labelAr: "سرعة الرفع (Mbps)", defaultValue: 20, min: 0.01, max: 1000000, step: "any" },
      { key: "efficiencyPct", label: "Efficiency (%)", labelAr: "الكفاءة (%)", defaultValue: 90, min: 50, max: 100 },
      { key: "perFileLatencySec", label: "Latency / File (s)", labelAr: "زمن استجابة لكل ملف (ث)", defaultValue: 0, min: 0, max: 600, step: "0.1" },
      { key: "concurrentUsers", label: "Concurrent Users", labelAr: "المستخدمون المتزامنون", defaultValue: 1, min: 1, max: 1000 },
    ],
    examples: [
      {
        slug: "4gb-movie-100mbps",
        title: "4 GB HD Movie on 100 Mbps (90% Efficiency)",
        titleAr: "فيلم 4 جيجابايت على 100 ميجابت (كفاءة 90%)",
        summary: "Shows realistic ~5m 56s vs theoretical 5m 20s.",
        summaryAr: "يوضح الوقت الواقعي ~5د 56ث مقابل النظري 5د 20ث.",
        inputs: { fileSizeValue: 4, fileSizeUnit: "GB", baseMode: "decimal", fileCount: 1, operation: "download", downloadSpeed: 100, uploadSpeed: 20, efficiencyPct: 90, perFileLatencySec: 0, concurrentUsers: 1 },
      },
      {
        slug: "80gb-game-500mbps",
        title: "80 GB Game on 500 Mbps Fiber (95% Efficiency)",
        titleAr: "لعبة 80 جيجابايت على 500 ميجابت (كفاءة 95%)",
        summary: "Compares high-speed wired fiber throughput in realistic conditions.",
        summaryAr: "يقارن سرعة الألياف السلكية في الظروف الواقعية.",
        inputs: { fileSizeValue: 80, fileSizeUnit: "GB", baseMode: "decimal", fileCount: 1, operation: "download", downloadSpeed: 500, uploadSpeed: 100, efficiencyPct: 95, perFileLatencySec: 0, concurrentUsers: 1 },
      },
    ],
    compute: (v, locale) => {
      const c = getExpansionPhase7Bundle(locale).fileTransfer;
      const unit: FileSizeUnit =
        v.fileSizeUnit === "B" || v.fileSizeUnit === "KB" || v.fileSizeUnit === "MB" || v.fileSizeUnit === "TB"
          ? v.fileSizeUnit
          : "GB";
      const baseMode: SizeBaseMode = v.baseMode === "binary" ? "binary" : "decimal";
      const op: TransferOperation =
        v.operation === "upload" || v.operation === "both" ? v.operation : "download";
      const res = calculateFileTransfer({
        fileSizeValue: Math.max(0.001, Math.min(1_000_000, num(v.fileSizeValue, 4))),
        fileSizeUnit: unit,
        baseMode,
        fileCount: Math.max(1, Math.min(100_000, num(v.fileCount, 1))),
        downloadSpeed: Math.max(0.01, Math.min(1_000_000, num(v.downloadSpeed, 100))),
        downloadUnit: "Mbps" as SpeedUnit,
        uploadSpeed: Math.max(0.01, Math.min(1_000_000, num(v.uploadSpeed, 20))),
        uploadUnit: "Mbps" as SpeedUnit,
        operation: op,
        efficiencyPct: Math.max(50, Math.min(100, num(v.efficiencyPct, 90))),
        perFileLatencySec: Math.max(0, Math.min(600, num(v.perFileLatencySec, 0))),
        concurrentUsers: Math.max(1, Math.min(1000, num(v.concurrentUsers, 1))),
        reverseModeEnabled: false,
        targetMinutes: 10,
      });

      const effMBps = op === "upload" ? res.effectiveUploadMBps : res.effectiveDownloadMBps;
      const effMbps = op === "upload" ? res.effectiveUploadMbps : res.effectiveDownloadMbps;

      return {
        metrics: [
          { label: c.outputs.realisticTime, value: formatDurationDHMS(res.totalTimeSec), highlight: true },
          { label: c.outputs.theoreticalTime, value: formatDurationDHMS(res.theoreticalTimeSec) },
          { label: c.outputs.overheadLost, value: formatDurationDHMS(res.overheadLostSec) },
          { label: c.outputs.effectiveThroughput, value: `${fmt(effMbps, locale, 1)} Mbps (${fmt(effMBps, locale, 2)} MB/s)` },
          { label: c.outputs.dataPerMinute, value: `${fmt(res.dataPerMinuteMB, locale, 1)} MB` },
          { label: c.outputs.totalData, value: `${fmt(res.totalDecimalGB, locale, 2)} GB` },
        ],
      };
    },
  },
  {
    slug: "3d-printing-filament-electricity-cost-calculator",
    category: "tech",
    tags: ["trending"],
    featured: true,
    keywords: [
      "3d printing cost calculator",
      "filament cost calculator",
      "3d printer electricity kwh",
      "pla petg print pricing",
      "3d print failure allowance",
      "fdm batch cost markup",
    ],
    name: "3D Printing Filament & Electricity Cost Calculator",
    nameAr: "حاسبة تكلفة خيوط وكهرباء الطباعة ثلاثية الأبعاد",
    description:
      "Calculate real 3D print costs including filament, waste, electricity kWh, depreciation, labor, failure rate, batch pricing, and profit.",
    descriptionAr:
      "احسب التكلفة الفعلية للطباعة ثلاثية الأبعاد شاملة الخيوط، الهدر، الكهرباء (kWh)، الإهلاك، العمل، نسبة الفشل، السعر والربح.",
    formula: "Total = base + labor + base × f/(1−f);  Price = Total × (1 + markup%)",
    fields: [
      { key: "modelGrams", label: "Model Weight (g)", labelAr: "وزن النموذج (غ)", defaultValue: 85, min: 0.1, max: 50000, step: "any" },
      { key: "wastePct", label: "Waste / Supports (%)", labelAr: "الهدر / الدعامات (%)", defaultValue: 0, min: 0, max: 500 },
      { key: "spoolPrice", label: "Spool Price ($)", labelAr: "سعر البكرة ($)", defaultValue: 22, min: 0, max: 100000, step: "any" },
      { key: "spoolGrams", label: "Spool Weight (g)", labelAr: "وزن البكرة (غ)", defaultValue: 1000, min: 50, max: 10000 },
      { key: "printHours", label: "Print Hours", labelAr: "ساعات الطباعة", defaultValue: 6, min: 0, max: 1000 },
      { key: "watts", label: "Avg. Power (W)", labelAr: "متوسط القدرة (واط)", defaultValue: 100, min: 1, max: 5000 },
      { key: "electricityPricePerKwh", label: "Electricity / kWh ($)", labelAr: "سعر الكهرباء / kWh ($)", defaultValue: 0.15, min: 0, max: 100, step: "any" },
      { key: "failureRatePct", label: "Failure Rate (%)", labelAr: "نسبة الفشل (%)", defaultValue: 5, min: 0, max: 95 },
      { key: "quantity", label: "Batch Quantity", labelAr: "كمية الدفعة", defaultValue: 1, min: 1, max: 10000 },
      { key: "markupPct", label: "Markup (%)", labelAr: "هامش الربح (%)", defaultValue: 50, min: 0, max: 1000 },
    ],
    examples: [
      {
        slug: "pla-85g-6h-100w",
        title: "PLA 85 g Model, 6 Hours at 100 W (5% Failure)",
        titleAr: "نموذج PLA وزن 85غ، 6 ساعات على 100 واط (5% فشل)",
        summary: "Shows filament ($1.87), electricity ($0.09), overhead, failure allowance, and price.",
        summaryAr: "يوضح تكلفة الخيط ($1.87)، الكهرباء ($0.09)، الفشل، والسعر المقترح.",
        inputs: { modelGrams: 85, wastePct: 0, spoolPrice: 22, spoolGrams: 1000, printHours: 6, watts: 100, electricityPricePerKwh: 0.15, failureRatePct: 5, quantity: 1, markupPct: 50 },
      },
      {
        slug: "petg-batch-10-parts",
        title: "PETG Batch of 10 Parts (200 g, 12 Hours)",
        titleAr: "دفعة PETG من 10 قطع (200غ، 12 ساعة)",
        summary: "Amortizes setup labor across a 10-part batch with 10% failure buffer.",
        summaryAr: "يوزع تكلفة العمل على دفعة من 10 قطع مع احتياطي فشل 10%.",
        inputs: { modelGrams: 200, wastePct: 10, spoolPrice: 24, spoolGrams: 1000, printHours: 12, watts: 120, electricityPricePerKwh: 0.15, failureRatePct: 10, quantity: 10, markupPct: 60 },
      },
    ],
    compute: (v, locale) => {
      const c = getExpansionPhase7Bundle(locale).print3d;
      const res = calculatePrint3dCost({
        currency: "USD" as SupportedCurrencyCode,
        material: "pla" as FilamentMaterialId,
        densityGcm3: 1.24,
        diameterMm: 1.75 as FilamentDiameterMm,
        modelGrams: Math.max(0.1, Math.min(50000, num(v.modelGrams, 85))),
        wasteMode: "percent" as WasteMode,
        wastePct: Math.max(0, Math.min(500, num(v.wastePct, 0))),
        wasteGrams: 0,
        spoolPrice: Math.max(0, Math.min(100000, num(v.spoolPrice, 22))),
        spoolGrams: Math.max(50, Math.min(10000, num(v.spoolGrams, 1000))),
        printHours: Math.max(0, Math.min(1000, num(v.printHours, 6))),
        printMinutes: 0,
        watts: Math.max(1, Math.min(5000, num(v.watts, 100))),
        electricityPricePerKwh: Math.max(0, Math.min(100, num(v.electricityPricePerKwh, 0.15))),
        printerPrice: 350,
        lifetimeHours: 3000,
        maintenancePerHour: 0.1,
        laborMinutes: 10,
        hourlyRate: 20,
        failureRatePct: Math.max(0, Math.min(95, num(v.failureRatePct, 5))),
        quantity: Math.max(1, Math.min(10000, num(v.quantity, 1))),
        markupPct: Math.max(0, Math.min(1000, num(v.markupPct, 50))),
      });

      const fmtUsd = (val: number) => `$${fmt(val, locale, 2)}`;
      return {
        metrics: [
          { label: c.outputs.totalBatchCost, value: fmtUsd(res.totalBatchCost), highlight: true },
          { label: c.outputs.costPerPart, value: fmtUsd(res.costPerPart) },
          { label: c.outputs.suggestedPrice, value: fmtUsd(res.suggestedPrice) },
          { label: c.outputs.filamentCost, value: fmtUsd(res.filamentCost) },
          { label: c.outputs.electricityCost, value: `${fmtUsd(res.electricityCost)} (${fmt(res.kwhUsed, locale, 2)} kWh)` },
          { label: c.outputs.failureAllowance, value: fmtUsd(res.failureAllowanceCost) },
        ],
      };
    },
  },
];
