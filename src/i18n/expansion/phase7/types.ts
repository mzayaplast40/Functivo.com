import type { ExpansionFaqItem } from "@/i18n/expansion/phase1/types";
import type { ScenarioSharedCopy } from "@/i18n/expansion/phase6/types";
import type {
  EfficiencyPresetId,
  FilePresetId,
  TransferOperation,
} from "@/lib/expansion/fileTransferConfig";
import type {
  FilamentMaterialId,
  PrinterPowerPresetId,
} from "@/lib/expansion/print3dConfig";

export interface FileTransferCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  keywords: [string, string, string, string];
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  estimateNote: string;
  bitsVsBytesNote: string;
  presets: Record<Exclude<FilePresetId, "custom">, string>;
  efficiencyPresets: Record<EfficiencyPresetId, string>;
  operations: Record<TransferOperation, string>;
  labels: {
    fileSize: string;
    sizeBaseDecimal: string;
    sizeBaseBinary: string;
    fileCount: string;
    operation: string;
    downloadSpeed: string;
    uploadSpeed: string;
    efficiency: string;
    perFileLatency: string;
    concurrentUsers: string;
    reverseMode: string;
    targetMinutes: string;
    singleMode: string;
    compareMode: string;
    presetsHeading: string;
    secUnit: string;
    minUnit: string;
  };
  outputs: {
    realisticTime: string;
    theoreticalTime: string;
    overheadLost: string;
    totalSeconds: string;
    effectiveThroughput: string;
    downloadTime: string;
    uploadTime: string;
    dataPerMinute: string;
    dataPerHour: string;
    requiredSpeed: string;
    totalData: string;
  };
  charts: {
    progressTitle: string;
    progressAria: string;
    progressX: string;
    progressY: string;
    speedTitle: string;
    speedAria: string;
    yourSpeedTag: string;
    emptyChart: string;
  };
  errors: {
    invalidSize: string;
    invalidFiles: string;
    invalidSpeed: string;
    invalidEfficiency: string;
    invalidLatency: string;
    invalidUsers: string;
    invalidTarget: string;
  };
  csv: {
    sectionMeta: string;
    sectionInputs: string;
    sectionSummary: string;
    sectionDelta: string;
    sectionProgress: string;
    sectionSpeeds: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colPct: string;
    colTimeSecA: string;
    colTimeSecB: string;
    colSpeedMbps: string;
    colUserFlag: string;
  };
  shared: ScenarioSharedCopy;
}

export interface Print3dCopy {
  navName: string;
  shortDesc: string;
  longSeoDesc: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  keywords: [string, string, string, string];
  badge: string;
  heading: string;
  subtitle: string;
  howToTitle: string;
  howToSteps: [string, string, string, string];
  faqTitle: string;
  faqs: [ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem, ExpansionFaqItem];
  estimateNote: string;
  formulaNote: string;
  materials: Record<FilamentMaterialId, string>;
  powerPresets: Record<PrinterPowerPresetId, string>;
  labels: {
    currency: string;
    material: string;
    density: string;
    diameter: string;
    modelGrams: string;
    wastePctMode: string;
    wasteGramsMode: string;
    wastePct: string;
    wasteGrams: string;
    spoolPrice: string;
    spoolGrams: string;
    printHours: string;
    printMinutes: string;
    watts: string;
    electricityPrice: string;
    printerPrice: string;
    lifetimeHours: string;
    maintenancePerHour: string;
    laborMinutes: string;
    hourlyRate: string;
    failureRate: string;
    quantity: string;
    markupPct: string;
    singleMode: string;
    compareMode: string;
    powerPresetsHeading: string;
  };
  outputs: {
    totalBatchCost: string;
    costPerPart: string;
    suggestedPrice: string;
    profit: string;
    filamentCost: string;
    electricityCost: string;
    electricityShare: string;
    depreciationCost: string;
    maintenanceCost: string;
    laborCost: string;
    failureAllowance: string;
    filamentLength: string;
    costPerGram: string;
    costPerHour: string;
    kwhUsed: string;
  };
  charts: {
    breakdownTitle: string;
    breakdownAria: string;
    breakdownCenter: string;
    qtyTitle: string;
    qtyAria: string;
    qtyX: string;
    qtyY: string;
    perPartLegend: string;
    emptyChart: string;
  };
  errors: {
    invalidGrams: string;
    invalidSpool: string;
    invalidPrice: string;
    invalidTime: string;
    invalidWatts: string;
    invalidLifetime: string;
    invalidFailure: string;
    invalidQuantity: string;
    invalidMarkup: string;
    invalidDensity: string;
  };
  csv: {
    sectionMeta: string;
    sectionInputs: string;
    sectionSummary: string;
    sectionDelta: string;
    sectionBreakdown: string;
    sectionQuantity: string;
    colField: string;
    colValueA: string;
    colValueB: string;
    colDelta: string;
    colCategory: string;
    colQty: string;
    colTotalA: string;
    colPerPartA: string;
    colTotalB: string;
    colPerPartB: string;
  };
  shared: ScenarioSharedCopy;
}

export interface ExpansionPhase7Bundle {
  fileTransfer: FileTransferCopy;
  print3d: Print3dCopy;
}
