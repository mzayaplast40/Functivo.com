export const INDEXABLE_ASPECT_PRESETS = [
  "16-9",
  "4-3",
  "9-16",
  "1-1",
  "ppi-calculator",
] as const;

export type AspectSubPresetId = (typeof INDEXABLE_ASPECT_PRESETS)[number];

export type AspectToolTab = "ratio" | "presets" | "screen";

export interface AspectRatioPreset {
  id: string;
  label: string;
  w: number;
  h: number;
  sampleW: number;
  sampleH: number;
  useKey:
    | "widescreen"
    | "verticalVideo"
    | "classicTv"
    | "dslrPhoto"
    | "square"
    | "ultrawide"
    | "portraitSocial"
    | "print54"
    | "univisium"
    | "superUltrawide"
    | "cinemaScope"
    | "socialLink";
}

export const COMMON_ASPECT_PRESETS: readonly AspectRatioPreset[] = [
  { id: "16-9", label: "16:9", w: 16, h: 9, sampleW: 1920, sampleH: 1080, useKey: "widescreen" },
  { id: "9-16", label: "9:16", w: 9, h: 16, sampleW: 1080, sampleH: 1920, useKey: "verticalVideo" },
  { id: "4-3", label: "4:3", w: 4, h: 3, sampleW: 1600, sampleH: 1200, useKey: "classicTv" },
  { id: "3-2", label: "3:2", w: 3, h: 2, sampleW: 1800, sampleH: 1200, useKey: "dslrPhoto" },
  { id: "1-1", label: "1:1", w: 1, h: 1, sampleW: 1080, sampleH: 1080, useKey: "square" },
  { id: "21-9", label: "21:9", w: 21, h: 9, sampleW: 3440, sampleH: 1440, useKey: "ultrawide" },
  { id: "4-5", label: "4:5", w: 4, h: 5, sampleW: 1080, sampleH: 1350, useKey: "portraitSocial" },
  { id: "5-4", label: "5:4", w: 5, h: 4, sampleW: 1280, sampleH: 1024, useKey: "print54" },
  { id: "2-1", label: "2:1", w: 2, h: 1, sampleW: 2048, sampleH: 1024, useKey: "univisium" },
  { id: "32-9", label: "32:9", w: 32, h: 9, sampleW: 5120, sampleH: 1440, useKey: "superUltrawide" },
  { id: "239-100", label: "2.39:1", w: 2.39, h: 1, sampleW: 2390, sampleH: 1000, useKey: "cinemaScope" },
  { id: "191-100", label: "1.91:1", w: 1.91, h: 1, sampleW: 1200, sampleH: 630, useKey: "socialLink" },
];

export interface MediaSizePreset {
  id: string;
  platform: string;
  label: string;
  width: number;
  height: number;
  ratioLabel: string;
  category: "video" | "social" | "print";
  unit?: "px" | "mm";
}

export const SOCIAL_MEDIA_PRESETS: readonly MediaSizePreset[] = [
  { id: "yt-fhd", platform: "YouTube", label: "1080p Full HD", width: 1920, height: 1080, ratioLabel: "16:9", category: "video" },
  { id: "yt-4k", platform: "YouTube", label: "4K UHD", width: 3840, height: 2160, ratioLabel: "16:9", category: "video" },
  { id: "yt-thumb", platform: "YouTube", label: "Thumbnail", width: 1280, height: 720, ratioLabel: "16:9", category: "video" },
  { id: "shorts-reels", platform: "Shorts / Reels / TikTok", label: "Vertical Video", width: 1080, height: 1920, ratioLabel: "9:16", category: "video" },
  { id: "ig-portrait", platform: "Instagram", label: "Feed Portrait", width: 1080, height: 1350, ratioLabel: "4:5", category: "social" },
  { id: "ig-square", platform: "Instagram", label: "Feed Square", width: 1080, height: 1080, ratioLabel: "1:1", category: "social" },
  { id: "ig-story", platform: "Stories", label: "Full Story", width: 1080, height: 1920, ratioLabel: "9:16", category: "social" },
  { id: "social-og", platform: "FB / LinkedIn / X", label: "Link / OG Card", width: 1200, height: 630, ratioLabel: "1.91:1", category: "social" },
  { id: "a4-300", platform: "Print A4", label: "210 × 297 mm @ 300 DPI", width: 2480, height: 3508, ratioLabel: "1:√2", category: "print" },
  { id: "a3-300", platform: "Print A3", label: "297 × 420 mm @ 300 DPI", width: 3508, height: 4961, ratioLabel: "1:√2", category: "print" },
  { id: "passport-us", platform: "Passport (US)", label: "2 × 2 in @ 300 DPI", width: 600, height: 600, ratioLabel: "1:1", category: "print" },
  { id: "passport-eu", platform: "Passport (EU/Global)", label: "35 × 45 mm @ 300 DPI", width: 413, height: 531, ratioLabel: "7:9", category: "print" },
];

export interface ScreenResolutionRow {
  id: string;
  name: string;
  width: number;
  height: number;
  ratio: string;
  megapixels: number;
}

export const SCREEN_RESOLUTIONS: readonly ScreenResolutionRow[] = [
  { id: "hd", name: "HD (720p)", width: 1280, height: 720, ratio: "16:9", megapixels: 0.92 },
  { id: "fhd", name: "Full HD (1080p)", width: 1920, height: 1080, ratio: "16:9", megapixels: 2.07 },
  { id: "qhd", name: "QHD (1440p)", width: 2560, height: 1440, ratio: "16:9", megapixels: 3.69 },
  { id: "uwqhd", name: "UWQHD (Ultrawide)", width: 3440, height: 1440, ratio: "21:9", megapixels: 4.95 },
  { id: "4k", name: "4K UHD (2160p)", width: 3840, height: 2160, ratio: "16:9", megapixels: 8.29 },
  { id: "5k", name: "5K Retina", width: 5120, height: 2880, ratio: "16:9", megapixels: 14.75 },
  { id: "dqhd", name: "DQHD (Super UW)", width: 5120, height: 1440, ratio: "32:9", megapixels: 7.37 },
  { id: "8k", name: "8K UHD (4320p)", width: 7680, height: 4320, ratio: "16:9", megapixels: 33.18 },
];

export function presetToAspectConfig(preset: AspectSubPresetId): {
  tab: AspectToolTab;
  w: number;
  h: number;
  diagonalIn: number;
} {
  switch (preset) {
    case "16-9":
      return { tab: "ratio", w: 1920, h: 1080, diagonalIn: 27 };
    case "4-3":
      return { tab: "ratio", w: 1600, h: 1200, diagonalIn: 24 };
    case "9-16":
      return { tab: "ratio", w: 1080, h: 1920, diagonalIn: 6.7 };
    case "1-1":
      return { tab: "ratio", w: 1080, h: 1080, diagonalIn: 24 };
    case "ppi-calculator":
      return { tab: "screen", w: 2560, h: 1440, diagonalIn: 27 };
  }
}

export const PRINT_DPI_PRESETS = [150, 300, 600] as const;
export const COLOR_DEPTH_OPTIONS = [
  { id: "gray8", bytesPerPixel: 1, label: "Grayscale 8-bit" },
  { id: "rgb24", bytesPerPixel: 3, label: "RGB 24-bit" },
  { id: "rgba32", bytesPerPixel: 4, label: "RGBA 32-bit" },
  { id: "rgb48", bytesPerPixel: 6, label: "RGB 48-bit" },
  { id: "rgba64", bytesPerPixel: 8, label: "RGBA 64-bit" },
] as const;
