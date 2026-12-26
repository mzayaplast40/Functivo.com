import type { CategoryId } from "@/lib/calculators";

export interface KoreanMethodologyEntry {
  basis: string;
  verificationNote: string;
}

export const METHODOLOGY_KO_BY_CATEGORY: Record<CategoryId, KoreanMethodologyEntry> = {
  finance: {
    basis:
      "금융 계산기는 표준 복리 이자, 원리금 균등 상환(암모티제이션), 할인 현금흐름(DCF/NPV), 내부수익률(IRR) 및 세후 실질 수익 공식을 바탕으로 결정론적 연산을 수행합니다.",
    verificationNote:
      "본 결과는 재무 계획 참고용이며 투자·세무·법률 자문이 아닙니다. 실제 금리, 세율, 수수료 및 은행별 반올림 규정에 따라 차이가 발생할 수 있습니다.",
  },
  currency: {
    basis:
      "통화 및 환율 도구는 ISO 4217 통화 코드와 정밀 환산 계수를 사용하여 환전 수수료, 스프레드, 구매력 및 다중 통화 금액을 투명하게 비교합니다.",
    verificationNote:
      "실제 시장 환율 및 카드사/은행별 환전 스프레드는 시점마다 변동하므로 결제·송금 전 공식 고시 환율을 반드시 확인하세요.",
  },
  ecommerce: {
    basis:
      "이커머스·비즈니스 도구는 공헌이익률, 마크업, 손익분기점, 고객생애가치(LTV), 고객획득비용(CAC), 광고수익률(ROAS) 및 마켓플레이스 수수료 공식을 적용합니다.",
    verificationNote:
      "플랫폼별 수수료 체계, 반품률, 배송비 및 세무 규정은 지역과 판매 채널에 따라 다를 수 있습니다.",
  },
  publishing: {
    basis:
      "출판·콘텐츠 도구는 인쇄 규격(용지 평량·책등 너비·도련), 인세 산정식, 읽기 시간(WPM) 및 디지털 미디어 표준 공식을 기준으로 계산합니다.",
    verificationNote:
      "최종 인쇄물 발주 전 인쇄소 또는 출판 플랫폼(KDP 등)의 공식 템플릿과 용지 두께(PPI) 수치를 재확인하세요.",
  },
  health: {
    basis:
      "건강·신체 계산기는 WHO, CDC, NIH, ADA, AHA/ACC, EWGSOP2, CKD-EPI 2021 등 국제적으로 검증된 의학·영양·운동생리학 표준 공식을 적용합니다.",
    verificationNote:
      "모든 결과는 정보 제공 및 건강 관리 참고용이며 전문의의 진단·처방·치료를 대체하지 않습니다. 증상이 있거나 투약·식단 변경 전 반드시 의료 전문가와 상담하세요.",
  },
  construction: {
    basis:
      "건축·자재 계산기는 국제 기하학 면적·부피 공식과 시공 현장 표준 여유율(로스율), 밀도 및 단위 환산 기준(SI/임페리얼)을 반영하여 산출합니다.",
    verificationNote:
      "지반 상태, 현장 절단 손실, 제조사별 포장 규격 및 지역 건축 법규를 반영해 최종 자재 발주 전 시공 전문가와 검토하세요.",
  },
  energy: {
    basis:
      "에너지·전력 계산기는 소비전력(kWh), 태양광 발전량, 단열 열저항 및 탄소 배출 계수 등 공학 표준 물리식과 에너지 효율 공식을 사용합니다.",
    verificationNote:
      "실제 요금은 누진제, 시간대별 단가, 일조량, 기기 효율 저하 및 계절 요인에 따라 달라질 수 있습니다.",
  },
  tech: {
    basis:
      "기술·개발 계산기는 IEEE, IEC, POSIX, RFC 및 표준 이진(KiB/MiB)·십진(KB/MB) 데이터 단위 정의에 따라 정확한 알고리즘 연산을 수행합니다.",
    verificationNote:
      "실제 네트워크 전송 속도, 스토리지 포맷 오버헤드 및 클라우드 과금 단위는 서비스 환경에 따라 차이가 날 수 있습니다.",
  },
  scientific: {
    basis:
      "과학·수학 도구는 대수학, 삼각함수, 확률·통계, 물리·화학 공식 및 국제단위계(SI) 물리 상수를 기반으로 부동소수점 정밀 연산을 수행합니다.",
    verificationNote:
      "가독성을 위해 화면에는 반올림된 값을 표시하되 내부 연산은 전체 정밀도를 유지합니다. 실험·설계 적용 시 유효숫자와 오차 범위를 확인하세요.",
  },
  travel: {
    basis:
      "여행·항공 계산기는 구면 대권 거리(Haversine 공식), 항공사 선형 수하물 규정, 연비 및 표준 시차 변환 공식을 사용합니다.",
    verificationNote:
      "수하물 허용량, 초과 요금, 유류할증료 및 비자 규정은 항공사·노선·좌석 등급별로 상이할 수 있습니다.",
  },
  datetime: {
    basis:
      "날짜·시간 계산기는 그레고리력, ISO 8601 주차·날짜 표준 및 IANA UTC 시간대 오프셋 연산 규칙을 따릅니다.",
    verificationNote:
      "해외 일정 조율 시 해당 국가의 서머타임(일광절약시간제) 전환 시점을 함께 확인하세요.",
  },
  education: {
    basis:
      "교육·학습 도구는 표준 가중 산술 평균(학점/GPA), 목표 점수 역산식 및 인지과학 기반 간격 반복 학습 주기를 적용합니다.",
    verificationNote:
      "학교나 기관별로 성적 반올림 규칙, 이수 학점 가중치 및 패스/페일 반영 방식이 다를 수 있습니다.",
  },
  practical: {
    basis:
      "일상·실용 도구는 검증된 도량형 변환 계수(NIST/ISO 80000)와 단계별 산술 공식을 이용해 기기 브라우저에서 즉시 계산합니다.",
    verificationNote:
      "의류·반지·조리 도구 등 브랜드별 실측 규격이 다를 수 있으므로 구매·활용 전 제조사 사이즈표를 확인하세요.",
  },
  trending: {
    basis:
      "인기·트렌드 계획 계산기는 복리 성장 모델, 가전 전력 소비량(kWh) 및 생활 습관 절감 시뮬레이션을 투명한 가정하에 계산합니다.",
    verificationNote:
      "지역 전기 요금, 금리, 물가 상승률 및 기간을 실제 환경에 맞게 조정하여 활용하세요.",
  },
};

