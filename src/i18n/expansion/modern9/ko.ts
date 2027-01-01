import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_KO: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "투자수익률 ROI 및 CAGR 계산기",
    "shortDesc": "단순 투자수익률 (ROI), 연평균 복합 성장률 (CAGR), 현금흐름 XIRR 및 시간가중수익률 (TWR)을 인플레이션 조정과 함께 계산합니다.",
    "seoTitle": "투자수익률 ROI 및 연평균 성장률 CAGR 계산기",
    "seoDescription": "단순 투자수익률 ROI, 연평균 성장률 CAGR, 현금흐름 XIRR 및 시간가중수익률 TWR을 인플레이션 조정과 함께 계산합니다.",
    "badge": "투자 및 복리 수익 • 연평균 복리",
    "heading": "투자수익률 ROI, CAGR 연평균 성장률 및 XIRR",
    "subtitle": "총수익률, 연평균 복합 성장률 및 불규칙한 현금흐름의 내부수익률을 인플레이션 조정과 함께 정밀 계산합니다.",
    "longSeoDesc": "국제 금융 표준 산식에 기초하여 단일 투자 및 불규칙 현금흐름의 실제 복리 수익률을 평가합니다.",
    "howToTitle": "투자수익률 및 연평균 성장률 계산 방법",
    "howToSteps": [
      "초기 원금, 최종 평가액, 제반 수수료 및 기간(년, 개월, 일수 또는 특정 일자)을 입력합니다.",
      "연평균 복합 성장률 (CAGR), 원금 회수 배수 (MOIC) 및 인플레이션을 반영한 실질 수익률을 확인합니다.",
      "추가 납입이나 중도 인출이 있는 경우 XIRR 탭에서 날짜별 현금흐름을 등록합니다.",
      "운용 책임자의 순수한 실적 평가를 위해 시간가중수익률 (TWR) 탭을 활용합니다."
    ],
    "faqTitle": "투자수익률 및 CAGR 관련 자주 묻는 질문",
    "faqs": [
      {
        "q": "단순 투자수익률 (ROI)과 CAGR의 차이는 무엇인가요?",
        "a": "ROI는 투자 기간 전체의 총 누적 수익률을 나타내며, CAGR은 이를 매년 일정한 복리로 성장한 연율로 환산한 값입니다."
      },
      {
        "q": "언제 CAGR 대신 XIRR을 사용해야 하나요?",
        "a": "중도 입출금이 없는 일시불 투자는 CAGR을, 불규칙한 추가 납입이나 분할 인출이 있는 투자는 XIRR을 사용합니다."
      },
      {
        "q": "시간가중수익률 (TWR)이란 무엇인가요?",
        "a": "투자자의 자금 입출금 시기와 규모에 따른 왜곡을 배제하고 운용 전략 자체의 순수한 성과를 측정하는 지표입니다."
      },
      {
        "q": "물가상승률(인플레이션)은 CAGR에 어떤 영향을 미치나요?",
        "a": "명목 CAGR은 단순 화폐 가치 증가율이며, 피셔 방정식을 통한 실질 CAGR은 실질 구매력의 실질적 증가를 반영합니다."
      },
      {
        "q": "원금 손실이 발생한 경우에도 CAGR을 계산할 수 있나요?",
        "a": "네. 최종 평가액이 원금보다 작으면 마이너스 수치로 산출되며, 전액 손실 시 정확히 −100%가 됩니다."
      }
    ],
    "tabs": {
      "roiCagr": "ROI 및 CAGR",
      "xirr": "현금흐름 (XIRR)",
      "twr": "시간가중 (TWR)",
      "compare": "A/B 시나리오 비교"
    },
    "sections": {
      "singleInvestment": "일시 투자 정보",
      "cashFlows": "일자별 현금흐름 (XIRR)",
      "subPeriods": "하위 기간별 수익률 (TWR)",
      "compare": "시나리오 비교",
      "results": "핵심 수익 지표",
      "charts": "복리 성장 곡선",
      "presets": "대표 시나리오",
      "targetTools": "목표 자산 역산"
    },
    "labels": {
      "currency": "통화",
      "initialInvestment": "초기 투자 원금",
      "endingValue": "최종 자산 평가액",
      "additionalCosts": "거래 및 제반 수수료",
      "dividendsIncome": "수령 배당금 및 이자 총액",
      "periodMode": "기간 단위",
      "years": "투자 기간 (년)",
      "months": "투자 기간 (개월)",
      "days": "투자 기간 (일)",
      "startDate": "시작일",
      "endDate": "종료일",
      "dayCount": "일수 계산 기준",
      "inflationRate": "예상 연간 인플레이션율 (%)",
      "targetValue": "목표 자산 규모",
      "targetYears": "목표 달성 소요 연수",
      "targetCagr": "필요 연평균 CAGR (%)",
      "cashFlowDate": "거래 일자",
      "cashFlowAmount": "금액 (+추가납입 / −인출)",
      "cashFlowNote": "메모",
      "addRow": "+ 현금흐름 추가",
      "removeRow": "삭제",
      "pasteSpreadsheet": "엑셀/스프레드시트 붙여넣기",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "데이터 가져오기",
      "subPeriodName": "기간명",
      "subPeriodReturn": "기간 수익률 (%)",
      "subPeriodMonths": "월수",
      "addSubPeriod": "+ 기간 추가",
      "copySummary": "결과 요약 복사",
      "copied": "복사 완료!",
      "clearSaved": "입력값 지우기",
      "scenarioA": "시나리오 A",
      "scenarioB": "시나리오 B",
      "copyAToB": "A를 B로 복사",
      "reset": "초기화",
      "smoothCagrWarning": "CAGR은 매년 일정한 복리 성장을 가정합니다. 중간 입출금이 있는 경우 XIRR을 확인하세요.",
      "extrapolatedWarning": "1년 미만 투자의 연환산 수익률은 이론적인 추정치입니다.",
      "multipleIrrsWarning": "현금흐름 부호가 여러 번 바뀌는 경우 복수의 내부수익률이 존재할 수 있습니다.",
      "twrExplainer": "TWR은 자금 입출금 시점의 왜곡을 없애고 자산 본연의 순수 운용 성과를 측정합니다.",
      "showDataTable": "연도별 상세 데이터 보기",
      "hideDataTable": "데이터 닫기",
      "planningDisclaimer": "본 계산기는 분석 및 학습 참고용 도구이며, 금융 투자 권유가 아닙니다.",
      "privacyNote": "모든 계산은 사용자의 브라우저 내에서 안전하게 수행됩니다.",
      "formulaNote": "CAGR = (최종평가액 / 초기원금)^(1 / 년수) − 1"
    },
    "options": {
      "yearsMode": "연 단위",
      "monthsMode": "월 단위",
      "daysMode": "일 단위",
      "datesMode": "정확한 일자",
      "actual365": "실제 일수 / 365일",
      "months12": "월수 / 12개월"
    },
    "outputs": {
      "roi": "총 투자수익률 (ROI)",
      "annualizedRoi": "단리 연환산 ROI",
      "cagr": "연평균 복합 성장률 (CAGR)",
      "realCagr": "실질 CAGR (물가 반영)",
      "moic": "투자 원금 배수 (MOIC)",
      "netGain": "순손익 금액",
      "doublingTime": "원금 2배 달성 소요 기간",
      "ruleOf72": "72의 법칙 추정치",
      "xirr": "내부수익률 (XIRR)",
      "twrCumulative": "누적 시간가중수익률",
      "twrAnnualized": "연환산 시간가중수익률 (TWR)",
      "totalInvested": "총 투입 원금",
      "totalReceived": "총 회수 금액",
      "requiredCagr": "목표 달성 필요 CAGR",
      "requiredEndingValue": "목표 달성 필요 평가액",
      "yearsSuffix": "년",
      "monthsSuffix": "개월",
      "daysSuffix": "일",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "안정형 vs 공격형 포트폴리오",
      "holding3Vs5": "3년 보유 vs 5년 보유",
      "withVsWithoutFees": "보수 1% 차감 vs 무보수",
      "lumpVsMonthly": "거치식 일시불 vs 적립식 분할",
      "nominalVsReal": "명목 성장 vs 3% 물가상승 실질 성장"
    },
    "charts": {
      "trajectoryTitle": "자산 복리 성장 시뮬레이션",
      "comparisonBarTitle": "수익률 지표 비교",
      "capitalDonutTitle": "최종 자산 구성",
      "cagrPathSeries": "명목 복리 성장 경로",
      "realPathSeries": "실질 구매력 성장 경로",
      "targetLine": "목표 자산 기준선",
      "metricRoi": "총수익률",
      "metricCagr": "연평균 CAGR",
      "metricXirr": "내부수익률",
      "metricTwr": "연환산 TWR",
      "initialCapitalSlice": "초기 원금",
      "contributionsSlice": "추가 납입액",
      "growthSlice": "누적 운용 수익",
      "xYears": "연도",
      "yAmount": "평가액",
      "colYear": "연차",
      "colImpliedValue": "예상 평가액",
      "colRealValue": "실질 가치"
    },
    "compare": {
      "title": "투자 시나리오 A/B 비교",
      "deltaTitle": "시나리오 B 대 A 차이",
      "metricCol": "비교 지표",
      "deltaCol": "차액",
      "pctCol": "변동 비율",
      "statusCol": "판정",
      "better": "우수",
      "worse": "미흡",
      "same": "동일"
    },
    "csv": {
      "exportLabel": "투자 분석 보고서 CSV 내보내기",
      "sectionSummary": "투자 수익성 및 연환산 성과 요약",
      "sectionCashFlows": "현금흐름 거래 내역",
      "sectionTrajectory": "연차별 복리 시뮬레이션"
    },
    "errors": {
      "invalidInitial": "초기 투자 원금은 0보다 커야 합니다.",
      "invalidFinal": "최종 평가액은 0 이상이어야 합니다.",
      "invalidPeriod": "투자 기간은 0보다 커야 합니다.",
      "insufficientFlows": "XIRR 계산을 위해서는 날짜가 서로 다른 최소 2건 이상의 현금흐름이 필요합니다.",
      "noSignChange": "현금흐름에는 입금(음수)과 출금(양수)이 모두 포함되어야 합니다.",
      "noSolution": "입력된 값으로 유효한 수익률을 도출하지 못했습니다.",
      "convergenceFailed": "내부수익률 계산 알고리즘이 수렴하지 못했습니다."
    }
  },
  "currencyConverter": {
    "navName": "실시간 환율 계산기",
    "shortDesc": "유럽중앙은행(ECB) 공식 기준 환율로 45개 이상의 통화를 환전하고 숨겨진 은행 환전 수수료를 확인하세요.",
    "seoTitle": "실시간 환율 계산기 — 기준 환율 및 은행 수수료",
    "seoDescription": "기준 매매율로 실시간 환율을 계산하고 복수 통화 비교, 과거 추이 차트 및 숨겨진 은행 환전 수수료를 확인하세요.",
    "badge": "공식 기준 환율 • 유럽중앙은행",
    "heading": "실시간 환율 계산기 및 은행 스프레드 수수료 분석",
    "subtitle": "유럽중앙은행(ECB) 공식 매매기준율 적용, 복수 통화 동시 계산 및 금융기관 환전 수수료 투명화.",
    "longSeoDesc": "국제 금융시장의 공정한 기준 매매율을 바탕으로 통화를 환전하고 은행 및 카드의 숨겨진 환가료를 파악하세요.",
    "howToTitle": "환율 계산 및 은행 수수료 확인 방법",
    "howToSteps": [
      "환전할 금액을 입력하고 보내는 통화와 받을 통화를 선택합니다.",
      "매매기준율과 수수료 없는 이론상의 실수령액을 확인합니다.",
      "거래 은행이나 카드사에서 제시한 적용 환율을 입력하여 숨겨진 수수료율을 확인합니다.",
      "복수 통화 테이블을 열어 주요 10개국 통화로 환산된 금액을 한눈에 비교합니다."
    ],
    "faqTitle": "환율 및 환전 관련 자주 묻는 질문",
    "faqs": [
      {
        "q": "매매기준율(Mid-market rate)이란 무엇인가요?",
        "a": "은행간 도매 외환시장에서 매수 호가와 매도 호가의 정중앙 값으로, 가장 공정하고 투명한 공인 기준 환율입니다."
      },
      {
        "q": "환율 정보는 실시간으로 반영되나요?",
        "a": "시장 잡음을 배제한 유럽중앙은행(ECB)의 일일 공인 기준 환율을 매일 정기적으로 동기화합니다."
      },
      {
        "q": "은행은 환전 시 수수료를 어떻게 숨기나요?",
        "a": "수수료 면제를 홍보하더라도 실제로는 기준 환율에 1~3%의 마진을 더한 불리한 환율을 적용하여 이익을 취합니다."
      },
      {
        "q": "소수점 보조 단위가 없는 통화는 무엇인가요?",
        "a": "일본 엔화(JPY)와 한국 원화(KRW)는 소수점이 없으며, 쿠웨이트 디나르(KWD)는 소수점 3자리를 사용합니다."
      },
      {
        "q": "인터넷이 끊겨도 사용할 수 있나요?",
        "a": "네. 네트워크 연결이 끊기더라도 내장된 공인 오프라인 기준 환율 테이블을 통해 정상 작동합니다."
      }
    ],
    "tabs": {
      "convert": "실시간 환율 변환",
      "multiTarget": "복수 통화 목록",
      "history": "과거 환율 추이",
      "markupCheck": "은행 수수료 및 스프레드",
      "compare": "A/B 시나리오 비교"
    },
    "sections": {
      "calculator": "환율 변환",
      "multiResults": "주요 통화 일괄 환산",
      "historyStats": "기간 변동 통계",
      "bankMarkup": "은행 환전 수수료 분석",
      "charts": "환율 변동 차트",
      "presets": "대표 환전 사례"
    },
    "labels": {
      "amount": "환전 금액",
      "fromCurrency": "보내는 통화",
      "toCurrency": "받는 통화",
      "swap": "통화 맞바꾸기",
      "modeDirection": "계산 기준",
      "sourceToTarget": "보유 원화로 환전 (보내는 통화 → 받는 통화)",
      "targetToSource": "목표 수령액 기준 역산 (받는 통화 → 필요 금액)",
      "targetNeeded": "실제 필요 수령액",
      "providerSpreadPct": "금융사 예상 스프레드 마진 (%)",
      "fixedFee": "해외 송금 고정 수수료",
      "offeredRate": "은행 제시 적용 환율",
      "ratesDateLabel": "ECB 공식 기준 환율 일자",
      "statusFresh": "최신 환율",
      "statusCached": "캐시됨",
      "statusOffline": "오프라인 기준",
      "statusManual": "직접 입력 환율",
      "manualRate": "수동 환율 값",
      "useManualRate": "수동 환율 적용",
      "searchCurrency": "통화 코드 또는 국가명 검색...",
      "popularCurrencies": "주요 통화",
      "allCurrencies": "전체 지원 통화",
      "sameCurrencyNotice": "동일한 통화가 선택되었습니다.",
      "midMarketDisclaimer": "표시된 환율은 공인 매매기준율이며, 실제 환전 시에는 금융기관의 수수료가 추가됩니다.",
      "financialDisclaimer": "본 도구는 환율 계산 및 비교를 위한 참고용이며, 실제 금융 거래를 집행하지 않습니다.",
      "copyResult": "계산 결과 복사",
      "copied": "복사되었습니다!",
      "clearSaved": "기록 지우기",
      "scenarioA": "시나리오 A",
      "scenarioB": "시나리오 B",
      "copyAToB": "A를 B로 복사",
      "reset": "초기화",
      "manageMultiCurrencies": "복수 통화 편집",
      "range7D": "7일",
      "range1M": "1개월",
      "range3M": "3개월",
      "range1Y": "1년",
      "range5Y": "5년"
    },
    "outputs": {
      "netReceived": "실제 수령 예상액",
      "sourceRequired": "필요 결제 원금",
      "midMarketRate": "공인 매매기준율",
      "inverseRate": "역방향 환율",
      "grossValue": "수수료 없는 원가 가치",
      "spreadFeeCost": "환가료 및 수수료 총비용",
      "effectiveRate": "수수료 반영 실효 환율",
      "markupPct": "은행 숨겨진 수수료율",
      "extraCostTarget": "수령 통화 기준 손실액",
      "extraCostSource": "보내는 통화 기준 손실액",
      "totalCostWithFee": "환전 총비용 (환전마진 + 고정수수료)",
      "historyMin": "기간 최저 환율",
      "historyMax": "기간 최고 환율",
      "historyAvg": "기간 평균 환율",
      "historyChange": "기간 변동률",
      "historyVolatility": "일일 변동성 (표준편차)",
      "noHistoryData": "해당 통화 쌍의 과거 환율 데이터를 불러올 수 없습니다."
    },
    "presets": {
      "eurVsGbp": "EUR 대 GBP 및 USD",
      "usdVsJpySpread": "USD 대 JPY (1.5% 환전마진 포함)",
      "sendVsReceive": "1,000 송금 vs 1,000 실수령",
      "bankVsMidMarket": "은행 제시가 vs 공식 기준율",
      "travelVsRemittance": "여행 현찰 환전 vs 해외 전신 송금"
    },
    "charts": {
      "historyTitle": "환율 변동 추이 차트",
      "scenarioALine": "시나리오 A 환율",
      "scenarioBLine": "시나리오 B 환율",
      "xDate": "일자",
      "yRate": "환율",
      "colCurrency": "통화",
      "colRate": "기준율",
      "colConverted": "환산 금액"
    },
    "compare": {
      "title": "환전 조건 A/B 비교",
      "deltaTitle": "시나리오 B 대 A 차이",
      "metricCol": "비교 지표",
      "deltaCol": "차액",
      "pctCol": "변동 비율",
      "statusCol": "판정",
      "better": "유리",
      "worse": "불리",
      "same": "동일"
    },
    "csv": {
      "exportLabel": "환전 분석 보고서 CSV 내보내기",
      "sectionSummary": "환전 결과 및 수수료 요약",
      "sectionRates": "적용 환율 정보",
      "sectionMulti": "복수 통화 환산표",
      "sectionHistory": "과거 환율 이력"
    },
    "errors": {
      "invalidAmount": "환전 금액은 0보다 커야 합니다.",
      "unsupportedPair": "선택한 통화 쌍은 직접 환전을 지원하지 않습니다.",
      "networkError": "최신 환율 정보를 불러올 수 없어 오프라인 데이터를 적용합니다."
    }
  }
};
