import {
  COMMON_SPEEDS_MBPS,
  FILE_SIZE_EXPONENT,
  type FileSizeUnit,
  type SizeBaseMode,
  type SpeedUnit,
  type TransferOperation,
} from "./fileTransferConfig";

export interface FileTransferScenarioInput {
  fileSizeValue: number;
  fileSizeUnit: FileSizeUnit;
  baseMode: SizeBaseMode;
  fileCount: number;
  downloadSpeed: number;
  downloadUnit: SpeedUnit;
  uploadSpeed: number;
  uploadUnit: SpeedUnit;
  operation: TransferOperation;
  efficiencyPct: number;
  perFileLatencySec: number;
  concurrentUsers: number;
  reverseModeEnabled: boolean;
  targetMinutes: number;
}

export interface ProgressPoint {
  timeSec: number;
  pct: number;
}

export interface SpeedComparisonPoint {
  speedMbps: number;
  timeSeconds: number;
  isUserSpeed: boolean;
}

export interface FileTransferResult {
  singleFileBytes: number;
  totalBytes: number;
  totalBits: number;
  totalDecimalMB: number;
  totalDecimalGB: number;
  downloadSpeedMbpsRaw: number;
  uploadSpeedMbpsRaw: number;
  effectiveDownloadBps: number;
  effectiveUploadBps: number;
  effectiveDownloadMbps: number;
  effectiveUploadMbps: number;
  effectiveDownloadMBps: number; // decimal MB/s
  effectiveUploadMBps: number;
  downloadTimeSec: number;
  uploadTimeSec: number;
  totalTimeSec: number;
  theoreticalTimeSec: number;
  overheadLostSec: number;
  dataPerMinuteMB: number;
  dataPerHourGB: number;
  requiredMbpsForTarget: number;
  progressSeries: ProgressPoint[];
  milestones: Array<{ pct: number; timeSec: number }>;
  speedComparisons: SpeedComparisonPoint[];
}

export function sizeToBytes(value: number, unit: FileSizeUnit, baseMode: SizeBaseMode): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const base = baseMode === "binary" ? 1024 : 1000;
  return value * Math.pow(base, FILE_SIZE_EXPONENT[unit]);
}

export function speedToBitsPerSec(value: number, unit: SpeedUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  switch (unit) {
    case "Kbps":
      return value * 1_000;
    case "Mbps":
      return value * 1_000_000;
    case "Gbps":
      return value * 1_000_000_000;
    case "MBps":
      return value * 8_000_000;
  }
}

