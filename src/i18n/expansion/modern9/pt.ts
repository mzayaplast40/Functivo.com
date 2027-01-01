import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_PT: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "Calculadora de Retorno ROI e CAGR",
    "shortDesc": "Calcule ROI simples, taxa anual composta CAGR, XIRR e retorno ponderado pelo tempo com A/B e CSV.",
    "seoTitle": "Calculadora ROI e CAGR — Taxa Composta e XIRR",
    "seoDescription": "Calcule ROI simples, taxa anual composta CAGR, XIRR para fluxos de caixa e retorno TWR com inflação, comparação A/B e exportação CSV.",
    "badge": "Investimentos & Retornos • Crescimento Anual",
    "heading": "Calculadora de ROI, CAGR e Taxa Anual Composta",
    "subtitle": "Analise o retorno simples, taxa de crescimento anual composta e taxa interna XIRR ajustada pela inflação.",
    "longSeoDesc": "Avalie com rigor seus investimentos por meio de fórmulas de retorno total, CAGR e fluxos de caixa com datas exatas.",
    "howToTitle": "Como calcular ROI, CAGR e retorno anualizado",
    "howToSteps": [
      "Informe o capital inicial, valor final, custos e duração em anos, meses ou dias.",
      "Analise a taxa anual composta (CAGR), o múltiplo MOIC e o retorno real após inflação.",
      "Use a aba XIRR para registrar aportes e resgates parciais em datas específicas.",
      "Confira a aba TWR para isolar a habilidade da gestão do impacto de novos depósitos."
    ],
    "faqTitle": "Perguntas frequentes sobre ROI e CAGR",
    "faqs": [
      {
        "q": "Qual a diferença entre ROI simples e CAGR?",
        "a": "O ROI mede o ganho percentual total de todo o período, enquanto o CAGR converte esse ganho em uma taxa anual constante composta."
      },
      {
        "q": "Quando devo usar XIRR em vez de CAGR?",
        "a": "Use CAGR para investimento único sem fluxos intermediários. Use XIRR quando houver aportes ou retiradas em datas distintas."
      },
      {
        "q": "O que é retorno ponderado pelo tempo (TWR)?",
        "a": "O TWR elimina a distorção causada por depósitos e retiradas de dinheiro, avaliando o desempenho puro do investimento."
      },
      {
        "q": "Como a inflação altera o retorno CAGR?",
        "a": "O CAGR nominal mostra o crescimento em moeda corrente. O CAGR real usa a fórmula de Fisher para medir o poder de compra real."
      },
      {
        "q": "O CAGR pode ser negativo em prejuízos?",
        "a": "Sim, caso o valor final seja menor que o inicial, o CAGR será negativo. Se o saldo final for zero, o CAGR é de −100%."
      }
    ],
    "tabs": {
      "roiCagr": "ROI & CAGR",
      "xirr": "Fluxos de Caixa (XIRR)",
      "twr": "Ponderado no Tempo (TWR)",
      "compare": "Comparação A/B"
    },
    "sections": {
      "singleInvestment": "Investimento Único",
      "cashFlows": "Fluxos de Caixa com Datas",
      "subPeriods": "Retornos por Subperíodo (TWR)",
      "compare": "Comparar Cenários A/B",
      "results": "Métricas Principais",
      "charts": "Trajetória de Crescimento",
      "presets": "Cenários Rápidos",
      "targetTools": "Metas Financeiras"
    },
    "labels": {
      "currency": "Moeda",
      "initialInvestment": "Capital inicial",
      "endingValue": "Valor final",
      "additionalCosts": "Taxas e despesas adicionais",
      "dividendsIncome": "Proventos e dividendos recebidos",
      "periodMode": "Unidade de tempo",
      "years": "Anos de aplicação",
      "months": "Meses de aplicação",
      "days": "Dias de aplicação",
      "startDate": "Data de início",
      "endDate": "Data de término",
      "dayCount": "Convenção de contagem",
      "inflationRate": "Inflação anual projetada (%)",
      "targetValue": "Patrimônio alvo almejado",
      "targetYears": "Anos até a meta",
      "targetCagr": "CAGR necessário (%)",
      "cashFlowDate": "Data do fluxo",
      "cashFlowAmount": "Valor (+ aporte / − resgate)",
      "cashFlowNote": "Identificação",
      "addRow": "+ Adicionar fluxo",
      "removeRow": "Excluir",
      "pasteSpreadsheet": "Colar do Excel / Sheets",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "Importar",
      "subPeriodName": "Subperíodo",
      "subPeriodReturn": "Retorno do período (%)",
      "subPeriodMonths": "Meses",
      "addSubPeriod": "+ Adicionar subperíodo",
      "copySummary": "Copiar resumo",
      "copied": "Copiado!",
      "clearSaved": "Limpar dados",
      "scenarioA": "Cenário A",
      "scenarioB": "Cenário B",
      "copyAToB": "Copiar A para B",
      "reset": "Restaurar",
      "smoothCagrWarning": "O CAGR assume uma taxa composta constante; em investimentos voláteis com aportes, prefira o XIRR.",
      "extrapolatedWarning": "Prazos menores que 1 ano extrapolam uma taxa anualizada teórica.",
      "multipleIrrsWarning": "Múltiplas alternâncias de aportes e resgates podem gerar mais de uma taxa interna válida.",
      "twrExplainer": "O TWR isola a gestão do gestor desconsiderando os aportes e retiradas do cotista.",
      "showDataTable": "Exibir tabela de dados",
      "hideDataTable": "Ocultar tabela de dados",
      "planningDisclaimer": "Esta ferramenta destina-se a fins analíticos e educacionais, não constituindo recomendação financeira.",
      "privacyNote": "Todos os cálculos são executados com segurança no seu navegador.",
      "formulaNote": "CAGR = (Valor Final / Inicial)^(1 / Anos) − 1"
    },
    "options": {
      "yearsMode": "Anos",
      "monthsMode": "Meses",
      "daysMode": "Dias",
      "datesMode": "Datas exatas",
      "actual365": "Dias reais / 365",
      "months12": "Meses / 12"
    },
    "outputs": {
      "roi": "Retorno Total (ROI)",
      "annualizedRoi": "ROI Anualizado Simples",
      "cagr": "Taxa Composta Anual (CAGR)",
      "realCagr": "CAGR Real (Deflacionado)",
      "moic": "Múltiplo de Capital (MOIC)",
      "netGain": "Lucro / Prejuízo Líquido",
      "doublingTime": "Tempo para Dobrar Capital",
      "ruleOf72": "Estimativa Regra dos 72",
      "xirr": "Taxa Interna Real (XIRR)",
      "twrCumulative": "Retorno Acumulado TWR",
      "twrAnnualized": "Retorno Anualizado TWR",
      "totalInvested": "Total Investido",
      "totalReceived": "Total Resgatado",
      "requiredCagr": "CAGR Necessário para Meta",
      "requiredEndingValue": "Valor Final Exigido",
      "yearsSuffix": "anos",
      "monthsSuffix": "meses",
      "daysSuffix": "dias",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Ativo Conservador vs Arrojado",
      "holding3Vs5": "3 anos vs 5 anos de prazo",
      "withVsWithoutFees": "Com taxa de 1% vs Sem taxas",
      "lumpVsMonthly": "Aporte único vs Aportes mensais",
      "nominalVsReal": "Retorno nominal vs Real com 3% inflação"
    },
    "charts": {
      "trajectoryTitle": "Evolução do Capital no Tempo",
      "comparisonBarTitle": "Comparação de Métricas de Retorno",
      "capitalDonutTitle": "Composição do Patrimônio",
      "cagrPathSeries": "Trajetória Nominal CAGR",
      "realPathSeries": "Poder de Compra Real",
      "targetLine": "Meta Financeira",
      "metricRoi": "ROI Total",
      "metricCagr": "CAGR Anual",
      "metricXirr": "XIRR Real",
      "metricTwr": "TWR Anual",
      "initialCapitalSlice": "Capital Inicial",
      "contributionsSlice": "Aportes Extras",
      "growthSlice": "Rendimento Acumulado",
      "xYears": "Anos",
      "yAmount": "Montante",
      "colYear": "Ano",
      "colImpliedValue": "Valor Projetado",
      "colRealValue": "Valor Real"
    },
    "compare": {
      "title": "Comparação A/B de Investimentos",
      "deltaTitle": "Diferença Cenário B vs A",
      "metricCol": "Métrica",
      "deltaCol": "Diferença",
      "pctCol": "% Variação",
      "statusCol": "Status",
      "better": "Melhor",
      "worse": "Pior",
      "same": "Igual"
    },
    "csv": {
      "exportLabel": "Exportar Análise de Retorno CSV",
      "sectionSummary": "RESUMO DE RENTABILIDADE",
      "sectionCashFlows": "FLUXOS DE CAIXA DETALHADOS",
      "sectionTrajectory": "TRAJETÓRIA ANUAL PROJETADA"
    },
    "errors": {
      "invalidInitial": "O capital inicial deve ser maior que zero.",
      "invalidFinal": "O valor final deve ser zero ou positivo.",
      "invalidPeriod": "O período deve ser maior que zero.",
      "insufficientFlows": "O XIRR requer no mínimo dois fluxos de caixa datados.",
      "noSignChange": "Os fluxos de caixa devem conter pelo menos um valor negativo e um positivo.",
      "noSolution": "Nenhuma taxa viável encontrada para os parâmetros.",
      "convergenceFailed": "O algoritmo de taxa interna não convergiu para uma taxa única."
    }
  },
  "currencyConverter": {
    "navName": "Conversor de Moedas",
    "shortDesc": "Converta mais de 45 moedas com cotações médias de mercado do Banco Central Europeu e calcule taxas ocultas.",
    "seoTitle": "Conversor de Moedas — Cotações e Taxas Ocultas",
    "seoDescription": "Converta moedas com taxa média interbancária em tempo real, tabela multimoedas, histórico e margem bancária oculta.",
    "badge": "Câmbio Oficial • Banco Central Europeu",
    "heading": "Conversor de Moedas e Verificador de Taxas Bancárias",
    "subtitle": "Cotações oficiais de referência do BCE, tabela com múltiplas moedas e detector de spread bancário oculto.",
    "longSeoDesc": "Converta valores entre dezenas de moedas mundiais com as taxas do Banco Central Europeu e calcule o custo real cobrado pelo banco.",
    "howToTitle": "Como converter moedas e calcular custos de câmbio",
    "howToSteps": [
      "Informe a quantia a ser convertida e escolha as moedas de origem e destino.",
      "Veja a taxa média de mercado e o valor líquido exato a receber.",
      "Insira a cotação oferecida pelo seu banco ou cartão para revelar o spread embutido.",
      "Consulte a tabela multimoedas para comparar até 10 moedas simultaneamente."
    ],
    "faqTitle": "Perguntas frequentes sobre conversão de moedas",
    "faqs": [
      {
        "q": "O que é a taxa média de mercado?",
        "a": "É o ponto médio entre as ofertas de compra e venda nos mercados globais, considerada a taxa oficial mais justa."
      },
      {
        "q": "As cotações são atualizadas em tempo real?",
        "a": "Utilizamos as taxas de referência diárias do Banco Central Europeu (BCE), sem ruídos de alta frequência."
      },
      {
        "q": "Como o banco oculta custos no câmbio?",
        "a": "Os bancos cobram um spread sobre a taxa média oficial, além de taxas fixas de transferência ou IOF."
      },
      {
        "q": "Quais moedas não possuem casas decimais?",
        "a": "Moedas como Iene Japonês (JPY) e Won Sul-Coreano (KRW) não usam centavos, enquanto Dinar do Kuwait (KWD) usa 3."
      },
      {
        "q": "O conversor funciona sem internet?",
        "a": "Sim, se a rede falhar, o aplicativo usa instantaneamente uma tabela integrada de contingência com taxas oficiais."
      }
    ],
    "tabs": {
      "convert": "Conversor de Câmbio",
      "multiTarget": "Tabela Multimoedas",
      "history": "Tendência Histórica",
      "markupCheck": "Taxas e Spread Bancário",
      "compare": "Comparação A/B"
    },
    "sections": {
      "calculator": "Conversor Direto",
      "multiResults": "Conversão Simultânea",
      "historyStats": "Estatísticas do Período",
      "bankMarkup": "Análise de Taxas do Banco",
      "charts": "Gráfico de Câmbio",
      "presets": "Cenários de Câmbio"
    },
    "labels": {
      "amount": "Valor a converter",
      "fromCurrency": "Moeda de origem",
      "toCurrency": "Moeda de destino",
      "swap": "Inverter moedas",
      "modeDirection": "Direção da conversão",
      "sourceToTarget": "Tenho moeda de origem (Origem → Destino)",
      "targetToSource": "Preciso de quantia exata no destino (Destino → Origem)",
      "targetNeeded": "Valor líquido desejado no destino",
      "providerSpreadPct": "Spread / Margem estimada (%)",
      "fixedFee": "Taxa fixa de envio",
      "offeredRate": "Taxa oferecida pelo seu banco",
      "ratesDateLabel": "Referência oficial do BCE",
      "statusFresh": "Taxa Atualizada",
      "statusCached": "Em Cache",
      "statusOffline": "Offline (Contingência)",
      "statusManual": "Personalizada",
      "manualRate": "Taxa manual",
      "useManualRate": "Utilizar taxa personalizada",
      "searchCurrency": "Buscar moeda...",
      "popularCurrencies": "Moedas Mais Usadas",
      "allCurrencies": "Todas as Moedas Disponíveis",
      "sameCurrencyNotice": "Moedas de origem e destino idênticas.",
      "midMarketDisclaimer": "Cotações interbancárias de referência. Provedores comerciais aplicam margens adicionais.",
      "financialDisclaimer": "Ferramenta para planejamento cambial, sem garantia de execução de ordens financeiras.",
      "copyResult": "Copiar resultado",
      "copied": "Copiado!",
      "clearSaved": "Limpar histórico",
      "scenarioA": "Cenário A",
      "scenarioB": "Cenário B",
      "copyAToB": "Copiar A para B",
      "reset": "Restaurar",
      "manageMultiCurrencies": "Gerenciar Moedas da Tabela",
      "range7D": "7 Dias",
      "range1M": "1 Mês",
      "range3M": "3 Meses",
      "range1Y": "1 Ano",
      "range5Y": "5 Anos"
    },
    "outputs": {
      "netReceived": "Valor líquido a receber",
      "sourceRequired": "Valor necessário a enviar",
      "midMarketRate": "Taxa média interbancária",
      "inverseRate": "Taxa de câmbio inversa",
      "grossValue": "Valor bruto sem taxas",
      "spreadFeeCost": "Custo com spread e taxas",
      "effectiveRate": "Taxa de câmbio efetiva final",
      "markupPct": "Margem bancária oculta",
      "extraCostTarget": "Custo extra na moeda destino",
      "extraCostSource": "Custo extra na moeda origem",
      "totalCostWithFee": "Custo total da transação",
      "historyMin": "Mínima do período",
      "historyMax": "Máxima do período",
      "historyAvg": "Média do período",
      "historyChange": "Variação no período",
      "historyVolatility": "Volatilidade diária (desvio padrão)",
      "noHistoryData": "Dados históricos indisponíveis para este par."
    },
    "presets": {
      "eurVsGbp": "EUR para GBP vs USD",
      "usdVsJpySpread": "USD para JPY com 1,5% de margem",
      "sendVsReceive": "Enviar 1.000 vs Receber 1.000 líquido",
      "bankVsMidMarket": "Banco comercial vs Taxa oficial",
      "travelVsRemittance": "Câmbio turismo vs Remessa internacional"
    },
    "charts": {
      "historyTitle": "Histórico da Taxa de Câmbio",
      "scenarioALine": "Cotação Cenário A",
      "scenarioBLine": "Cotação Cenário B",
      "xDate": "Data",
      "yRate": "Cotação",
      "colCurrency": "Moeda",
      "colRate": "Taxa Média",
      "colConverted": "Valor Convertido"
    },
    "compare": {
      "title": "Comparação de Cenários de Câmbio",
      "deltaTitle": "Diferença Cenário B vs A",
      "metricCol": "Métrica",
      "deltaCol": "Diferença",
      "pctCol": "% Variação",
      "statusCol": "Status",
      "better": "Favorável",
      "worse": "Desfavorável",
      "same": "Igual"
    },
    "csv": {
      "exportLabel": "Exportar Cotações em CSV",
      "sectionSummary": "RESUMO DA CONVERSÃO E TAXAS",
      "sectionRates": "TAXAS DE CÂMBIO UTILIZADAS",
      "sectionMulti": "TABELA DE MÚLTIPLAS MOEDAS",
      "sectionHistory": "HISTÓRICO DE COTAÇÕES"
    },
    "errors": {
      "invalidAmount": "O valor deve ser positivo.",
      "unsupportedPair": "Câmbio não disponível para o par solicitado.",
      "networkError": "Não foi possível obter taxas online; usando contingência local."
    }
  }
};
