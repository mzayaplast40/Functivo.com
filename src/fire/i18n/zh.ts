import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_ZH: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "FIRE 蒙特卡洛模拟器",
  shortDesc: "支持蒙特卡洛路径、动态提取与纯 SVG 图表的旗舰 FIRE 模拟器。",
  seoTitle: "FIRE 与蒙特卡洛退休模拟器",
  seoDescription: "通过 1,000–10,000 条蒙特卡洛路径、Coast/Barista FIRE、动态护栏策略与实际/名义图表模拟财务自由之路。",
  badge: "旗舰工具 · 蒙特卡洛引擎",
  heading: "高级 FIRE 与蒙特卡洛退休模拟器",
  subtitle: "以实际购买力或名义金额模拟财务独立路径，支持蒙特卡洛抽样、动态提取护栏、Coast/Barista 目标与顺序风险压力测试。",
  disclaimer: "仅供教育规划使用，不构成财务或税务建议。所有参数均为可编辑示例，历史收益不代表未来表现。",
  privacyNote: "100% 浏览器本地计算 · 无网络请求 · 无追踪",
  tabs: {"overview":"总览","charts":"图表","whatIf":"假设与求解","compare":"A / B 对比","insights":"洞察"},
  basis: {"real":"实际(现值)","nominal":"名义"},
};