export function formatDurationDHMS(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "—";
  if (totalSeconds === 0) return "0s";
  if (totalSeconds < 1) return `${totalSeconds.toFixed(2)}s`;
  const rounded = Math.round(totalSeconds);
  const days = Math.floor(rounded / 86400);
  const hours = Math.floor((rounded % 86400) / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(" ");
}

/**
 * Pure calculation engine for file download & upload times.
 * Formulas:
 *   sizeBits     = sizeBytes * 8 * fileCount
 *   effectiveBps = linkSpeedBps * (efficiency / 100) / concurrentUsers
 *   timeSeconds  = sizeBits / effectiveBps + fileCount * perFileLatency
 *   requiredMbps = sizeBits / (targetSeconds * (efficiency / 100)) * concurrentUsers / 1e6
 */
export function calculateFileTransfer(input: FileTransferScenarioInput): FileTransferResult {
  const fileCount = Math.max(1, Math.round(Number.isFinite(input.fileCount) ? input.fileCount : 1));
  const efficiency = Math.max(0.01, Math.min(1, (Number.isFinite(input.efficiencyPct) ? input.efficiencyPct : 90) / 100));
  const users = Math.max(1, Math.round(Number.isFinite(input.concurrentUsers) ? input.concurrentUsers : 1));
  const latency = Math.max(0, Number.isFinite(input.perFileLatencySec) ? input.perFileLatencySec : 0);

  const singleFileBytes = sizeToBytes(input.fileSizeValue, input.fileSizeUnit, input.baseMode);
  const totalBytes = singleFileBytes * fileCount;
  const totalBits = totalBytes * 8;
  const totalDecimalMB = totalBytes / 1_000_000;
  const totalDecimalGB = totalBytes / 1_000_000_000;

  const dlBpsRaw = speedToBitsPerSec(input.downloadSpeed, input.downloadUnit);
  const ulBpsRaw = speedToBitsPerSec(input.uploadSpeed, input.uploadUnit);
  const downloadSpeedMbpsRaw = dlBpsRaw / 1_000_000;
  const uploadSpeedMbpsRaw = ulBpsRaw / 1_000_000;

  const effectiveDownloadBps = (dlBpsRaw * efficiency) / users;
  const effectiveUploadBps = (ulBpsRaw * efficiency) / users;

  const effectiveDownloadMbps = effectiveDownloadBps / 1_000_000;
  const effectiveUploadMbps = effectiveUploadBps / 1_000_000;
  const effectiveDownloadMBps = effectiveDownloadBps / 8_000_000;
  const effectiveUploadMBps = effectiveUploadBps / 8_000_000;

  const latencyTotalSec = fileCount * latency;

  const calcTransferSec = (effBps: number): number =>
    totalBits <= 0 ? 0 : effBps > 0 ? totalBits / effBps + latencyTotalSec : 0;

  const downloadTimeSec = input.operation === "upload" ? 0 : calcTransferSec(effectiveDownloadBps);
  const uploadTimeSec = input.operation === "download" ? 0 : calcTransferSec(effectiveUploadBps);
  const totalTimeSec =
    input.operation === "download"
      ? downloadTimeSec
      : input.operation === "upload"
        ? uploadTimeSec
        : downloadTimeSec + uploadTimeSec;

  const theoDl = input.operation === "upload" || dlBpsRaw <= 0 ? 0 : totalBits / dlBpsRaw;
  const theoUl = input.operation === "download" || ulBpsRaw <= 0 ? 0 : totalBits / ulBpsRaw;
  const theoreticalTimeSec =
    input.operation === "download" ? theoDl : input.operation === "upload" ? theoUl : theoDl + theoUl;

  const overheadLostSec = Math.max(0, totalTimeSec - theoreticalTimeSec);

  const primaryEffBps =
    input.operation === "upload"
      ? effectiveUploadBps
      : input.operation === "download"
        ? effectiveDownloadBps
        : Math.min(effectiveDownloadBps || Infinity, effectiveUploadBps || Infinity);
  const safePrimaryEffBps = Number.isFinite(primaryEffBps) && primaryEffBps > 0 ? primaryEffBps : 0;
  const dataPerMinuteMB = (safePrimaryEffBps / 8_000_000) * 60;
  const dataPerHourGB = (safePrimaryEffBps / 8_000_000_000) * 3600;

  const targetSeconds = Math.max(1, (Number.isFinite(input.targetMinutes) ? input.targetMinutes : 10) * 60);
  const requiredMbpsForTarget =
    totalBits > 0 ? ((totalBits / (targetSeconds * efficiency)) * users) / 1_000_000 : 0;

  // Progress curve: 0% to 100% linear across totalTimeSec
  const progressSeries: ProgressPoint[] = [];
  if (totalTimeSec > 0) {
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      progressSeries.push({ timeSec: totalTimeSec * frac, pct: frac * 100 });
    }
  } else {
    progressSeries.push({ timeSec: 0, pct: 0 });
  }

  const milestones = [25, 50, 75, 100].map((pct) => ({
    pct,
    timeSec: totalTimeSec * (pct / 100),
  }));

  // Speed comparison bar chart at 10, 50, 100, 500, 1000 Mbps (+ user speed marker)
  const userSpeedMbps = input.operation === "upload" ? uploadSpeedMbpsRaw : downloadSpeedMbpsRaw;
  const speedList = [...COMMON_SPEEDS_MBPS];
  const roundedUser = Math.round(userSpeedMbps * 10) / 10;
  const matchesPreset = speedList.some((s) => Math.abs(s - roundedUser) < 0.5);
  const speedComparisons: SpeedComparisonPoint[] = speedList.map((mbps) => {
    const eff = (mbps * 1_000_000 * efficiency) / users;
    const t = totalBits <= 0 ? 0 : eff > 0 ? totalBits / eff + latencyTotalSec : 0;
    return { speedMbps: mbps, timeSeconds: t, isUserSpeed: Math.abs(mbps - roundedUser) < 0.5 };
  });
  if (!matchesPreset && roundedUser > 0) {
    const eff = (roundedUser * 1_000_000 * efficiency) / users;
    const t = totalBits <= 0 ? 0 : eff > 0 ? totalBits / eff + latencyTotalSec : 0;
    speedComparisons.push({ speedMbps: roundedUser, timeSeconds: t, isUserSpeed: true });
    speedComparisons.sort((a, b) => a.speedMbps - b.speedMbps);
  }

  return {
    singleFileBytes,
    totalBytes,
    totalBits,
    totalDecimalMB,
    totalDecimalGB,
    downloadSpeedMbpsRaw,
    uploadSpeedMbpsRaw,
    effectiveDownloadBps,
    effectiveUploadBps,
    effectiveDownloadMbps,
    effectiveUploadMbps,
    effectiveDownloadMBps,
    effectiveUploadMBps,
    downloadTimeSec,
    uploadTimeSec,
    totalTimeSec,
    theoreticalTimeSec,
    overheadLostSec,
    dataPerMinuteMB,
    dataPerHourGB,
    requiredMbpsForTarget,
    progressSeries,
    milestones,
    speedComparisons,
  };
}

export function createDefaultFileTransferScenarioA(): FileTransferScenarioInput {
  return {
    fileSizeValue: 4,
    fileSizeUnit: "GB",
    baseMode: "decimal",
    fileCount: 1,
    downloadSpeed: 100,
    downloadUnit: "Mbps",
    uploadSpeed: 20,
    uploadUnit: "Mbps",
    operation: "download",
    efficiencyPct: 90,
    perFileLatencySec: 0,
    concurrentUsers: 1,
    reverseModeEnabled: false,
    targetMinutes: 10,
  };
}

export function createDefaultFileTransferScenarioB(): FileTransferScenarioInput {
  return {
    fileSizeValue: 4,
    fileSizeUnit: "GB",
    baseMode: "decimal",
    fileCount: 1,
    downloadSpeed: 500,
    downloadUnit: "Mbps",
    uploadSpeed: 100,
    uploadUnit: "Mbps",
    operation: "download",
    efficiencyPct: 95,
    perFileLatencySec: 0,
    concurrentUsers: 1,
    reverseModeEnabled: false,
    targetMinutes: 10,
  };
}
