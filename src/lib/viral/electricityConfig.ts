/**
 * Configurable appliance library (64 typical home/office devices) and grid CO2 presets.
 * All wattage values are approximate averages — users should verify against their device label.
 */

export type ApplianceCategory =
  | "cooling"
  | "kitchen"
  | "laundry"
  | "electronics"
  | "lighting"
  | "tools"
  | "wellness";

export interface AppliancePreset {
  id: string;
  category: ApplianceCategory;
  watts: number;
  dutyCyclePct: number;
  standbyWatts: number;
  defaultHoursPerDay: number;
  defaultDaysPerWeek: number;
}

export const APPLIANCE_PRESETS: readonly AppliancePreset[] = [
  // Cooling & Heating (12)
  { id: "ac-split-15t", category: "cooling", watts: 1500, dutyCyclePct: 70, standbyWatts: 3, defaultHoursPerDay: 8, defaultDaysPerWeek: 7 },
  { id: "ac-window", category: "cooling", watts: 1100, dutyCyclePct: 75, standbyWatts: 2, defaultHoursPerDay: 8, defaultDaysPerWeek: 7 },
  { id: "ac-central", category: "cooling", watts: 3500, dutyCyclePct: 65, standbyWatts: 5, defaultHoursPerDay: 7, defaultDaysPerWeek: 7 },
  { id: "ac-portable", category: "cooling", watts: 1300, dutyCyclePct: 80, standbyWatts: 2, defaultHoursPerDay: 6, defaultDaysPerWeek: 7 },
  { id: "space-heater", category: "cooling", watts: 1500, dutyCyclePct: 75, standbyWatts: 0, defaultHoursPerDay: 5, defaultDaysPerWeek: 7 },
  { id: "oil-radiator", category: "cooling", watts: 2000, dutyCyclePct: 60, standbyWatts: 0, defaultHoursPerDay: 6, defaultDaysPerWeek: 7 },
  { id: "ceiling-fan", category: "cooling", watts: 65, dutyCyclePct: 100, standbyWatts: 1, defaultHoursPerDay: 10, defaultDaysPerWeek: 7 },
  { id: "pedestal-fan", category: "cooling", watts: 50, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 8, defaultDaysPerWeek: 7 },
  { id: "dehumidifier", category: "cooling", watts: 480, dutyCyclePct: 60, standbyWatts: 1, defaultHoursPerDay: 8, defaultDaysPerWeek: 7 },
  { id: "humidifier", category: "cooling", watts: 40, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 8, defaultDaysPerWeek: 7 },
  { id: "air-purifier", category: "cooling", watts: 45, dutyCyclePct: 100, standbyWatts: 1, defaultHoursPerDay: 16, defaultDaysPerWeek: 7 },
  { id: "water-heater", category: "cooling", watts: 4000, dutyCyclePct: 25, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },

  // Kitchen (16)
  { id: "fridge-standard", category: "kitchen", watts: 180, dutyCyclePct: 38, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },
  { id: "fridge-inverter", category: "kitchen", watts: 110, dutyCyclePct: 35, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },
  { id: "chest-freezer", category: "kitchen", watts: 160, dutyCyclePct: 32, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },
  { id: "microwave", category: "kitchen", watts: 1100, dutyCyclePct: 100, standbyWatts: 3, defaultHoursPerDay: 0.35, defaultDaysPerWeek: 7 },
  { id: "electric-kettle", category: "kitchen", watts: 2000, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 0.25, defaultDaysPerWeek: 7 },
  { id: "coffee-maker", category: "kitchen", watts: 900, dutyCyclePct: 100, standbyWatts: 1, defaultHoursPerDay: 0.5, defaultDaysPerWeek: 7 },
  { id: "espresso-machine", category: "kitchen", watts: 1450, dutyCyclePct: 45, standbyWatts: 2, defaultHoursPerDay: 0.5, defaultDaysPerWeek: 7 },
  { id: "air-fryer", category: "kitchen", watts: 1500, dutyCyclePct: 80, standbyWatts: 1, defaultHoursPerDay: 0.5, defaultDaysPerWeek: 5 },
  { id: "electric-oven", category: "kitchen", watts: 2400, dutyCyclePct: 65, standbyWatts: 2, defaultHoursPerDay: 1, defaultDaysPerWeek: 5 },
  { id: "induction-cooktop", category: "kitchen", watts: 1800, dutyCyclePct: 70, standbyWatts: 1, defaultHoursPerDay: 1, defaultDaysPerWeek: 7 },
  { id: "dishwasher", category: "kitchen", watts: 1500, dutyCyclePct: 60, standbyWatts: 2, defaultHoursPerDay: 1.5, defaultDaysPerWeek: 5 },
  { id: "toaster", category: "kitchen", watts: 950, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 0.15, defaultDaysPerWeek: 7 },
  { id: "rice-cooker", category: "kitchen", watts: 700, dutyCyclePct: 75, standbyWatts: 2, defaultHoursPerDay: 0.75, defaultDaysPerWeek: 5 },
  { id: "blender", category: "kitchen", watts: 600, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 0.1, defaultDaysPerWeek: 5 },
  { id: "water-dispenser", category: "kitchen", watts: 520, dutyCyclePct: 25, standbyWatts: 2, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },
  { id: "exhaust-hood", category: "kitchen", watts: 180, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 1, defaultDaysPerWeek: 7 },

  // Laundry & Cleaning (8)
  { id: "washing-machine", category: "laundry", watts: 550, dutyCyclePct: 65, standbyWatts: 2, defaultHoursPerDay: 1.2, defaultDaysPerWeek: 4 },
  { id: "tumble-dryer", category: "laundry", watts: 2800, dutyCyclePct: 85, standbyWatts: 2, defaultHoursPerDay: 1, defaultDaysPerWeek: 3 },
  { id: "heatpump-dryer", category: "laundry", watts: 900, dutyCyclePct: 85, standbyWatts: 2, defaultHoursPerDay: 1.5, defaultDaysPerWeek: 3 },
  { id: "steam-iron", category: "laundry", watts: 2200, dutyCyclePct: 50, standbyWatts: 0, defaultHoursPerDay: 0.5, defaultDaysPerWeek: 3 },
  { id: "vacuum-cleaner", category: "laundry", watts: 1400, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 0.4, defaultDaysPerWeek: 3 },
  { id: "robot-vacuum", category: "laundry", watts: 45, dutyCyclePct: 100, standbyWatts: 4, defaultHoursPerDay: 1.5, defaultDaysPerWeek: 5 },
  { id: "heated-towel-rail", category: "laundry", watts: 120, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 4, defaultDaysPerWeek: 7 },
  { id: "pressure-washer", category: "laundry", watts: 1800, dutyCyclePct: 85, standbyWatts: 0, defaultHoursPerDay: 1, defaultDaysPerWeek: 1 },

  // Electronics & Home Office (14)
  { id: "gaming-pc", category: "electronics", watts: 450, dutyCyclePct: 100, standbyWatts: 8, defaultHoursPerDay: 5, defaultDaysPerWeek: 7 },
  { id: "workstation-pc", category: "electronics", watts: 220, dutyCyclePct: 100, standbyWatts: 5, defaultHoursPerDay: 8, defaultDaysPerWeek: 5 },
  { id: "laptop", category: "electronics", watts: 60, dutyCyclePct: 100, standbyWatts: 2, defaultHoursPerDay: 8, defaultDaysPerWeek: 6 },
  { id: "mac-mini", category: "electronics", watts: 35, dutyCyclePct: 100, standbyWatts: 1, defaultHoursPerDay: 8, defaultDaysPerWeek: 5 },
  { id: "monitor-27", category: "electronics", watts: 38, dutyCyclePct: 100, standbyWatts: 1, defaultHoursPerDay: 8, defaultDaysPerWeek: 6 },
  { id: "tv-oled-55", category: "electronics", watts: 115, dutyCyclePct: 100, standbyWatts: 2, defaultHoursPerDay: 4, defaultDaysPerWeek: 7 },
  { id: "tv-led-65", category: "electronics", watts: 145, dutyCyclePct: 100, standbyWatts: 2, defaultHoursPerDay: 4, defaultDaysPerWeek: 7 },
  { id: "game-console", category: "electronics", watts: 190, dutyCyclePct: 100, standbyWatts: 4, defaultHoursPerDay: 3, defaultDaysPerWeek: 5 },
  { id: "wifi-router", category: "electronics", watts: 12, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },
  { id: "nas-server", category: "electronics", watts: 55, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },
  { id: "soundbar", category: "electronics", watts: 40, dutyCyclePct: 100, standbyWatts: 3, defaultHoursPerDay: 4, defaultDaysPerWeek: 7 },
  { id: "laser-printer", category: "electronics", watts: 550, dutyCyclePct: 15, standbyWatts: 5, defaultHoursPerDay: 1, defaultDaysPerWeek: 5 },
  { id: "phone-charger", category: "electronics", watts: 20, dutyCyclePct: 100, standbyWatts: 0.3, defaultHoursPerDay: 2, defaultDaysPerWeek: 7 },
  { id: "projector", category: "electronics", watts: 260, dutyCyclePct: 100, standbyWatts: 2, defaultHoursPerDay: 2.5, defaultDaysPerWeek: 4 },

  // Lighting (6)
  { id: "led-bulb-10w", category: "lighting", watts: 10, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 6, defaultDaysPerWeek: 7 },
  { id: "cfl-bulb-15w", category: "lighting", watts: 15, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 6, defaultDaysPerWeek: 7 },
  { id: "incandescent-60w", category: "lighting", watts: 60, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 6, defaultDaysPerWeek: 7 },
  { id: "led-strip-5m", category: "lighting", watts: 24, dutyCyclePct: 100, standbyWatts: 1, defaultHoursPerDay: 5, defaultDaysPerWeek: 7 },
  { id: "outdoor-flood-led", category: "lighting", watts: 50, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 10, defaultDaysPerWeek: 7 },
  { id: "grow-light-led", category: "lighting", watts: 150, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 12, defaultDaysPerWeek: 7 },

  // Garage, Tools & Pumps (4)
  { id: "ev-charger-l1", category: "tools", watts: 1800, dutyCyclePct: 100, standbyWatts: 3, defaultHoursPerDay: 5, defaultDaysPerWeek: 5 },
  { id: "ev-charger-l2", category: "tools", watts: 7200, dutyCyclePct: 100, standbyWatts: 5, defaultHoursPerDay: 2.5, defaultDaysPerWeek: 4 },
  { id: "pool-pump", category: "tools", watts: 1100, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 6, defaultDaysPerWeek: 7 },
  { id: "aquarium-heater", category: "tools", watts: 150, dutyCyclePct: 45, standbyWatts: 0, defaultHoursPerDay: 24, defaultDaysPerWeek: 7 },

  // Wellness & Personal Care (4)
  { id: "hair-dryer", category: "wellness", watts: 1800, dutyCyclePct: 100, standbyWatts: 0, defaultHoursPerDay: 0.25, defaultDaysPerWeek: 7 },
  { id: "treadmill", category: "wellness", watts: 950, dutyCyclePct: 80, standbyWatts: 4, defaultHoursPerDay: 0.75, defaultDaysPerWeek: 5 },
  { id: "cpap-machine", category: "wellness", watts: 45, dutyCyclePct: 100, standbyWatts: 2, defaultHoursPerDay: 8, defaultDaysPerWeek: 7 },
  { id: "electric-blanket", category: "wellness", watts: 110, dutyCyclePct: 60, standbyWatts: 0, defaultHoursPerDay: 7, defaultDaysPerWeek: 7 },
];

