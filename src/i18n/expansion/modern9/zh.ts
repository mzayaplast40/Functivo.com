import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_ZH: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "投资回报率 ROI 与 CAGR 计算器",
    "shortDesc": "计算简单投资回报率 (ROI)、复合年增长率 (CAGR)、现金流 XIRR 与时间加权收益率 (TWR)，支持通胀调整与 CSV 导出。",
    "seoTitle": "投资回报率 ROI 与复合年增长率 CAGR 计算器",
    "seoDescription": "计算投资回报率 ROI、复合年增长率 CAGR、现金流 XIRR 与时间加权收益率 TWR，支持通胀调整与 CSV 导出。",
    "badge": "投资与回报 • 年化复利增长",
    "heading": "投资回报率 ROI、CAGR 复合年均增长率与 XIRR",
    "subtitle": "精确计算总投资回报率、平滑复合年增长率与带日期的现金流内部收益率，剥离通胀看清真实收益。",
    "longSeoDesc": "使用国际金融标准公式全面衡量投资绩效，对比单笔定投、多笔现金流及专业基金经理时间加权收益率。",
    "howToTitle": "如何计算投资回报率 ROI 与复合年化增长率",
    "howToSteps": [
      "输入初始本金、期末资产市值、相关手续费与投资年限、月数或具体日期区间。",
      "查看复合年化增长率 (CAGR)、资本投资倍数 (MOIC) 及剔除通胀影响后的实际真实回报。",
      "若存在不定期分批追投或赎回，切换至 XIRR 标签页记录各项带日期的资金往来。",
      "若需考核投资组合管理人的选股择时能力，可使用时间加权收益率 (TWR) 剥离资金进出影响。"
    ],
    "faqTitle": "关于投资回报率与复合增长率的常见问题",
    "faqs": [
      {
        "q": "简单投资回报率 (ROI) 与复合年增长率 (CAGR) 有何区别？",
        "a": "ROI 衡量投资期间的总累计百分比收益；CAGR 则将总收益平滑化为每年假定以复利增长的固定年化回报率。"
      },
      {
        "q": "什么时候应该使用 XIRR 代替 CAGR？",
        "a": "一次性单笔封闭投资使用 CAGR；若投资中途存在多次分批追投加仓或提取本息，必须使用带具体日期的 XIRR。"
      },
      {
        "q": "什么是时间加权收益率 (TWR)？",
        "a": "TWR 消除投资者中途入金或出金金额和时机的影响，用于客观评估基金经理投资策略本身的纯粹盈利能力。"
      },
      {
        "q": "通胀如何影响名义复合年增长率？",
        "a": "名义 CAGR 以货币面值计算；实际 CAGR 采用费雪方程 (Fisher Equation) 剔除通胀率，反映实际购买力的净提升。"
      },
      {
        "q": "投资出现亏损时可以计算 CAGR 吗？",
        "a": "可以。若期末市值低于本金，CAGR 为负数；若本金全部归零，CAGR 严格等于 −100%。"
      }
    ],
    "tabs": {
      "roiCagr": "ROI 与 CAGR",
      "xirr": "现金流内部收益率 (XIRR)",
      "twr": "时间加权收益率 (TWR)",
      "compare": "A/B 方案对比"
    },
    "sections": {
      "singleInvestment": "单笔投资参数",
      "cashFlows": "带日期的现金流流水 (XIRR)",
      "subPeriods": "分段子周期收益率 (TWR)",
      "compare": "A/B 双方案对比",
      "results": "核心回报指标",
      "charts": "复利增长轨迹",
      "presets": "经典投资场景",
      "targetTools": "目标财富测算"
    },
    "labels": {
      "currency": "币种",
      "initialInvestment": "初始投资本金",
      "endingValue": "期末资产市值",
      "additionalCosts": "交易费用与税费成本",
      "dividendsIncome": "投资期内累计分红或利息",
      "periodMode": "期限输入模式",
      "years": "投资年限",
      "months": "投资月数",
      "days": "投资天数",
      "startDate": "起息日期",
      "endDate": "到期日期",
      "dayCount": "计息日计算规则",
      "inflationRate": "预期年均通胀率 (%)",
      "targetValue": "预期目标资产规模",
      "targetYears": "实现目标年限",
      "targetCagr": "所需复合年均增长率 (%)",
      "cashFlowDate": "现金流发生日期",
      "cashFlowAmount": "发生金额 (+ 加仓买入 / − 赎回分红)",
      "cashFlowNote": "交易备注",
      "addRow": "+ 新增单笔流水",
      "removeRow": "删除",
      "pasteSpreadsheet": "从 Excel / 表格粘贴",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "导入数据",
      "subPeriodName": "子周期名称",
      "subPeriodReturn": "子周期回报率 (%)",
      "subPeriodMonths": "持续月数",
      "addSubPeriod": "+ 新增子周期",
      "copySummary": "复制结果摘要",
      "copied": "已复制到剪贴板！",
      "clearSaved": "清空输入",
      "scenarioA": "投资方案 A",
      "scenarioB": "投资方案 B",
      "copyAToB": "将 A 复制至 B",
      "reset": "重置默认",
      "smoothCagrWarning": "CAGR 假定每年以恒定复利稳定增长；若存在分批择时追投，请参考 XIRR。",
      "extrapolatedWarning": "期限不足 1 年的投资年化数据属于理论年化推算值。",
      "multipleIrrsWarning": "资金流水方向多次正负反转可能导致数学上存在多个有效内部收益率。",
      "twrExplainer": "TWR 剥离资金进出规模对收益率的权重干扰，衡量资产底层真实回报。",
      "showDataTable": "展开逐年数据表",
      "hideDataTable": "收起数据表",
      "planningDisclaimer": "本计算工具仅供财务测算与教学参考，不构成任何形式的投资建议。",
      "privacyNote": "所有计算均在本地浏览器中安全完成，不留存个人财务数据。",
      "formulaNote": "CAGR = (期末市值 / 初始本金)^(1 / 年数) − 1"
    },
    "options": {
      "yearsMode": "按年输入",
      "monthsMode": "按月输入",
      "daysMode": "按天输入",
      "datesMode": "日历精确日期",
      "actual365": "实际天数 / 365",
      "months12": "月份 / 12"
    },
    "outputs": {
      "roi": "总投资回报率 (ROI)",
      "annualizedRoi": "单利年化 ROI",
      "cagr": "复合年均增长率 (CAGR)",
      "realCagr": "实际真实 CAGR (剔除通胀)",
      "moic": "资本投资倍数 (MOIC)",
      "netGain": "净收益 / 净亏损额",
      "doublingTime": "本金翻倍所需年限",
      "ruleOf72": "72 法则预估翻倍年限",
      "xirr": "现金流内部收益率 (XIRR)",
      "twrCumulative": "累计时间加权收益率",
      "twrAnnualized": "年化时间加权收益率 (TWR)",
      "totalInvested": "累计投入资金总额",
      "totalReceived": "累计收回资金总额",
      "requiredCagr": "实现目标所需年均 CAGR",
      "requiredEndingValue": "达成目标所需期末市值",
      "yearsSuffix": "年",
      "monthsSuffix": "个月",
      "daysSuffix": "天",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "稳健理财 vs 积极权益投资",
      "holding3Vs5": "持有 3 年 vs 持有 5 年",
      "withVsWithoutFees": "含 1% 管理费 vs 零费用指数",
      "lumpVsMonthly": "单笔全额入场 vs 定投定额",
      "nominalVsReal": "名义收益 vs 3% 通胀下真实收益"
    },
    "charts": {
      "trajectoryTitle": "资产复利增值轨迹预测",
      "comparisonBarTitle": "各项回报率指标横向对比",
      "capitalDonutTitle": "期末资产构成拆解",
      "cagrPathSeries": "名义 CAGR 增值路径",
      "realPathSeries": "剔除通胀真实购买力",
      "targetLine": "目标资产基准线",
      "metricRoi": "总回报率",
      "metricCagr": "复合年均增长",
      "metricXirr": "内部收益率",
      "metricTwr": "年化时间加权",
      "initialCapitalSlice": "初始投入本金",
      "contributionsSlice": "后续追投资金",
      "growthSlice": "投资累计盈利",
      "xYears": "年份",
      "yAmount": "资产总值",
      "colYear": "投资年份",
      "colImpliedValue": "预期资产规模",
      "colRealValue": "实际真实购买力"
    },
    "compare": {
      "title": "投资方案 A/B 双向对比",
      "deltaTitle": "方案 B 相对方案 A 差异",
      "metricCol": "对比指标",
      "deltaCol": "绝对差值",
      "pctCol": "变动比例",
      "statusCol": "表现评定",
      "better": "占优",
      "worse": "较弱",
      "same": "相当"
    },
    "csv": {
      "exportLabel": "导出投资回报分析 CSV 表格",
      "sectionSummary": "投资收益与年化核心指标汇总",
      "sectionCashFlows": "现金流流水明细记录",
      "sectionTrajectory": "资产逐年复利预测轨迹"
    },
    "errors": {
      "invalidInitial": "初始投资本金必须大于零。",
      "invalidFinal": "期末资产市值必须大于或等于零。",
      "invalidPeriod": "投资期限必须大于零。",
      "insufficientFlows": "XIRR 内部收益率要求至少包含两笔不同日期的现金流。",
      "noSignChange": "现金流必须同时包含资金流出 (负数) 与资金流入 (正数)。",
      "noSolution": "在当前参数设定下未求解出合理的年化收益率。",
      "convergenceFailed": "内部收益率数值算法未能正常收敛，请检查现金流数据。"
    }
  },
  "currencyConverter": {
    "navName": "实时货币汇率转换器",
    "shortDesc": "按欧洲央行 (ECB) 官方基准价转换 45+ 种货币，快速测算银行隐形加价汇差与换汇手续费。",
    "seoTitle": "实时货币汇率转换器 — 官方中间价与银行加价",
    "seoDescription": "按官方银行间中间价实时兑换货币，查看多币种汇率表、历史汇率走势与隐形银行加价费用。",
    "badge": "官方基准汇率 • 欧洲央行",
    "heading": "实时货币汇率转换与银行加价测算器",
    "subtitle": "依托欧洲央行官方每日基准汇率，支持多币种即时换算与商业银行隐形汇差透明化测算。",
    "longSeoDesc": "精确查询全球主要法定货币实时参考汇率，揭秘商业银行、跨境转账平台与信用卡海外消费的隐形汇率加价。",
    "howToTitle": "如何换算货币并识别银行隐形手续费",
    "howToSteps": [
      "输入拟兑换的资金数额，选择持有币种 (原币) 与目标币种 (兑换币)。",
      "查看国际银行间官方无加价中间价及应收净额。",
      "输入银行或换汇柜台提供的实际兑换报价，揭晓暗含的汇率溢价成本。",
      "展开多币种矩阵表格，一次性横向对比 10 种主流国际货币的折算价值。"
    ],
    "faqTitle": "关于货币汇率与跨境兑换的常见问题",
    "faqs": [
      {
        "q": "什么是银行间中间价 (Mid-Market Rate)？",
        "a": "它是全球批发外汇市场买入价与卖出价的算术平均值，也是国际公认最公允透明的官方基准汇率。"
      },
      {
        "q": "网站的汇率数据多久更新一次？",
        "a": "我们每日同步欧洲中央银行 (ECB) 发布的官方基准参考汇率，过滤短期高频市场噪音。"
      },
      {
        "q": "银行和外币信用卡如何隐形收取换汇费用？",
        "a": "许多机构宣称零手续费，但在兑换汇率中暗中加价 1%–4% 的点差，形成隐形换汇成本。"
      },
      {
        "q": "哪些货币在国际结算中没有小数位？",
        "a": "日元 (JPY)、韩元 (KRW)、智利比索等通常不保留小数；而科威特第纳尔 (KWD) 保留 3 位小数。"
      },
      {
        "q": "离线或网络断开时计算器还能正常使用吗？",
        "a": "可以。若无法连接外部网络，系统会自动无缝启用内置的官方离线参考汇率基准包。"
      }
    ],
    "tabs": {
      "convert": "即时汇率换算",
      "multiTarget": "多币种矩阵对比",
      "history": "历史汇率走势",
      "markupCheck": "银行加价与手续费",
      "compare": "A/B 方案对比"
    },
    "sections": {
      "calculator": "双币种换算",
      "multiResults": "多币种横向对照",
      "historyStats": "周期走势统计",
      "bankMarkup": "银行汇率加价深度测算",
      "charts": "汇率波动图表",
      "presets": "常用换汇场景"
    },
    "labels": {
      "amount": "兑换金额",
      "fromCurrency": "持有原币种",
      "toCurrency": "目标兑换币种",
      "swap": "对调币种",
      "modeDirection": "换算计算方向",
      "sourceToTarget": "已知原币金额 (原币 → 目标币)",
      "targetToSource": "已知目标币需求 (目标币 → 所需原币)",
      "targetNeeded": "目标币种实际所需到账净额",
      "providerSpreadPct": "服务商预估汇率加价 (%)",
      "fixedFee": "每笔固定电汇/转账费用",
      "offeredRate": "银行或渠道提供的实际兑换汇率",
      "ratesDateLabel": "欧洲央行官方参考基准发布日期",
      "statusFresh": "汇率已更新",
      "statusCached": "本地缓存",
      "statusOffline": "离线备用数据",
      "statusManual": "自定义汇率",
      "manualRate": "手动汇率数值",
      "useManualRate": "启用手动自定义汇率",
      "searchCurrency": "搜索货币代码或名称...",
      "popularCurrencies": "常用国际货币",
      "allCurrencies": "全部可用法定货币",
      "sameCurrencyNotice": "所选原币种与目标币种相同，无需折算。",
      "midMarketDisclaimer": "展示汇率为官方银行间中间价，商业机构在实际结算时通常会加收点差。",
      "financialDisclaimer": "本工具仅用于个人汇率测算与换汇比价，不作为金融交易执行凭证。",
      "copyResult": "复制换算结果",
      "copied": "已复制！",
      "clearSaved": "清空历史记录",
      "scenarioA": "换汇方案 A",
      "scenarioB": "换汇方案 B",
      "copyAToB": "将 A 复制至 B",
      "reset": "重置默认",
      "manageMultiCurrencies": "管理多币种对照列表",
      "range7D": "7 天",
      "range1M": "1 个月",
      "range3M": "3 个月",
      "range1Y": "1 年",
      "range5Y": "5 年"
    },
    "outputs": {
      "netReceived": "最终到账净额",
      "sourceRequired": "所需支付原币总额",
      "midMarketRate": "官方中间基准汇率",
      "inverseRate": "反向基准汇率",
      "grossValue": "无手续费无加价公允价值",
      "spreadFeeCost": "汇差与固定手续费总损耗",
      "effectiveRate": "实际综合有效折算汇率",
      "markupPct": "银行隐形加价点差比例",
      "extraCostTarget": "折合目标币损失金额",
      "extraCostSource": "折合原币损失金额",
      "totalCostWithFee": "换汇总成本支出 (加价 + 手续费)",
      "historyMin": "统计区间内最低汇率",
      "historyMax": "统计区间内最高汇率",
      "historyAvg": "统计区间内平均汇率",
      "historyChange": "区间累计涨跌幅度",
      "historyVolatility": "日波动率 (标准差)",
      "noHistoryData": "暂未获取到该货币对的连续历史走势数据。"
    },
    "presets": {
      "eurVsGbp": "欧元兑英镑与美元对照",
      "usdVsJpySpread": "美元兑日元 (含 1.5% 银行加价)",
      "sendVsReceive": "汇出 1,000 vs 净到账 1,000",
      "bankVsMidMarket": "商业银行报价 vs 官方中间价",
      "travelVsRemittance": "旅游现金换汇 vs 跨境大额电汇"
    },
    "charts": {
      "historyTitle": "汇率历史走势趋势图",
      "scenarioALine": "方案 A 汇率",
      "scenarioBLine": "方案 B 汇率",
      "xDate": "交易日期",
      "yRate": "折算汇率",
      "colCurrency": "货币名称",
      "colRate": "中间汇率",
      "colConverted": "折算金额"
    },
    "compare": {
      "title": "换汇方案横向对比",
      "deltaTitle": "方案 B 相对方案 A 差异",
      "metricCol": "核心维度",
      "deltaCol": "差异金额",
      "pctCol": "差额比例",
      "statusCol": "性价比评定",
      "better": "更划算",
      "worse": "成本更高",
      "same": "持平"
    },
    "csv": {
      "exportLabel": "导出换汇分析数据 CSV",
      "sectionSummary": "汇率换算与费用成本汇总",
      "sectionRates": "测算采用的基准汇率",
      "sectionMulti": "多币种矩阵对照结果",
      "sectionHistory": "汇率历史走势数据"
    },
    "errors": {
      "invalidAmount": "兑换金额必须大于零。",
      "unsupportedPair": "暂不支持所选货币对之间的直接换算。",
      "networkError": "未能联网获取最新汇率，已自动转用离线基准数据。"
    }
  }
};
