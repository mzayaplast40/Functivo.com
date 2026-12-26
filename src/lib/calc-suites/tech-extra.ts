import { fmt, num, pick, safeDiv, type CalculatorDefinition } from "./types";

function formatDuration(totalSeconds: number, locale: string): string {
  const s = Math.max(0, totalSeconds);
  if (s < 60) {
    return locale === "ar" ? `${s.toFixed(1)} ث` : `${s.toFixed(1)} s`;
  }
  const rounded = Math.round(s);
  const days = Math.floor(rounded / 86400);
  const hours = Math.floor((rounded % 86400) / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(locale === "ar" ? `${days}ي` : `${days}d`);
  if (hours > 0 || days > 0) parts.push(locale === "ar" ? `${hours}س` : `${hours}h`);
  parts.push(locale === "ar" ? `${mins}د` : `${mins}m`);
  if (days === 0) parts.push(locale === "ar" ? `${secs}ث` : `${secs}s`);
  return parts.join(" ");
}

export const TECH_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "download-time-bandwidth",
    category: "tech",
    name: "Download Time & Bandwidth Calculator",
    nameAr: "حاسبة سرعة التحميل ووقت نقل الملفات",
    description:
      "Calculate exact download or upload duration in seconds, minutes, and hours from file size (MB/GB/TB) and internet speed (Mbps/Gbps) with real-world network efficiency.",
    descriptionAr:
      "احسب الوقت الدقيق لتحميل أو رفع الملفات بالثواني والدقائق والساعات بناءً على حجم الملف (MB/GB/TB) وسرعة الإنترنت (Mbps/Gbps) مع احتساب كفاءة الشبكة الفعلية.",
    formula: "Time (s) = (File Size in MB × 8) ÷ (Speed in Mbps × Efficiency%)",
    fields: [
      { key: "transferFileSize", label: "File Size", labelAr: "حجم الملف", defaultValue: 25, min: 0.01, step: "0.5" },
      {
        key: "transferSizeUnit",
        label: "Size Unit",
        labelAr: "وحدة الحجم",
        type: "select",
        defaultValue: "gb",
        options: [
          { value: "mb", label: "Megabytes (MB)", labelAr: "ميجابايت (MB)" },
          { value: "gb", label: "Gigabytes (GB)", labelAr: "جيجابايت (GB)" },
          { value: "tb", label: "Terabytes (TB)", labelAr: "تيرابايت (TB)" },
        ],
      },
      { key: "linkSpeedVal", label: "Internet / Link Speed", labelAr: "سرعة الإنترنت / الاتصال", defaultValue: 100, min: 0.1, step: "1" },
      {
        key: "linkSpeedUnit",
        label: "Speed Unit",
        labelAr: "وحدة السرعة",
        type: "select",
        defaultValue: "mbps",
        options: [
          { value: "mbps", label: "Mbps", labelAr: "ميجابت/ث (Mbps)" },
          { value: "gbps", label: "Gbps", labelAr: "جيجابت/ث (Gbps)" },
        ],
      },
      { key: "networkEfficiencyPct", label: "Network Efficiency (%)", labelAr: "كفاءة الشبكة الفعلية (%)", defaultValue: 85, min: 15, max: 100, step: "1" },
    ],
    examples: [
      {
        slug: "game-patch-25gb-100mbps",
        title: "25 GB Download on 100 Mbps",
        titleAr: "تحميل ملف 25 جيجابايت بسرعة 100 ميجابت",
        summary: "Accounts for 85% real-world TCP/IP efficiency to show exact minutes, MB/s, and overhead delay.",
        summaryAr: "يحتسب كفاءة نقل فعلية 85% لإظهار الدقائق الدقيقة وسرعة النقل بالميجابايت/ث.",
        inputs: {
          transferFileSize: 25,
          transferSizeUnit: "gb",
          linkSpeedVal: 100,
          linkSpeedUnit: "mbps",
          networkEfficiencyPct: 85,
        },
      },
      {
        slug: "cloud-backup-2tb-1gbps",
        title: "2 TB Cloud Backup on 1 Gbps",
        titleAr: "نسخ احتياطي 2 تيرابايت بسرعة 1 جيجابت",
        summary: "Estimates total hours needed for a 2 TB server migration over a gigabit fiber link at 80% efficiency.",
        summaryAr: "يقدّر الساعات المطلوبة لنقل 2 تيرابايت عبر خط ألياف بصرية 1 جيجابت بكفاءة 80%.",
        inputs: {
          transferFileSize: 2,
          transferSizeUnit: "tb",
          linkSpeedVal: 1,
          linkSpeedUnit: "gbps",
          networkEfficiencyPct: 80,
        },
      },
    ],
    compute: (v, locale) => {
      const rawSize = Math.max(0.01, num(v.transferFileSize, 25));
      const sizeUnit = String(v.transferSizeUnit || "gb");
      const rawSpeed = Math.max(0.1, num(v.linkSpeedVal, 100));
      const speedUnit = String(v.linkSpeedUnit || "mbps");
      const efficiency = Math.min(100, Math.max(10, num(v.networkEfficiencyPct, 85))) / 100;

      const sizeMb =
        sizeUnit === "tb" ? rawSize * 1_000_000 : sizeUnit === "gb" ? rawSize * 1_000 : rawSize;
      const ratedMbps = speedUnit === "gbps" ? rawSpeed * 1000 : rawSpeed;
      const effectiveMbps = ratedMbps * efficiency;
      const effectiveMBps = effectiveMbps / 8;

      const totalMegabits = sizeMb * 8;
      const idealSec = safeDiv(totalMegabits, ratedMbps, 0);
      const realSec = safeDiv(totalMegabits, effectiveMbps, 0);
      const overheadSec = Math.max(0, realSec - idealSec);

      const tiers = [25, 100, 300, 500, 1000, 2500, 10000];

      return {
        metrics: [
          {
            label: pick(locale, "وقت النقل الفعلي المقدر", "Estimated Transfer Time"),
            value: formatDuration(realSec, locale),
            highlight: true,
          },
          {
            label: pick(locale, "سرعة التنزيل الفعلية (MB/s)", "Effective Speed (MB/s)"),
            value: `${fmt(effectiveMBps, locale, 2)} MB/s`,
          },
          {
            label: pick(locale, "معدل البيانات الفعلي (Mbps)", "Effective Rate (Mbps)"),
            value: `${fmt(effectiveMbps, locale, 1)} Mbps`,
          },
          {
            label: pick(locale, "الوقت النظري (كفاءة 100%)", "Theoretical Time (100%)"),
            value: formatDuration(idealSec, locale),
          },
          {
            label: pick(locale, "فرق تأخير الشبكة", "Overhead Delay"),
            value: formatDuration(overheadSec, locale),
          },
        ],
        breakdown: [
          { label: "Pure Transfer Time", value: Number(idealSec.toFixed(2)), color: "#0ea5e9" },
          { label: "Network Overhead", value: Number(overheadSec.toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Link Speed", "Effective MB/s", "Transfer Time", "Seconds"],
          rows: tiers.map((tMbps) => {
            const eff = tMbps * efficiency;
            const sec = safeDiv(totalMegabits, eff, 0);
            const label = tMbps >= 1000 ? `${tMbps / 1000} Gbps` : `${tMbps} Mbps`;
            return [
              label,
              `${fmt(eff / 8, locale, 2)} MB/s`,
              formatDuration(sec, locale),
              fmt(sec, locale, 1),
            ];
          }),
        },
      };
    },
  },
  {
    slug: "cctv-storage-bandwidth",
    category: "tech",
    name: "CCTV Storage & Bandwidth Calculator",
    nameAr: "حاسبة سعة تخزين كاميرات المراقبة",
    description:
      "Estimate hard drive storage (TB), network bandwidth (Mbps), daily recording volume, and HDD count from camera count, resolution, FPS, H.264/H.265 codec, and retention days.",
    descriptionAr:
      "احسب مساحة الهارد ديسك المطلوبة (TB) وسرعة نقل البيانات (Mbps) وعدد الأقراص بناءً على عدد الكاميرات، الدقة، الإطارات في الثانية (FPS)، صيغة الضغط (H.264 / H.265)، وأيام التسجيل.",
    formula: "Storage (TB) = (Bitrate Mbps × Cameras × ActiveSec × Days) ÷ (8 × 10⁶)",
    fields: [
      { key: "cctvCameraCount", label: "Number of Cameras", labelAr: "عدد الكاميرات", defaultValue: 8, min: 1, max: 512 },
      {
        key: "cctvResolution",
        label: "Video Resolution",
        labelAr: "دقة التصوير",
        type: "select",
        defaultValue: "1080p",
        options: [
          { value: "720p", label: "720p HD (1 MP)", labelAr: "720p HD (1 ميجابكسل)" },
          { value: "1080p", label: "1080p Full HD (2 MP)", labelAr: "1080p Full HD (2 ميجابكسل)" },
          { value: "1440p", label: "2K / 1440p (4 MP)", labelAr: "2K / 1440p (4 ميجابكسل)" },
          { value: "4k", label: "4K Ultra HD (8 MP)", labelAr: "4K Ultra HD (8 ميجابكسل)" },
        ],
      },
      { key: "cctvFps", label: "Frame Rate (FPS)", labelAr: "الإطارات في الثانية (FPS)", defaultValue: 20, min: 1, max: 60 },
      {
        key: "cctvCodec",
        label: "Compression Codec",
        labelAr: "صيغة ضغط الفيديو",
        type: "select",
        defaultValue: "h265",
        options: [
          { value: "h264", label: "H.264 (Standard)", labelAr: "H.264 (قياسي)" },
          { value: "h265", label: "H.265 / HEVC (~45% savings)", labelAr: "H.265 / HEVC (توفير ~45%)" },
        ],
      },
      {
        key: "cctvMotionMode",
        label: "Recording Schedule",
        labelAr: "نمط التسجيل اليومي",
        type: "select",
        defaultValue: "24h",
        options: [
          { value: "24h", label: "Continuous (24 hrs/day)", labelAr: "مستمر (24 ساعة/يوم)" },
          { value: "12h", label: "Motion / Active (12 hrs/day)", labelAr: "حركة / نشط (12 ساعة/يوم)" },
          { value: "8h", label: "Business Hours (8 hrs/day)", labelAr: "ساعات العمل (8 ساعات/يوم)" },
        ],
      },
      { key: "cctvDays", label: "Retention Days", labelAr: "عدد أيام التسجيل", defaultValue: 30, min: 1, max: 365 },
      {
        key: "cctvDriveSizeTb",
        label: "Hard Drive Size (TB)",
        labelAr: "سعة القرص الواحد (TB)",
        type: "select",
        defaultValue: "8",
        options: [
          { value: "2", label: "2 TB HDD", labelAr: "2 تيرابايت" },
          { value: "4", label: "4 TB HDD", labelAr: "4 تيرابايت" },
          { value: "8", label: "8 TB HDD", labelAr: "8 تيرابايت" },
          { value: "10", label: "10 TB HDD", labelAr: "10 تيرابايت" },
          { value: "16", label: "16 TB HDD", labelAr: "16 تيرابايت" },
        ],
      },
    ],
    examples: [
      {
        slug: "shop-8-cam-1080p-30d",
        title: "8× 1080p Cameras (H.265, 30 Days)",
        titleAr: "8 كاميرات 1080p بضغط H.265 لمدة 30 يوماً",
        summary: "Continuous 24/7 store surveillance at 20 FPS showing required TB, bandwidth, and 8 TB drive count.",
        summaryAr: "مراقبة متجر مستمرة 24/7 بسرعة 20 إطار/ث لحساب المساحة وسرعة الشبكة وعدد الأقراص.",
        inputs: {
          cctvCameraCount: 8,
          cctvResolution: "1080p",
          cctvFps: 20,
          cctvCodec: "h265",
          cctvMotionMode: "24h",
          cctvDays: 30,
          cctvDriveSizeTb: "8",
        },
      },
      {
        slug: "warehouse-16-cam-4k-14d",
        title: "16× 4K Cameras (Motion 12h, 14 Days)",
        titleAr: "16 كاميرا 4K (تسجيل حركة 12 ساعة، 14 يوماً)",
        summary: "High-resolution warehouse NVR sizing comparing H.265 savings versus H.264.",
        summaryAr: "تقدير سعة جهاز NVR لمستودع بكاميرات 4K مع مقارنة توفير H.265 مقابل H.264.",
        inputs: {
          cctvCameraCount: 16,
          cctvResolution: "4k",
          cctvFps: 15,
          cctvCodec: "h265",
          cctvMotionMode: "12h",
          cctvDays: 14,
          cctvDriveSizeTb: "10",
        },
      },
    ],
    compute: (v, locale) => {
      const cameras = Math.max(1, Math.floor(num(v.cctvCameraCount, 8)));
      const res = String(v.cctvResolution || "1080p");
      const fps = Math.min(60, Math.max(1, num(v.cctvFps, 20)));
      const codec = String(v.cctvCodec || "h265");
      const motion = String(v.cctvMotionMode || "24h");
      const days = Math.max(1, Math.floor(num(v.cctvDays, 30)));
      const driveTb = Math.max(1, num(v.cctvDriveSizeTb, 8));

      // Base H.264 Mbps at 30 FPS
      const baseH264: Record<string, number> = {
        "720p": 2.0,
        "1080p": 4.0,
        "1440p": 6.5,
        "4k": 12.0,
      };
      const fpsFactor = Math.pow(fps / 30, 0.85);
      const activeHours = motion === "8h" ? 8 : motion === "12h" ? 12 : 24;
      const activeSecPerDay = activeHours * 3600;

      const camH264Mbps = (baseH264[res] ?? 4.0) * fpsFactor;
      const camH265Mbps = camH264Mbps * 0.55;
      const camMbps = codec === "h265" ? camH265Mbps : camH264Mbps;

      const totalMbps = camMbps * cameras;
      const dailyGb = (totalMbps * activeSecPerDay) / (8 * 1000);
      const totalTb = (dailyGb * days) / 1000;
      const bufferTb = totalTb * 0.15;
      const recommendedTb = totalTb + bufferTb;
      const hddCount = Math.ceil(recommendedTb / driveTb);

      const h265DailyTb = (camH265Mbps * cameras * activeSecPerDay) / (8 * 1_000_000);
      const h264DailyTb = (camH264Mbps * cameras * activeSecPerDay) / (8 * 1_000_000);
      const retentionStops = [7, 14, 30, 60, 90, 180];

      return {
        metrics: [
          {
            label: pick(locale, "السعة التخزينية المطلوبة (TB)", "Required Storage (TB)"),
            value: `${fmt(totalTb, locale, 2)} TB`,
            highlight: true,
          },
          {
            label: pick(locale, "الموصى به مع هامش أمان 15%", "Recommended (+15% Buffer)"),
            value: `${fmt(recommendedTb, locale, 2)} TB`,
          },
          {
            label: pick(locale, "إجمالي سرعة النقل (Mbps)", "Total Bandwidth (Mbps)"),
            value: `${fmt(totalMbps, locale, 1)} Mbps`,
          },
          {
            label: pick(locale, "معدل البت لكل كاميرا", "Bitrate per Camera"),
            value: `${fmt(camMbps, locale, 2)} Mbps`,
          },
          {
            label: pick(locale, "الاستهلاك اليومي (GB/يوم)", "Daily Storage (GB/day)"),
            value: `${fmt(dailyGb, locale, 1)} GB`,
          },
          {
            label: pick(locale, "عدد الأقراص المطلوبة", "Recommended HDDs"),
            value: `${hddCount} × ${driveTb} TB`,
          },
        ],
        breakdown: [
          { label: "Active Video Data", value: Number(totalTb.toFixed(2)), color: "#0ea5e9" },
          { label: "Safety Buffer (15%)", value: Number(bufferTb.toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Retention", "H.265 (TB)", "H.264 (TB)", "HDDs Needed"],
          rows: retentionStops.map((d) => {
            const tb65 = h265DailyTb * d;
            const tb64 = h264DailyTb * d;
            const selectedTb = codec === "h265" ? tb65 : tb64;
            const bays = Math.ceil((selectedTb * 1.15) / driveTb);
            return [
              locale === "ar" ? `${d} يوم` : `${d} days`,
              `${fmt(tb65, locale, 2)} TB`,
              `${fmt(tb64, locale, 2)} TB`,
              `${bays} × ${driveTb} TB`,
            ];
          }),
        },
      };
    },
  },
];
