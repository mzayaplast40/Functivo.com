import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_IT: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "Calcolatore Rendimento ROI e CAGR",
    "shortDesc": "Calcola ROI semplice, tasso annuo composto CAGR, XIRR per flussi irregolari e rendimento ponderato nel tempo TWR con inflazione.",
    "seoTitle": "Calcolatore ROI e CAGR — Rendimento Annuo Composto",
    "seoDescription": "Calcola ROI semplice, tasso annuo composto CAGR, XIRR per flussi finanziari e TWR con inflazione, confronto A/B ed esportazione CSV.",
    "badge": "Investimenti & Rendimenti • Crescita Annuale",
    "heading": "Calcolatore di ROI, CAGR e Rendimento Annualizzato",
    "subtitle": "Misura il rendimento semplice, il tasso di crescita annuale composto e il tasso interno XIRR al netto dell'inflazione.",
    "longSeoDesc": "Valuta le performance degli investimenti attraverso il ROI semplice, il CAGR composto e il calcolo dei flussi di cassa effettivi.",
    "howToTitle": "Come calcolare ROI, CAGR e rendimento composto",
    "howToSteps": [
      "Inserisci capitale iniziale, valore finale, costi accessori e durata in anni, mesi o giorni.",
      "Controlla il tasso composto annualizzato (CAGR), il multiplo di capitale (MOIC) e il rendimento reale inflazione-adeguato.",
      "Usa la scheda XIRR per registrare versamenti e prelievi parziali con le rispettive date.",
      "Consulta la scheda TWR per isolare l'abilità del gestore dal tempismo dei tuoi versamenti."
    ],
    "faqTitle": "Domande frequenti su ROI e CAGR",
    "faqs": [
      {
        "q": "Qual è la differenza tra ROI semplice e CAGR?",
        "a": "Il ROI misura il guadagno complessivo sull'intero periodo, mentre il CAGR annualizza tale rendimento come tasso composto costante."
      },
      {
        "q": "Quando utilizzare XIRR anziché CAGR?",
        "a": "Usa il CAGR per un investimento unico senza apporti intermedi. Usa XIRR se effettui versamenti o riscatti periodici a date variabili."
      },
      {
        "q": "Cosa si intende per rendimento ponderato nel tempo (TWR)?",
        "a": "Il TWR neutralizza l'effetto temporale dei versamenti e prelievi per misurare la pura performance dell'asset sottostante."
      },
      {
        "q": "Come influisce l'inflazione sul rendimento CAGR?",
        "a": "Il CAGR nominale misura la crescita monetaria. Il CAGR reale, tramite la formula di Fisher, calcola l'effettivo aumento di potere d'acquisto."
      },
      {
        "q": "Il CAGR può risultare negativo in caso di perdite?",
        "a": "Sì, se il valore finale è inferiore all'investimento iniziale, il CAGR è negativo. Con azzeramento del capitale, è pari al −100%."
      }
    ],
    "tabs": {
      "roiCagr": "ROI & CAGR",
      "xirr": "Flussi di Cassa (XIRR)",
      "twr": "Ponderato nel Tempo (TWR)",
      "compare": "Confronto A/B"
    },
    "sections": {
      "singleInvestment": "Investimento Singolo",
      "cashFlows": "Flussi di Cassa con Data",
      "subPeriods": "Rendimenti per Sottoperiodo",
      "compare": "Confronta Scenari A/B",
      "results": "Metriche Principali",
      "charts": "Traiettoria di Crescita",
      "presets": "Scenari Predefiniti",
      "targetTools": "Obiettivi Finanziari"
    },
    "labels": {
      "currency": "Valuta",
      "initialInvestment": "Capitale iniziale",
      "endingValue": "Valore finale",
      "additionalCosts": "Costi e commissioni",
      "dividendsIncome": "Dividendi o cedole incassate",
      "periodMode": "Modalità temporale",
      "years": "Anni di detenzione",
      "months": "Mesi di detenzione",
      "days": "Giorni di detenzione",
      "startDate": "Data di inizio",
      "endDate": "Data di fine",
      "dayCount": "Convenzione di calcolo giorni",
      "inflationRate": "Inflazione annua stimata (%)",
      "targetValue": "Capitale obiettivo desiderato",
      "targetYears": "Anni per l'obiettivo",
      "targetCagr": "CAGR richiesto (%)",
      "cashFlowDate": "Data dell'operazione",
      "cashFlowAmount": "Importo (+ versamento / − prelievo)",
      "cashFlowNote": "Descrizione",
      "addRow": "+ Aggiungi flusso",
      "removeRow": "Rimuovi",
      "pasteSpreadsheet": "Incolla da Excel / Fogli",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "Importa",
      "subPeriodName": "Nome sottoperiodo",
      "subPeriodReturn": "Rendimento sottoperiodo (%)",
      "subPeriodMonths": "Mesi",
      "addSubPeriod": "+ Aggiungi sottoperiodo",
      "copySummary": "Copia riepilogo",
      "copied": "Copiato!",
      "clearSaved": "Cancella dati",
      "scenarioA": "Scenario A",
      "scenarioB": "Scenario B",
      "copyAToB": "Copia A in B",
      "reset": "Reimposta",
      "smoothCagrWarning": "Il CAGR assume un tasso composto continuo; per flussi multipli irregolari utilizza XIRR.",
      "extrapolatedWarning": "Durate inferiori a 1 anno generano una proiezione annualizzata teorica.",
      "multipleIrrsWarning": "Flussi con molteplici cambi di segno possono presentare più tassi interni di rendimento validi.",
      "twrExplainer": "Il TWR misura il rendimento del gestore depurato dai flussi di cassa in ingresso e uscita.",
      "showDataTable": "Mostra tabella dati",
      "hideDataTable": "Nascondi tabella dati",
      "planningDisclaimer": "Strumento destinato a scopi puramente educativi e analitici, non costituisce consulenza finanziaria.",
      "privacyNote": "Tutti i calcoli avvengono localmente nel tuo browser in totale privacy.",
      "formulaNote": "CAGR = (Valore Finale / Iniziale)^(1 / Anni) − 1"
    },
    "options": {
      "yearsMode": "Anni",
      "monthsMode": "Mesi",
      "daysMode": "Giorni",
      "datesMode": "Date esatte",
      "actual365": "Effettivi / 365",
      "months12": "Mesi / 12"
    },
    "outputs": {
      "roi": "Rendimento Totale (ROI)",
      "annualizedRoi": "ROI Annualizzato Semplice",
      "cagr": "Tasso Annuo Composto (CAGR)",
      "realCagr": "CAGR Reale (al netto inflazione)",
      "moic": "Multiplo di Capitale (MOIC)",
      "netGain": "Guadagno / Perdita Netta",
      "doublingTime": "Tempo di Raddoppio Capitale",
      "ruleOf72": "Stima Regola del 72",
      "xirr": "Tasso Interno XIRR",
      "twrCumulative": "Rendimento Cumulativo TWR",
      "twrAnnualized": "Rendimento Annualizzato TWR",
      "totalInvested": "Capitale Totale Investito",
      "totalReceived": "Capitale Totale Ricevuto",
      "requiredCagr": "CAGR Necessario per Obiettivo",
      "requiredEndingValue": "Valore Finale Richiesto",
      "yearsSuffix": "anni",
      "monthsSuffix": "mesi",
      "daysSuffix": "giorni",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Investimento Conservativo vs Dinamico",
      "holding3Vs5": "Orizzonte 3 Anni vs 5 Anni",
      "withVsWithoutFees": "Con commissione 1% vs Senza spese",
      "lumpVsMonthly": "Versamento unico vs Piani periodici",
      "nominalVsReal": "Rendimento nominale vs Reale (3% inflazione)"
    },
    "charts": {
      "trajectoryTitle": "Evoluzione del Capitale negli Anni",
      "comparisonBarTitle": "Confronto Metriche di Rendimento",
      "capitalDonutTitle": "Composizione del Capitale",
      "cagrPathSeries": "Traiettoria Nominale CAGR",
      "realPathSeries": "Potere d'Acquisto Reale",
      "targetLine": "Obiettivo Finanziario",
      "metricRoi": "ROI Totale",
      "metricCagr": "CAGR Annuo",
      "metricXirr": "Tasso XIRR",
      "metricTwr": "TWR Annuo",
      "initialCapitalSlice": "Capitale Iniziale",
      "contributionsSlice": "Versamenti Aggiuntivi",
      "growthSlice": "Rendimento Cumulato",
      "xYears": "Anni",
      "yAmount": "Valore",
      "colYear": "Anno",
      "colImpliedValue": "Valore Stimato",
      "colRealValue": "Valore Reale"
    },
    "compare": {
      "title": "Confronto Scenari d'Investimento",
      "deltaTitle": "Differenza Scenario B vs A",
      "metricCol": "Metrica",
      "deltaCol": "Differenza",
      "pctCol": "% Variazione",
      "statusCol": "Stato",
      "better": "Migliore",
      "worse": "Peggiore",
      "same": "Uguale"
    },
    "csv": {
      "exportLabel": "Esporta Analisi Rendimenti CSV",
      "sectionSummary": "RIASSUNTO RENDIMENTI",
      "sectionCashFlows": "FLUSSI DI CASSA DETTAGLIATI",
      "sectionTrajectory": "TRAIETTORIA ANNUALE STIMATA"
    },
    "errors": {
      "invalidInitial": "Il capitale iniziale deve essere maggiore di zero.",
      "invalidFinal": "Il valore finale deve essere zero o positivo.",
      "invalidPeriod": "Il periodo deve essere maggiore di zero.",
      "insufficientFlows": "XIRR richiede almeno due flussi finanziari con date diverse.",
      "noSignChange": "I flussi di cassa devono contenere almeno un importo positivo e uno negativo.",
      "noSolution": "Nessuna soluzione valida individuata con i parametri forniti.",
      "convergenceFailed": "Il calcolo di convergenza del tasso interno non è andato a buon fine."
    }
  },
  "currencyConverter": {
    "navName": "Convertitore di Valuta",
    "shortDesc": "Converti oltre 45 valute con i tassi ufficiali di riferimento della BCE e scopri le commissioni bancarie nascoste.",
    "seoTitle": "Convertitore Valuta — Tassi Ufficiali BCE e Spread",
    "seoDescription": "Converti valute con tassi medi di mercato in tempo real, tabella multivaluta, storico e ricarico bancario nascosto.",
    "badge": "Tassi Ufficiali • Banca Centrale Europea",
    "heading": "Convertitore di Valuta e Rilevatore Spread Bancario",
    "subtitle": "Tassi medi di riferimento ufficiali della BCE, tabella multi-valuta e calcolo trasparente delle commissioni bancarie.",
    "longSeoDesc": "Converti importi tra le principali valute mondiali utilizzando i dati della BCE e scopri l'effettivo ricarico applicato dagli intermediari.",
    "howToTitle": "Come convertire valute e verificare le commissioni",
    "howToSteps": [
      "Digita l'importo da convertire e scegli la valuta di partenza e di arrivo.",
      "Visualizza il tasso medio di mercato e l'importo netto reale erogato.",
      "Inserisci il tasso proposto dalla tua banca per calcolare il sovrapprezzo occulto.",
      "Consulta la tabella multivaluta per convertire contemporaneamente in 10 valute diverse."
    ],
    "faqTitle": "Domande frequenti sul cambio valute",
    "faqs": [
      {
        "q": "Cos'è il tasso medio interbancario (Mid-market rate)?",
        "a": "È il punto mediano tra domanda e offerta sui mercati finanziari globali, privo di ricarichi o commissioni commerciali."
      },
      {
        "q": "I tassi di cambio sono in tempo reale?",
        "a": "Utilizziamo i tassi ufficiali giornalieri di riferimento della Banca Centrale Europea (BCE)."
      },
      {
        "q": "Come guadagnano le banche sui cambi?",
        "a": "Le banche applicano uno spread maggiorato rispetto al tasso medio ufficiale, oltre ad eventuali costi fissi di bonifico."
      },
      {
        "q": "Quali valute non prevedono decimali?",
        "a": "Valute come lo Yen giapponese (JPY) e il Won coreano (KRW) non hanno decimali; il Dinaro kuwaitiano (KWD) ne ha 3."
      },
      {
        "q": "Il convertitore funziona anche offline?",
        "a": "Sì, in caso di assenza di rete il sistema si appoggia immediatamente su una tabella di riferimento locale certificata."
      }
    ],
    "tabs": {
      "convert": "Convertitore",
      "multiTarget": "Tabella Multivaluta",
      "history": "Serie Storica",
      "markupCheck": "Spread e Costi Bancari",
      "compare": "Confronto A/B"
    },
    "sections": {
      "calculator": "Conversione Immediata",
      "multiResults": "Valute Multiple",
      "historyStats": "Statistiche Periodo",
      "bankMarkup": "Analisi Spread Banca",
      "charts": "Grafico Tassi",
      "presets": "Scenari Predefiniti"
    },
    "labels": {
      "amount": "Importo da convertire",
      "fromCurrency": "Valuta di partenza",
      "toCurrency": "Valuta di arrivo",
      "swap": "Inverti valute",
      "modeDirection": "Direzione del calcolo",
      "sourceToTarget": "Importo inviato (Origine → Destinazione)",
      "targetToSource": "Importo esatto desiderato (Destinazione → Origine)",
      "targetNeeded": "Importo netto desiderato all'arrivo",
      "providerSpreadPct": "Spread stimato del fornitore (%)",
      "fixedFee": "Costo fisso di trasferimento",
      "offeredRate": "Tasso applicato dalla tua banca",
      "ratesDateLabel": "Riferimento ufficiale BCE del",
      "statusFresh": "Tasso Aggiornato",
      "statusCached": "In Cache",
      "statusOffline": "Modalità Offline",
      "statusManual": "Tasso Personalizzato",
      "manualRate": "Tasso manuale",
      "useManualRate": "Usa tasso personalizzato",
      "searchCurrency": "Cerca valuta...",
      "popularCurrencies": "Valute più scambiate",
      "allCurrencies": "Tutte le valute disponibili",
      "sameCurrencyNotice": "Le valute selezionate sono identiche.",
      "midMarketDisclaimer": "Tassi indicativi di riferimento interbancario. Gli intermediari commerciali applicano costi aggiuntivi.",
      "financialDisclaimer": "Strumento di simulazione per pianificazione personale, non costituisce servizio esecutivo di pagamento.",
      "copyResult": "Copia risultato",
      "copied": "Copiato!",
      "clearSaved": "Cancella cronologia",
      "scenarioA": "Scenario A",
      "scenarioB": "Scenario B",
      "copyAToB": "Copia A in B",
      "reset": "Reimposta",
      "manageMultiCurrencies": "Configura Valute Tabella",
      "range7D": "7 Giorni",
      "range1M": "1 Mese",
      "range3M": "3 Mesi",
      "range1Y": "1 Anno",
      "range5Y": "5 Anni"
    },
    "outputs": {
      "netReceived": "Importo netto ricevuto",
      "sourceRequired": "Importo da inviare necessario",
      "midMarketRate": "Tasso medio di mercato",
      "inverseRate": "Tasso di cambio inverso",
      "grossValue": "Controvalore lordo senza spread",
      "spreadFeeCost": "Costo complessivo di spread e costi",
      "effectiveRate": "Tasso di cambio effettivo reale",
      "markupPct": "Ricarico bancario occulto",
      "extraCostTarget": "Costo aggiuntivo in valuta di arrivo",
      "extraCostSource": "Costo aggiuntivo in valuta di partenza",
      "totalCostWithFee": "Costo complessivo della transazione",
      "historyMin": "Minimo del periodo",
      "historyMax": "Massimo del periodo",
      "historyAvg": "Media del periodo",
      "historyChange": "Variazione nel periodo",
      "historyVolatility": "Volatilità giornaliera (deviazione standard)",
      "noHistoryData": "Dati storici non disponibili per questa coppia valutaria."
    },
    "presets": {
      "eurVsGbp": "EUR in GBP vs USD",
      "usdVsJpySpread": "USD in JPY con spread 1.5%",
      "sendVsReceive": "Invia 1.000 vs Ricevi 1.000 netti",
      "bankVsMidMarket": "Offerta bancaria vs Tasso ufficiale",
      "travelVsRemittance": "Valuta turistica vs Bonifico internazionale"
    },
    "charts": {
      "historyTitle": "Andamento Storico del Tasso di Cambio",
      "scenarioALine": "Tasso Scenario A",
      "scenarioBLine": "Tasso Scenario B",
      "xDate": "Data",
      "yRate": "Tasso di cambio",
      "colCurrency": "Valuta",
      "colRate": "Tasso Medio",
      "colConverted": "Importo Convertito"
    },
    "compare": {
      "title": "Confronto Scenari di Cambio",
      "deltaTitle": "Differenza Scenario B vs A",
      "metricCol": "Metrica",
      "deltaCol": "Differenza",
      "pctCol": "% Variazione",
      "statusCol": "Esito",
      "better": "Vantaggioso",
      "worse": "Sfavorevole",
      "same": "Invariato"
    },
    "csv": {
      "exportLabel": "Esporta Analisi Cambio in CSV",
      "sectionSummary": "RIEPILOGO CONVERSIONE E COSTI",
      "sectionRates": "TASSI DI CAMBIO UTILIZZATI",
      "sectionMulti": "TABELLA MULTIVALUTA",
      "sectionHistory": "SERIE STORICA DEI TASSI"
    },
    "errors": {
      "invalidAmount": "L'importo deve essere maggiore di zero.",
      "unsupportedPair": "Tasso di cambio non disponibile per questa coppia.",
      "networkError": "Impossibile recuperare i tassi aggiornati; caricata la versione locale."
    }
  }
};