export interface GridCo2Preset {
  id: string;
  kgPerKwh: number;
  yearLabel: string;
}

/** Approximate national grid electricity carbon intensities (editable by user). */
export const GRID_CO2_PRESETS: readonly GridCo2Preset[] = [
  { id: "world", kgPerKwh: 0.47, yearLabel: "2024 IEA Global Avg" },
  { id: "us", kgPerKwh: 0.37, yearLabel: "2024 US eGRID" },
  { id: "uk", kgPerKwh: 0.19, yearLabel: "2024 UK DESNZ" },
  { id: "eu", kgPerKwh: 0.23, yearLabel: "2024 EU-27 Avg" },
  { id: "de", kgPerKwh: 0.35, yearLabel: "2024 Germany UBA" },
  { id: "fr", kgPerKwh: 0.05, yearLabel: "2024 France RTE" },
  { id: "sa", kgPerKwh: 0.56, yearLabel: "2024 Saudi Grid" },
  { id: "ae", kgPerKwh: 0.42, yearLabel: "2024 UAE Grid" },
  { id: "eg", kgPerKwh: 0.45, yearLabel: "2024 Egypt Grid" },
  { id: "tr", kgPerKwh: 0.41, yearLabel: "2024 Turkey Grid" },
  { id: "in", kgPerKwh: 0.71, yearLabel: "2024 India CEA" },
  { id: "cn", kgPerKwh: 0.54, yearLabel: "2024 China Grid" },
  { id: "jp", kgPerKwh: 0.45, yearLabel: "2024 Japan MOE" },
  { id: "br", kgPerKwh: 0.09, yearLabel: "2024 Brazil Hydro" },
  { id: "id", kgPerKwh: 0.74, yearLabel: "2024 Indonesia PLN" },
  { id: "pk", kgPerKwh: 0.37, yearLabel: "2024 Pakistan Grid" },
];

