export type FileSizeUnit = "B" | "KB" | "MB" | "GB" | "TB";
export type SizeBaseMode = "decimal" | "binary"; // SI (1000) vs IEC (1024)
export type SpeedUnit = "Kbps" | "Mbps" | "Gbps" | "MBps";
export type TransferOperation = "download" | "upload" | "both";
export type EfficiencyPresetId = "ethernet" | "wifi" | "mobile";
export type FilePresetId = "hdMovie" | "movie4k" | "game" | "album" | "photo" | "osIso" | "custom";

export interface FilePreset {
  id: Exclude<FilePresetId, "custom">;
  value: number;
  unit: FileSizeUnit;
  fileCount: number;
}

export const FILE_PRESETS: readonly FilePreset[] = [
  { id: "hdMovie", value: 4, unit: "GB", fileCount: 1 },
  { id: "movie4k", value: 20, unit: "GB", fileCount: 1 },
  { id: "game", value: 80, unit: "GB", fileCount: 1 },
  { id: "album", value: 100, unit: "MB", fileCount: 1 },
  { id: "photo", value: 5, unit: "MB", fileCount: 100 },
  { id: "osIso", value: 5, unit: "GB", fileCount: 1 },
];

export interface EfficiencyPreset {
  id: EfficiencyPresetId;
  pct: number;
}

export const EFFICIENCY_PRESETS: readonly EfficiencyPreset[] = [
  { id: "ethernet", pct: 95 },
  { id: "wifi", pct: 82 },
  { id: "mobile", pct: 65 },
];

export const COMMON_SPEEDS_MBPS: readonly number[] = [10, 50, 100, 500, 1000];

export const FILE_SIZE_EXPONENT: Record<FileSizeUnit, number> = {
  B: 0,
  KB: 1,
  MB: 2,
  GB: 3,
  TB: 4,
};

export const BINARY_UNIT_LABEL: Record<FileSizeUnit, string> = {
  B: "B",
  KB: "KiB",
  MB: "MiB",
  GB: "GiB",
  TB: "TiB",
};

export const FILE_TRANSFER_LIMITS = {
  minSize: 0.001,
  maxSize: 1_000_000,
  minFiles: 1,
  maxFiles: 100_000,
  minSpeed: 0.01,
  maxSpeed: 1_000_000,
  minEfficiency: 50,
  maxEfficiency: 100,
  minLatencySec: 0,
  maxLatencySec: 600,
  minUsers: 1,
  maxUsers: 1000,
  minTargetSeconds: 1,
  maxTargetSeconds: 86_400 * 365,
} as const;
