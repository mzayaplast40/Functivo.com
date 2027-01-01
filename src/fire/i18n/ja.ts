import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_JA: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "FIRE モンテカルロ シミュレーター",
  shortDesc: "モンテカルロ試行と純SVGチャートを備えた高度FIREシミュレーター。",
  seoTitle: "FIRE＆モンテカルロ退職シミュレーター",
  seoDescription: "1,000〜10,000回のモンテカルロ試行、Coast/Barista FIRE、ガードレール戦略、実質/名目チャートで資産形成を試算。",
  badge: "フラッグシップ · モンテカルロ",
  heading: "高度 FIRE＆モンテカルロ退職シミュレーター",
  subtitle: "モンテカルロ法、柔軟な取り崩し戦略、Coast/Barista目標、ストレステストを用いて実質または名目ベースでFIREを試算します。",
  disclaimer: "教育・計画用の試算ツールであり、金融・税務助言ではありません。すべての前提値は編集可能な例示です。",
  privacyNote: "100%ブラウザ内処理 · 通信・トラッキングなし",
  tabs: {"overview":"概要","charts":"グラフ","whatIf":"試算・ソルバー","compare":"A / B 比較","insights":"インサイト"},
  basis: {"real":"実質 (現在価値)","nominal":"名目"},
};