export const METHODOLOGY_KO_BY_SLUG: Record<string, KoreanMethodologyEntry> = {
  "visual-acuity-snellen": {
    basis:
      "스넬렌 시력(20/x, 6/x), 소수 시력, 최소분리각(MAR = 5분각/글자 높이) 및 LogMAR(−log₁₀ 소수 시력)은 ISO 8596 및 국제 안과학 표준 광학 삼각법을 바탕으로 계산됩니다.",
    verificationNote:
      "자가 측정은 화면 해상도·조명·자세에 따라 오차가 발생합니다. 정확한 굴절 검사 및 눈 질환 진단은 반드시 안과 전문의 또는 검안사에게 받으세요.",
  },
  "grip-bone-density-posture": {
    basis:
      "악력 평가는 EWGSOP2 근감소증 합의 기준을, 경추 하중 추정은 생체역학 목 전경 모델(Hansraj 모델: 0°→약 5kg, 60°→약 27kg)을, 골밀도 위험은 생활 습관 위험 요인 가중 모델을 적용합니다.",
    verificationNote:
      "본 지표는 근골격계 선별 참고용입니다. 골다공증 확진을 위한 DEXA 골밀도 검사나 만성 통증 평가는 정형외과·내분비내과 전문의와 상담하세요.",
  },
  "allergy-dental-score": {
    basis:
      "알레르겐 노출 지수는 실외 꽃가루·먼지 수준, 체류 시간 및 실내 습도 적정 범위(30~50%)를 결합하며, 구강 위생 점수는 미국치과의사협회(ADA) 권장 기준(1일 2회 양치, 매일 치실, 6개월 정기 검진)을 반영합니다.",
    verificationNote:
      "천식·심한 알레르기 반응이나 잇몸 출혈·치통이 지속될 경우 전문 의료기관 및 치과를 방문해 정확한 진료를 받으세요.",
  },
  "medical-tourism-longevity-budget": {
    basis:
      "주요 7개국 시술·치과 비용은 국제 의료 관광 평균 벤치마크 단가에 항공·숙박 체류비와 사후 관리 예비비(12%)를 합산해 자국 기준 가격 대비 순 절감액을 산출합니다.",
    verificationNote:
      "표시된 가격은 참고용 추정치입니다. 실제 견적은 병원 등급, 인증(JCI 등), 의료진 경력, 합병증 보장 및 환율에 따라 크게 달라질 수 있습니다.",
  },
};
