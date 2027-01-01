import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_JA: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "投資収益率 ROI & CAGR 計算機",
    "shortDesc": "投資利益率 (ROI)、年平均成長率 (CAGR)、不定期キャッシュフローの XIRR、時間加重収益率 (TWR) をインフレ調整とともに計算。",
    "seoTitle": "投資収益率 ROI & CAGR 計算機 — 年平均成長率とXIRR",
    "seoDescription": "投資利益率 ROI、年平均成長率 CAGR、不定期キャッシュフローの XIRR、時間加重収益率 TWR をインフレ調整とともに計算。",
    "badge": "投資と複利利回り • 年平均成長率",
    "heading": "投資収益率 ROI、年平均成長率 CAGR および XIRR",
    "subtitle": "トータルリターン、複利年平均成長率、日付指定キャッシュフローの内部収益率をインフレ調整とともに正確に測定。",
    "longSeoDesc": "国際金融標準の算式に基づき、単利・複利・複数回キャッシュフローおよび運用マネージャーの能力評価指標を算出。",
    "howToTitle": "ROI、CAGR、年換算利回りの計算手順",
    "howToSteps": [
      "初期投資額、最終資産評価額、取引手数料、運用期間（年、月、日数または日付指定）を入力します。",
      "年平均成長率 (CAGR)、投下資本倍率 (MOIC)、インフレ控除後の実質リターンを確認します。",
      "追加投資や一部解約がある場合は XIRR タブで各キャッシュフローの日付と金額を入力します。",
      "入出金のタイミングに左右されない運用純効率を測るには時間加重収益率 (TWR) タブをご活用ください。"
    ],
    "faqTitle": "投資収益率と年平均成長率に関するよくある質問",
    "faqs": [
      {
        "q": "単純 ROI と CAGR の違いは何ですか？",
        "a": "ROI は投資全期間の総騰落率を測定し、CAGR はそのリターンを年ごとの均等な複利成長率に平滑化換算した値です。"
      },
      {
        "q": "どのような場合に CAGR ではなく XIRR を使うべきですか？",
        "a": "一括投資なら CAGR ですが、途中で積立追加入金や一部引出がある場合は日付を考慮した XIRR を用います。"
      },
      {
        "q": "時間加重収益率 (TWR) とは何ですか？",
        "a": "投資家による資金の出入りのタイミングや規模の影響を排除し、ファンドマネージャー本来の運用成績を測定する指標です。"
      },
      {
        "q": "インフレ率は CAGR にどう影響しますか？",
        "a": "名目 CAGR は額面の伸び率を示します。フィッシャー方程式を用いた実質 CAGR により、購買力の真の向上度合いを把握できます。"
      },
      {
        "q": "損失が出ている場合でも CAGR は計算できますか？",
        "a": "はい。最終価値が元本を下回る場合はマイナスの値となり、資産価値がゼロになった場合は厳密に −100% となります。"
      }
    ],
    "tabs": {
      "roiCagr": "ROI & CAGR",
      "xirr": "キャッシュフロー (XIRR)",
      "twr": "時間加重収益率 (TWR)",
      "compare": "A/B 比較"
    },
    "sections": {
      "singleInvestment": "一括投資パラメータ",
      "cashFlows": "日付別キャッシュフロー (XIRR)",
      "subPeriods": "期間別リターン (TWR)",
      "compare": "シナリオ A/B 比較",
      "results": "主要成果指標",
      "charts": "複利成長軌跡",
      "presets": "定番シナリオ",
      "targetTools": "目標資産逆算"
    },
    "labels": {
      "currency": "通貨",
      "initialInvestment": "初期投資額（元本）",
      "endingValue": "最終資産評価額",
      "additionalCosts": "取引手数料・諸費用",
      "dividendsIncome": "受取配当金・分配金合計",
      "periodMode": "期間入力形式",
      "years": "運用年数",
      "months": "運用月数",
      "days": "運用日数",
      "startDate": "開始年月日",
      "endDate": "終了年月日",
      "dayCount": "日数計算基準",
      "inflationRate": "予想年率インフレ率 (%)",
      "targetValue": "目標達成資産額",
      "targetYears": "目標までの年数",
      "targetCagr": "必要な年平均 CAGR (%)",
      "cashFlowDate": "取引年月日",
      "cashFlowAmount": "入出金額 (+追加入金 / −引出)",
      "cashFlowNote": "メモ",
      "addRow": "+ キャッシュフロー追加",
      "removeRow": "削除",
      "pasteSpreadsheet": "Excel / スプレッドシートから貼付",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "取込実行",
      "subPeriodName": "サブ期間名",
      "subPeriodReturn": "期間リターン (%)",
      "subPeriodMonths": "月数",
      "addSubPeriod": "+ サブ期間追加",
      "copySummary": "結果サマリーをコピー",
      "copied": "コピー完了！",
      "clearSaved": "入力をクリア",
      "scenarioA": "シナリオ A",
      "scenarioB": "シナリオ B",
      "copyAToB": "A を B に複製",
      "reset": "初期化",
      "smoothCagrWarning": "CAGR は毎年一定の複利成長を仮定します。途中で追加入出金がある場合は XIRR をご参照ください。",
      "extrapolatedWarning": "1年未満の期間における年換算レートは理論上の推計値です。",
      "multipleIrrsWarning": "入出金の符号が複数回反転する場合、複数の内部収益率解が存在する可能性があります。",
      "twrExplainer": "TWR は追加入出金のタイミング影響を排除し、資産本来の純粋な運用成果を測ります。",
      "showDataTable": "年次データ表を表示",
      "hideDataTable": "データ表を非表示",
      "planningDisclaimer": "本ツールは資産計画および学習参考用であり、投資勧誘・助言を目的としたものではありません。",
      "privacyNote": "すべての演算はお使いのブラウザ内で安全に行われ、外部送信されません。",
      "formulaNote": "CAGR = (最終評価額 / 初期元本)^(1 / 年数) − 1"
    },
    "options": {
      "yearsMode": "年数指定",
      "monthsMode": "月数指定",
      "daysMode": "日数指定",
      "datesMode": "日付完全指定",
      "actual365": "実日数 / 365日",
      "months12": "月数 / 12ヶ月"
    },
    "outputs": {
      "roi": "総投資収益率 (ROI)",
      "annualizedRoi": "単利年換算 ROI",
      "cagr": "年平均成長率 (CAGR)",
      "realCagr": "実質 CAGR (インフレ控除後)",
      "moic": "投下資本倍率 (MOIC)",
      "netGain": "純損益額",
      "doublingTime": "元本倍増所要年数",
      "ruleOf72": "72の法則による倍増推計",
      "xirr": "内部収益率 (XIRR)",
      "twrCumulative": "累積時間加重収益率",
      "twrAnnualized": "年換算時間加重収益率 (TWR)",
      "totalInvested": "累計投下元本総額",
      "totalReceived": "累計受取・回収総額",
      "requiredCagr": "目標達成に必要な CAGR",
      "requiredEndingValue": "目標達成に必要な最終評価額",
      "yearsSuffix": "年",
      "monthsSuffix": "ヶ月",
      "daysSuffix": "日",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "堅実運用 vs 積極投資",
      "holding3Vs5": "3年保有 vs 5年保有",
      "withVsWithoutFees": "信託報酬1% vs 手数料無料",
      "lumpVsMonthly": "一括投資 vs 毎月積立",
      "nominalVsReal": "名目成長 vs インフレ3%控除実質"
    },
    "charts": {
      "trajectoryTitle": "資産の複利推移シミュレーション",
      "comparisonBarTitle": "各種リターン指標の横断比較",
      "capitalDonutTitle": "期末資産の内訳構成",
      "cagrPathSeries": "名目 CAGR 推移",
      "realPathSeries": "実質購買力推移",
      "targetLine": "目標資産水準",
      "metricRoi": "トータル ROI",
      "metricCagr": "年平均 CAGR",
      "metricXirr": "内部収益率",
      "metricTwr": "年換算 TWR",
      "initialCapitalSlice": "当初投資元本",
      "contributionsSlice": "追加入金累計",
      "growthSlice": "累積運用収益",
      "xYears": "年",
      "yAmount": "評価額",
      "colYear": "年次",
      "colImpliedValue": "想定評価額",
      "colRealValue": "実質評価額"
    },
    "compare": {
      "title": "投資シナリオ A/B 比較",
      "deltaTitle": "シナリオ B と A の差異",
      "metricCol": "指標項目",
      "deltaCol": "差分",
      "pctCol": "増減比率",
      "statusCol": "判定",
      "better": "優位",
      "worse": "劣位",
      "same": "同等"
    },
    "csv": {
      "exportLabel": "分析レポート CSV 出力",
      "sectionSummary": "収益性および利回り指標サマリー",
      "sectionCashFlows": "キャッシュフロー明細記録",
      "sectionTrajectory": "年次複利シミュレーション推移"
    },
    "errors": {
      "invalidInitial": "初期投資額は0より大きい数値を入力してください。",
      "invalidFinal": "最終評価額は0以上の数値を入力してください。",
      "invalidPeriod": "投資期間は0より大きい値を入力してください。",
      "insufficientFlows": "XIRR の計算には日付の異なる2件以上のキャッシュフローが必要です。",
      "noSignChange": "キャッシュフローには入金（マイナス）と回収（プラス）の両方が必要です。",
      "noSolution": "入力条件に合致する合理的な利回りが算出できませんでした。",
      "convergenceFailed": "内部収益率の収束計算に失敗しました。入力値をお確かめください。"
    }
  },
  "currencyConverter": {
    "navName": "リアルタイム為替計算機",
    "shortDesc": "欧州中央銀行 (ECB) 公式基準レートで45通貨以上を即時換算。隠れ銀行スプレッド手数料を可視化。",
    "seoTitle": "リアルタイム為替計算機 — 仲値レートと銀行手数料",
    "seoDescription": "リアルタイムの仲値レートで為替換算。複数通貨一覧、過去チャート推移、銀行の隠れ手数料スプレッドを計算。",
    "badge": "公式基準レート • 欧州中央銀行",
    "heading": "為替レート通貨換算 & 隠れ手数料チェッカー",
    "subtitle": "欧州中央銀行 (ECB) 公式仲値レートを採用。複数通貨の同時換算と銀行為替スプレッドの透明化を実現。",
    "longSeoDesc": "国際金融市場の中立的な基準仲値レートで瞬時に両替換算。クレジットカード海外利用や銀行送金の隠れコストを算出。",
    "howToTitle": "通貨換算および銀行スプレッド手数料の確認手順",
    "howToSteps": [
      "両替したい金額を入力し、換算元通貨と受取通貨を選択します。",
      "公的仲値レートと、手数料が一切かからない場合の受取正味額を確認します。",
      "銀行や両替所から提示された適用レートを入力し、隠れた上乗せ為替手数料を算出します。",
      "複数通貨一覧テーブルを開き、世界10通貨での同時換算価格を横断比較します。"
    ],
    "faqTitle": "為替換算と手数料に関するよくある質問",
    "faqs": [
      {
        "q": "仲値レート（ミッドマーケットレート）とは何ですか？",
        "a": "インターバンク市場における買値と売値の中間値であり、手数料が含まれない最も公正な公式基準レートです。"
      },
      {
        "q": "為替レートはリアルタイムで更新されますか？",
        "a": "市場の短期的な突発ノイズを排した、欧州中央銀行 (ECB) 公表の公式日次基準レートを採用しています。"
      },
      {
        "q": "銀行は為替両替でどのように隠れ手数料を取りますか？",
        "a": "「手数料無料」と謳いながら、公的仲値レートに対して1〜3%程度割高な独自レートを適用して利益を得ています。"
      },
      {
        "q": "小数点の補助通貨が存在しない通貨はありますか？",
        "a": "日本円 (JPY) や韓国ウォン (KRW) は小数点以下が0桁です。一方クウェート・ディナール (KWD) は3桁です。"
      },
      {
        "q": "オフラインや通信切断時でも利用できますか？",
        "a": "はい。ネットワークに接続できない場合でも、内蔵された公的基準レートテーブルにより安全に継続動作します。"
      }
    ],
    "tabs": {
      "convert": "リアルタイム両替",
      "multiTarget": "複数通貨一覧",
      "history": "過去推移チャート",
      "markupCheck": "銀行手数料・スプレッド",
      "compare": "A/B 比較"
    },
    "sections": {
      "calculator": "為替換算",
      "multiResults": "主要通貨同時換算",
      "historyStats": "期間騰落統計",
      "bankMarkup": "銀行為替スプレッド検証",
      "charts": "レート変動推移",
      "presets": "定番両替シナリオ"
    },
    "labels": {
      "amount": "両替金額",
      "fromCurrency": "換算元通貨",
      "toCurrency": "受取希望通貨",
      "swap": "通貨を入れ替え",
      "modeDirection": "計算方向",
      "sourceToTarget": "手持ち元通貨を両替 (元通貨 → 受取通貨)",
      "targetToSource": "受取額を指定して元通貨を逆算 (受取通貨 → 必要元通貨)",
      "targetNeeded": "受取希望正味金額",
      "providerSpreadPct": "為替会社想定スプレッド (%)",
      "fixedFee": "海外送金・取扱固定手数料",
      "offeredRate": "銀行・両替所から提示された適用レート",
      "ratesDateLabel": "欧州中央銀行公式基準レート公表日",
      "statusFresh": "最新レート",
      "statusCached": "キャッシュ",
      "statusOffline": "オフライン基準",
      "statusManual": "手動レート",
      "manualRate": "手動指定レート値",
      "useManualRate": "手動指定レートを使用",
      "searchCurrency": "通貨コードまたは国名で検索...",
      "popularCurrencies": "主要人気通貨",
      "allCurrencies": "すべての取扱通貨",
      "sameCurrencyNotice": "同一通貨が選択されています。",
      "midMarketDisclaimer": "表示レートは公的基準仲値です。民間の金融機関は独自のスプレッド手数料を加算します。",
      "financialDisclaimer": "本ツールは個人利用および試算目的のツールであり、実際の取引執行を約定するものではありません。",
      "copyResult": "換算結果をコピー",
      "copied": "コピーしました！",
      "clearSaved": "履歴をクリア",
      "scenarioA": "シナリオ A",
      "scenarioB": "シナリオ B",
      "copyAToB": "A を B に複製",
      "reset": "初期化",
      "manageMultiCurrencies": "複数通貨一覧の編集",
      "range7D": "7日間",
      "range1M": "1ヶ月",
      "range3M": "3ヶ月",
      "range1Y": "1年間",
      "range5Y": "5年間"
    },
    "outputs": {
      "netReceived": "受取正味受取金額",
      "sourceRequired": "必要送金・支払元金額",
      "midMarketRate": "公的基準仲値レート",
      "inverseRate": "逆方向換算レート",
      "grossValue": "手数料なし理論金額",
      "spreadFeeCost": "為替スプレッド・手数料合計コスト",
      "effectiveRate": "諸費用込み実質実効換算レート",
      "markupPct": "銀行の隠れ上乗せスプレッド率",
      "extraCostTarget": "受取通貨建ての実質損失額",
      "extraCostSource": "元通貨建ての実質損失額",
      "totalCostWithFee": "為替総負担額（スプレッド＋固定手数料）",
      "historyMin": "期間内最安値",
      "historyMax": "期間内最高値",
      "historyAvg": "期間内平均値",
      "historyChange": "期間騰落率",
      "historyVolatility": "日次ボラティリティ (標準偏差)",
      "noHistoryData": "この通貨ペアの過去時系列データは取得できませんでした。"
    },
    "presets": {
      "eurVsGbp": "EUR から GBP および USD",
      "usdVsJpySpread": "USD から JPY (1.5% 為替スプレッド込み)",
      "sendVsReceive": "1,000送金 vs 1,000正味受取",
      "bankVsMidMarket": "民間銀行レート vs 公的基準仲値",
      "travelVsRemittance": "海外旅行両替 vs 国際銀行送金"
    },
    "charts": {
      "historyTitle": "為替レート推移チャート",
      "scenarioALine": "シナリオ A レート",
      "scenarioBLine": "シナリオ B レート",
      "xDate": "日付",
      "yRate": "為替レート",
      "colCurrency": "通貨",
      "colRate": "仲値レート",
      "colConverted": "換算金額"
    },
    "compare": {
      "title": "両替シナリオ A/B 比較",
      "deltaTitle": "シナリオ B と A の差異",
      "metricCol": "比較指標",
      "deltaCol": "差分",
      "pctCol": "増減比率",
      "statusCol": "判定",
      "better": "有利",
      "worse": "不利",
      "same": "同等"
    },
    "csv": {
      "exportLabel": "為替分析データ CSV 出力",
      "sectionSummary": "両替換算および手数料分析サマリー",
      "sectionRates": "適用基準為替レート",
      "sectionMulti": "複数通貨同時換算結果",
      "sectionHistory": "為替レート過去時系列推移"
    },
    "errors": {
      "invalidAmount": "両替金額は0より大きい数値を入力してください。",
      "unsupportedPair": "指定された通貨ペアは直接換算に対応していません。",
      "networkError": "最新レートを取得できませんでした。オフライン基準データを使用します。"
    }
  }
};
