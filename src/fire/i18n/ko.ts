import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const FIRE_KO: FireLocaleBundle = {
  ...FIRE_EN,
  navName: "FIRE 몬테카를로 시뮬레이터",
  shortDesc: "몬테카를로 경로와 SVG 차트를 지원하는 고급 FIRE 시뮬레이터.",
  seoTitle: "FIRE 및 몬테카를로 은퇴 시뮬레이터",
  seoDescription: "1,000~10,000회 몬테카를로 경로, Coast/Barista FIRE, 가드레일 전략, 실질/명목 차트로 경제적 자유를 시뮬레이션하세요.",
  badge: "플래그십 · 몬테카를로 엔진",
  heading: "고급 FIRE 및 몬테카를로 은퇴 시뮬레이터",
  subtitle: "몬테카를로 시뮬레이션, 유연한 인출 전략, Coast/Barista 목표, 스트레스 테스트로 실질 또는 명목 기준 은퇴 계획을 설계합니다.",
  disclaimer: "교육용 계획 시뮬레이션 도구이며 재무 또는 세무 자문이 아닙니다. 모든 가정은 수정 가능한 예시입니다.",
  privacyNote: "100% 브라우저 계산 · 네트워크 호출/추적 없음",
  tabs: {"overview":"요약","charts":"차트","whatIf":"시나리오 분석","compare":"A / B 비교","insights":"인사이트"},
  basis: {"real":"실질 (현재가치)","nominal":"명목"},
};