export type ElectricitySubPresetId =
  | "air-conditioner"
  | "refrigerator"
  | "space-heater"
  | "led-bulb"
  | "gaming-pc";

export interface ElectricitySubPresetMeta {
  id: ElectricitySubPresetId;
  applianceId: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  daysPerWeek: number;
  dutyCyclePct: number;
  standbyWatts: number;
  standbyHours: number;
}

export const INDEXABLE_ELECTRICITY_PRESETS: readonly ElectricitySubPresetMeta[] = [
  {
    id: "air-conditioner",
    applianceId: "ac-split-15t",
    watts: 1500,
    qty: 1,
    hoursPerDay: 8,
    daysPerWeek: 7,
    dutyCyclePct: 70,
    standbyWatts: 3,
    standbyHours: 16,
  },
  {
    id: "refrigerator",
    applianceId: "fridge-standard",
    watts: 180,
    qty: 1,
    hoursPerDay: 24,
    daysPerWeek: 7,
    dutyCyclePct: 38,
    standbyWatts: 0,
    standbyHours: 0,
  },
  {
    id: "space-heater",
    applianceId: "space-heater",
    watts: 1500,
    qty: 1,
    hoursPerDay: 5,
    daysPerWeek: 7,
    dutyCyclePct: 75,
    standbyWatts: 0,
    standbyHours: 0,
  },
  {
    id: "led-bulb",
    applianceId: "led-bulb-10w",
    watts: 10,
    qty: 10,
    hoursPerDay: 6,
    daysPerWeek: 7,
    dutyCyclePct: 100,
    standbyWatts: 0,
    standbyHours: 0,
  },
  {
    id: "gaming-pc",
    applianceId: "gaming-pc",
    watts: 450,
    qty: 1,
    hoursPerDay: 5,
    daysPerWeek: 7,
    dutyCyclePct: 100,
    standbyWatts: 8,
    standbyHours: 19,
  },
];
