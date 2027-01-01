import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_ES: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "Calculadora de ROI y CAGR",
    "shortDesc": "Calcula ROI total, CAGR anualizado, XIRR para flujos de caja y rentabilidad ponderada por tiempo (TWR) con comisiones e inflación.",
    "seoTitle": "Calculadora de ROI y CAGR — Rentabilidad Anual y XIRR",
    "seoDescription": "Calcula ROI, CAGR anualizado, XIRR para flujos de efectivo y rendimiento ponderado por tiempo (TWR) con inflación, escenarios A/B y CSV.",
    "badge": "Inversión y Rendimientos • Crecimiento Anual",
    "heading": "Calculadora de ROI, CAGR y Retorno Anualizado",
    "subtitle": "Mide el ROI simple, el CAGR compuesto, el XIRR para flujos irregulares y el rendimiento ponderado con ajustes por inflación.",
    "longSeoDesc": "Calcula rentabilidades con precisión utilizando el ROI simple, la tasa de crecimiento anual compuesto (CAGR) o el XIRR financiero.",
    "howToTitle": "Cómo calcular ROI, CAGR y XIRR",
    "howToSteps": [
      "Introduce la inversión inicial, el valor final, los costes o comisiones y el periodo de tenencia en años, meses o días.",
      "Revisa la tasa compuesta anual (CAGR), el múltiplo de capital (MOIC) y la rentabilidad real ajustada por inflación.",
      "Accede a la pestaña XIRR para registrar aportaciones y retiradas fechadas o pegarlas desde hojas de cálculo.",
      "Usa la pestaña TWR para evaluar la rentabilidad del activo aislando el momento de las aportaciones y compara escenarios."
    ],
    "faqTitle": "Preguntas frecuentes sobre ROI y CAGR",
    "faqs": [
      {
        "q": "¿Cuál es la diferencia entre el ROI simple y el CAGR?",
        "a": "El ROI mide la ganancia total porcentual acumulada sin considerar el tiempo, mientras que el CAGR estandariza esa ganancia en una tasa anual compuesta comparable."
      },
      {
        "q": "¿Cuándo debo usar XIRR en lugar de CAGR?",
        "a": "Usa CAGR para una sola aportación inicial sin movimientos intermedios. Usa XIRR cuando existan múltiples ingresos o retiradas en fechas irregulares."
      },
      {
        "q": "¿Qué es la rentabilidad ponderada por tiempo (TWR)?",
        "a": "El TWR aísla la rentabilidad del gestor financiero del efecto temporal de las entradas y salidas de capital decididas por el inversor."
      },
      {
        "q": "¿Cómo afecta la inflación a la rentabilidad CAGR?",
        "a": "El CAGR nominal mide el crecimiento monetario; el CAGR real descuenta la inflación mediante la fórmula de Fisher para mostrar el poder adquisitivo ganado."
      },
      {
        "q": "¿Se puede calcular el CAGR si hubo pérdidas?",
        "a": "Sí, si el valor final es inferior al inicial el CAGR es negativo. Si cae a cero, el CAGR es −100%."
      }
    ],
    "tabs": {
      "roiCagr": "ROI y CAGR",
      "xirr": "Flujos de caja (XIRR)",
      "twr": "Ponderado en tiempo (TWR)",
      "compare": "Comparar A/B"
    },
    "sections": {
      "singleInvestment": "Detalles de la inversión única",
      "cashFlows": "Flujos de caja fechados (XIRR)",
      "subPeriods": "Rendimientos por subperiodos (TWR)",
      "compare": "Comparación de escenarios",
      "results": "Métricas principales",
      "charts": "Trayectoria de crecimiento",
      "presets": "Escenarios rápidos",
      "targetTools": "Herramientas de objetivo"
    },
    "labels": {
      "currency": "Moneda",
      "initialInvestment": "Capital inicial",
      "endingValue": "Valor final",
      "additionalCosts": "Comisiones y gastos",
      "dividendsIncome": "Dividendos / Rendimientos",
      "periodMode": "Unidad del periodo",
      "years": "Años de tenencia",
      "months": "Meses de tenencia",
      "days": "Días de tenencia",
      "startDate": "Fecha de inicio",
      "endDate": "Fecha final",
      "dayCount": "Convención de días",
      "inflationRate": "Inflación anual (%)",
      "targetValue": "Valor objetivo",
      "targetYears": "Años para el objetivo",
      "targetCagr": "CAGR deseado (%)",
      "cashFlowDate": "Fecha",
      "cashFlowAmount": "Importe (+ cobro / − pago)",
      "cashFlowNote": "Descripción",
      "addRow": "+ Añadir flujo de caja",
      "removeRow": "Eliminar",
      "pasteSpreadsheet": "Pegar desde hoja de cálculo",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "Importar filas",
      "subPeriodName": "Nombre del subperiodo",
      "subPeriodReturn": "Rendimiento (%)",
      "subPeriodMonths": "Duración (meses)",
      "addSubPeriod": "+ Añadir subperiodo",
      "copySummary": "Copiar resumen",
      "copied": "Copiado",
      "clearSaved": "Borrar datos guardados",
      "scenarioA": "Escenario A",
      "scenarioB": "Escenario B",
      "copyAToB": "Copiar A → B",
      "reset": "Restablecer",
      "smoothCagrWarning": "El CAGR asume un solo desembolso inicial; para aportaciones o retiradas intermedias usa la pestaña XIRR.",
      "extrapolatedWarning": "El periodo es inferior a 1 año; anualizar ganancias a corto plazo es una extrapolación con alta volatilidad.",
      "multipleIrrsWarning": "Se detectaron múltiples cambios de signo en los flujos; pueden existir varias tasas internas de retorno.",
      "twrExplainer": "El TWR multiplica factores de subperiodos Π(1 + r_i) para eliminar la distorsión del momento de los flujos.",
      "showDataTable": "Mostrar tabla de datos",
      "hideDataTable": "Ocultar tabla de datos",
      "planningDisclaimer": "Estimaciones educativas, no asesoramiento financiero profesional. Rentabilidades pasadas no garantizan rendimientos futuros.",
      "privacyNote": "Cálculos privados en tu navegador; tus datos nunca salen de tu dispositivo.",
      "formulaNote": "CAGR = (Final / Inicial)^(1 / Años) − 1 | ROI = Ganancia neta / Inversión total"
    },
    "options": {
      "yearsMode": "Años",
      "monthsMode": "Meses",
      "daysMode": "Días",
      "datesMode": "Fechas exactas",
      "actual365": "Real / 365",
      "months12": "Meses / 12"
    },
    "outputs": {
      "roi": "ROI total",
      "annualizedRoi": "ROI anualizado",
      "cagr": "Crecimiento anual compuesto (CAGR)",
      "realCagr": "CAGR real (descontando inflación)",
      "moic": "Múltiplo de capital (MOIC)",
      "netGain": "Ganancia / Pérdida neta",
      "doublingTime": "Tiempo de duplicación",
      "ruleOf72": "Regla del 72",
      "xirr": "Rentabilidad ponderada por dinero (XIRR)",
      "twrCumulative": "TWR acumulado",
      "twrAnnualized": "TWR anualizado",
      "totalInvested": "Total invertido",
      "totalReceived": "Total percibido / Valor",
      "requiredCagr": "CAGR requerido para el objetivo",
      "requiredEndingValue": "Valor final requerido",
      "yearsSuffix": "años",
      "monthsSuffix": "meses",
      "daysSuffix": "días",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Inversión A vs B",
      "holding3Vs5": "Tenencia 3 vs 5 años",
      "withVsWithoutFees": "Con y sin comisiones",
      "lumpVsMonthly": "Aportación única vs periódica",
      "nominalVsReal": "Nominal vs Ajustado por inflación"
    },
    "charts": {
      "trajectoryTitle": "Trayectoria del capital al CAGR",
      "comparisonBarTitle": "Comparación de métricas de rentabilidad",
      "capitalDonutTitle": "Composición del capital final",
      "cagrPathSeries": "Valor nominal al CAGR",
      "realPathSeries": "Poder adquisitivo real",
      "targetLine": "Meta objetivo",
      "metricRoi": "ROI total",
      "metricCagr": "CAGR",
      "metricXirr": "XIRR",
      "metricTwr": "TWR anualizado",
      "initialCapitalSlice": "Capital inicial",
      "contributionsSlice": "Aportaciones adicionales",
      "growthSlice": "Ganancias generadas",
      "xYears": "Años",
      "yAmount": "Valor de la cartera",
      "colYear": "Año",
      "colImpliedValue": "Valor estimado",
      "colRealValue": "Valor real"
    },
    "compare": {
      "title": "Comparación de inversiones",
      "deltaTitle": "Diferencia Escenario B vs A",
      "metricCol": "Métrica",
      "deltaCol": "Diferencia",
      "pctCol": "% Cambio",
      "statusCol": "Resultado",
      "better": "Mayor rendimiento",
      "worse": "Menor rendimiento",
      "same": "Igual"
    },
    "csv": {
      "exportLabel": "Exportar análisis CSV",
      "sectionSummary": "RESUMEN DE RENTABILIDAD",
      "sectionCashFlows": "CRONOGRAMA DE FLUJOS",
      "sectionTrajectory": "TRAYECTORIA ANUAL"
    },
    "errors": {
      "invalidInitial": "La inversión inicial debe ser mayor a cero.",
      "invalidFinal": "El valor final debe ser cero o positivo.",
      "invalidPeriod": "El periodo de tenencia debe ser mayor a cero.",
      "insufficientFlows": "Se necesitan al menos dos flujos de caja fechados para XIRR.",
      "noSignChange": "Los flujos deben incluir al menos un pago (negativo) y un cobro (positivo).",
      "noSolution": "No se encontró solución matemática dentro de los límites factibles.",
      "convergenceFailed": "El cálculo de XIRR no convergió."
    }
  },
  "currencyConverter": {
    "navName": "Conversor de Divisas",
    "shortDesc": "Convierte más de 45 monedas con tipos de referencia oficiales del Banco Central Europeo y análisis de comisiones bancarias.",
    "seoTitle": "Conversor de Divisas — Tipos Oficiales BCE y Comisiones",
    "seoDescription": "Convierte divisas con tipos de cambio oficiales del BCE, gráficos históricos, tabla multidivisa, comisiones bancarias ocultas y exportación CSV.",
    "badge": "Tipos de Cambio • Bancos Centrales",
    "heading": "Conversor Global de Divisas y Comisiones Bancarias",
    "subtitle": "Convierte con tipos oficiales de referencia diarios, detecta márgenes ocultos de bancos y analiza tendencias históricas.",
    "longSeoDesc": "Conversión de divisas con tipos interbancarios oficiales de bancos centrales, calculando el diferencial bancario real.",
    "howToTitle": "Cómo convertir divisas y revisar comisiones bancarias",
    "howToSteps": [
      "Introduce la cantidad a cambiar y selecciona las divisas de origen y destino.",
      "Revisa el tipo medio de mercado y el importe neto, o calcula cuánto debes enviar en origen.",
      "Introduce el tipo y comisión ofrecidos por tu banco para revelar el margen bancario oculto.",
      "Consulta la tabla multidivisa para comparar hasta 10 monedas y visualiza la volatilidad histórica."
    ],
    "faqTitle": "Preguntas frecuentes sobre cambio de divisas",
    "faqs": [
      {
        "q": "¿Qué es el tipo de cambio medio interbancario?",
        "a": "Es el punto medio entre los precios de compra y venta en los mercados mayoristas oficiales antes de que los bancos comerciales añadan su margen de beneficio."
      },
      {
        "q": "¿Los tipos de cambio son en tiempo real o diarios de referencia?",
        "a": "Son tipos de cambio oficiales de referencia diarios publicados por bancos centrales como el BCE en días hábiles, libres de especulación intradía."
      },
      {
        "q": "¿Cómo se calcula el sobrecoste o margen bancario?",
        "a": "Se calcula como (Tipo oficial − Tipo ofrecido) ÷ Tipo oficial × 100, revelando el sobreprecio oculto en el tipo de cambio."
      },
      {
        "q": "¿Por qué algunas monedas no tienen decimales y otras tienen tres?",
        "a": "Según ISO 4217, divisas como el yen japonés no tienen decimales, mientras que monedas como el dinar kuwaití usan tres."
      },
      {
        "q": "¿Funciona esta herramienta sin conexión a internet?",
        "a": "Sí, ante falta de conexión la calculadora utiliza automáticamente los tipos en caché o la copia de referencia sin interrumpir el uso."
      }
    ],
    "tabs": {
      "convert": "Conversor",
      "multiTarget": "Tabla multidivisa",
      "history": "Histórico",
      "markupCheck": "Comisión bancaria",
      "compare": "Comparar A/B"
    },
    "sections": {
      "calculator": "Datos de conversión",
      "multiResults": "Comparativa multidivisa",
      "historyStats": "Estadísticas y volatilidad",
      "bankMarkup": "Análisis de sobrecoste bancario",
      "charts": "Gráfico de evolución histórica",
      "presets": "Pares populares"
    },
    "labels": {
      "amount": "Cantidad a convertir",
      "fromCurrency": "De divisa",
      "toCurrency": "A divisa",
      "swap": "Invertir divisas",
      "modeDirection": "Modo de conversión",
      "sourceToTarget": "Sé cuánto voy a enviar",
      "targetToSource": "Necesito recibir importe exacto",
      "targetNeeded": "Importe exacto requerido",
      "providerSpreadPct": "Margen estimado del banco (%)",
      "fixedFee": "Comisión fija por operación",
      "offeredRate": "Tipo ofrecido por tu banco/tarjeta",
      "ratesDateLabel": "Tipos de referencia a fecha de",
      "statusFresh": "Tipos oficiales actualizados",
      "statusCached": "Tipos guardados en caché",
      "statusOffline": "Copia de referencia sin conexión",
      "statusManual": "Tipo manual",
      "manualRate": "Tipo de cambio manual",
      "useManualRate": "Usar tipo de cambio manual",
      "searchCurrency": "Buscar por código o nombre...",
      "popularCurrencies": "Divisas más utilizadas",
      "allCurrencies": "Todas las divisas disponibles",
      "sameCurrencyNotice": "Las divisas seleccionadas son iguales (conversión 1:1).",
      "midMarketDisclaimer": "Tipos informativos de referencia de bancos centrales; los bancos comerciales aplican márgenes minoristas.",
      "financialDisclaimer": "Información orientativa, no asesoramiento financiero. Verifica las condiciones antes de operar.",
      "copyResult": "Copiar resultado",
      "copied": "Copiado",
      "clearSaved": "Borrar datos guardados",
      "scenarioA": "Escenario A",
      "scenarioB": "Escenario B",
      "copyAToB": "Copiar A → B",
      "reset": "Restablecer",
      "manageMultiCurrencies": "Gestionar divisas de la tabla",
      "range7D": "7 días",
      "range1M": "1 mes",
      "range3M": "3 meses",
      "range1Y": "1 año",
      "range5Y": "5 años"
    },
    "outputs": {
      "netReceived": "Importe neto a recibir",
      "sourceRequired": "Importe a enviar necesario",
      "midMarketRate": "Tipo medio de mercado",
      "inverseRate": "Tipo de cambio inverso",
      "grossValue": "Valor bruto interbancario",
      "spreadFeeCost": "Coste por diferencial y comisiones",
      "effectiveRate": "Tipo de cambio efectivo real",
      "markupPct": "Margen bancario oculto",
      "extraCostTarget": "Sobrecoste en divisa de destino",
      "extraCostSource": "Sobrecoste en divisa de origen",
      "totalCostWithFee": "Coste total (margen + comisiones)",
      "historyMin": "Mínimo del periodo",
      "historyMax": "Máximo del periodo",
      "historyAvg": "Media del periodo",
      "historyChange": "Variación en el periodo",
      "historyVolatility": "Volatilidad diaria (desv. típ.)",
      "noHistoryData": "Datos históricos no disponibles para este par."
    },
    "presets": {
      "eurVsGbp": "EUR a GBP vs USD",
      "usdVsJpySpread": "USD a JPY con 1.5% de comisión",
      "sendVsReceive": "Enviar 1.000 vs Recibir 1.000",
      "bankVsMidMarket": "Oferta de banco vs Tipo oficial",
      "travelVsRemittance": "Divisas de viaje vs Remesas"
    },
    "charts": {
      "historyTitle": "Evolución histórica del tipo de cambio",
      "scenarioALine": "Tipo Escenario A",
      "scenarioBLine": "Tipo Escenario B",
      "xDate": "Fecha",
      "yRate": "Tipo de cambio",
      "colCurrency": "Divisa",
      "colRate": "Tipo medio",
      "colConverted": "Importe convertido"
    },
    "compare": {
      "title": "Comparación de divisas",
      "deltaTitle": "Diferencia Escenario B vs A",
      "metricCol": "Métrica",
      "deltaCol": "Diferencia",
      "pctCol": "% Cambio",
      "statusCol": "Resultado",
      "better": "Favorable",
      "worse": "Desfavorable",
      "same": "Igual"
    },
    "csv": {
      "exportLabel": "Exportar análisis de divisas CSV",
      "sectionSummary": "RESUMEN DE CONVERSIÓN Y MARGEN",
      "sectionRates": "TIPOS DE CAMBIO EMPLEADOS",
      "sectionMulti": "TABLA MULTIDIVISA",
      "sectionHistory": "SERIE HISTÓRICA"
    },
    "errors": {
      "invalidAmount": "La cantidad debe ser cero o positiva.",
      "unsupportedPair": "Tipo de cambio no disponible para este par.",
      "networkError": "No se pudieron obtener tipos actualizados; usando copia de seguridad."
    }
  }
};
