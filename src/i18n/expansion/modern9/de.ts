import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_DE: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "ROI & CAGR Rechner",
    "shortDesc": "Berechnen Sie Gesamtrendite (ROI), jährliche Wachstumsrate (CAGR), internen Zinsfuß (XIRR) und zeitgewichtete Rendite (TWR) mit Gebühren und Inflation.",
    "seoTitle": "ROI & CAGR Rechner — Jährliche Rendite & XIRR",
    "seoDescription": "Berechnen Sie ROI, CAGR, XIRR für unregelmäßige Zahlungsströme und TWR-Rendite mit Inflationsanpassung, A/B-Vergleich und CSV-Export.",
    "badge": "Geldanlage & Rendite • Jährliches Wachstum",
    "heading": "ROI, CAGR & Annualisierter Renditerechner",
    "subtitle": "Messen Sie einfachen ROI, geglättete CAGR, kapitalgewichtete XIRR für unregelmäßige Einzahlungen und zeitgewichtete Rendite.",
    "longSeoDesc": "Präzise Renditeberechnung mit einfachem ROI, Zinseszins-Wachstumsrate (CAGR) und geldgewichteter Rendite (XIRR).",
    "howToTitle": "So berechnen Sie ROI, CAGR und XIRR",
    "howToSteps": [
      "Geben Sie Anfangskapital, Endwert, Kauf-/Verkaufsgebühren und Haltedauer in Jahren, Monaten oder Tagen ein.",
      "Prüfen Sie die durchschnittliche Jahresrendite (CAGR), den Kapitalmultiplikator (MOIC) und die inflationsbereinigte Realrendite.",
      "Wechseln Sie zum XIRR-Reiter für datierte Ein- und Auszahlungen oder fügen Sie Daten aus Tabellen ein.",
      "Nutzen Sie den TWR-Reiter, um die reine Anlageleistung unabhängig von Einzahlungszeitpunkten zu analysieren."
    ],
    "faqTitle": "Häufig gestellte Fragen zu ROI und CAGR",
    "faqs": [
      {
        "q": "Was ist der Unterschied zwischen einfachem ROI und CAGR?",
        "a": "Der einfache ROI misst den Gesamtertrag über den gesamten Zeitraum. Die CAGR glättet diesen Ertrag auf eine konstante jährliche Zinseszins-Wachstumsrate."
      },
      {
        "q": "Wann sollte man XIRR statt CAGR verwenden?",
        "a": "Verwenden Sie die CAGR für eine einmalige Anlage. Nutzen Sie XIRR, wenn mehrere Einzahlungen oder Ausschüttungen zu unregelmäßigen Terminen stattfanden."
      },
      {
        "q": "Was ist die zeitgewichtete Rendite (TWR)?",
        "a": "Die TWR isoliert die Leistung der Kapitalanlage vom Einfluss des Zeitpunkts externer Ein- oder Auszahlungen des Anlegers."
      },
      {
        "q": "Wie wirkt sich die Inflation auf die CAGR aus?",
        "a": "Die nominale CAGR misst den Geldwertzuwachs; die reale CAGR zieht die Inflation nach der Fisher-Gleichung ab, um den Kaufkraftzuwachs zu zeigen."
      },
      {
        "q": "Kann die CAGR bei Verlusten berechnet werden?",
        "a": "Ja, wenn der Endwert kleiner als das Anfangskapital ist, ist die CAGR negativ. Bei Totalverlust beträgt sie −100%."
      }
    ],
    "tabs": {
      "roiCagr": "ROI & CAGR",
      "xirr": "Cashflows (XIRR)",
      "twr": "Zeitgewichtet (TWR)",
      "compare": "A/B-Vergleich"
    },
    "sections": {
      "singleInvestment": "Details der Einzelanlage",
      "cashFlows": "Datierte Zahlungsströme (XIRR)",
      "subPeriods": "Teilperioden-Renditen (TWR)",
      "compare": "Szenarien-Vergleich",
      "results": "Wichtigste Kennzahlen",
      "charts": "Wachstumsverlauf",
      "presets": "Schnell-Szenarien",
      "targetTools": "Zielwert-Rechner"
    },
    "labels": {
      "currency": "Währung",
      "initialInvestment": "Anfangskapital",
      "endingValue": "Endwert",
      "additionalCosts": "Gebühren und Nebenkosten",
      "dividendsIncome": "Erhaltene Dividenden/Ausschüttungen",
      "periodMode": "Zeiteinheit",
      "years": "Jahre",
      "months": "Monate",
      "days": "Tage",
      "startDate": "Startdatum",
      "endDate": "Enddatum",
      "dayCount": "Zinstage-Konvention",
      "inflationRate": "Jährliche Inflation (%)",
      "targetValue": "Ziel-Vermögen",
      "targetYears": "Jahre bis zum Ziel",
      "targetCagr": "Gewünschte CAGR (%)",
      "cashFlowDate": "Transaktionsdatum",
      "cashFlowAmount": "Betrag (+ Ertrag / − Einzahlung)",
      "cashFlowNote": "Beschreibung",
      "addRow": "+ Cashflow hinzufügen",
      "removeRow": "Entfernen",
      "pasteSpreadsheet": "Tabellendaten einfügen",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "Zeilen importieren",
      "subPeriodName": "Name der Teilperiode",
      "subPeriodReturn": "Rendite (%)",
      "subPeriodMonths": "Dauer (Monate)",
      "addSubPeriod": "+ Teilperiode hinzufügen",
      "copySummary": "Zusammenfassung kopieren",
      "copied": "Kopiert",
      "clearSaved": "Daten löschen",
      "scenarioA": "Szenario A",
      "scenarioB": "Szenario B",
      "copyAToB": "A nach B kopieren",
      "reset": "Zurücksetzen",
      "smoothCagrWarning": "Die CAGR unterstellt eine einmalige Geldanlage; für Zwischeneinzahlungen nutzen Sie den XIRR-Reiter.",
      "extrapolatedWarning": "Die Haltedauer beträgt unter 1 Jahr; die Hochrechnung kurzfristiger Gewinne auf ein Jahr ist spekulativ.",
      "multipleIrrsWarning": "Mehrere Vorzeichenwechsel bei Cashflows erkannt; es können mehrere interne Zinsfüße existieren.",
      "twrExplainer": "Die TWR multipliziert Teilperioden-Faktoren Π(1 + r_i), um Einzahlungszeitpunkte zu neutralisieren.",
      "showDataTable": "Datentabelle anzeigen",
      "hideDataTable": "Datentabelle verbergen",
      "planningDisclaimer": "Die Berechnungen dienen nur Informations- und Bildungszwecken. Vergangene Wertentwicklungen sind keine Garantie für die Zukunft.",
      "privacyNote": "Berechnungen erfolgen lokal im Browser; keine Daten werden übertragen.",
      "formulaNote": "CAGR = (Endwert / Anfangskapital)^(1 / Jahre) − 1 | ROI = Nettogewinn / Gesamteinsatz"
    },
    "options": {
      "yearsMode": "Jahre",
      "monthsMode": "Monate",
      "daysMode": "Tage",
      "datesMode": "Exakte Termine",
      "actual365": "Aktuell / 365",
      "months12": "Monate / 12"
    },
    "outputs": {
      "roi": "Gesamtertrag (ROI)",
      "annualizedRoi": "Annualisierter ROI",
      "cagr": "Jährliche Wachstumsrate (CAGR)",
      "realCagr": "Reale CAGR (nach Inflation)",
      "moic": "Kapitalmultiplikator (MOIC)",
      "netGain": "Nettogewinn / -verlust",
      "doublingTime": "Verdopplungszeit",
      "ruleOf72": "72er-Regel Schätzung",
      "xirr": "Geldgewichtete Rendite (XIRR)",
      "twrCumulative": "Kumulierte TWR",
      "twrAnnualized": "Annualisierte TWR",
      "totalInvested": "Gesamt investiert",
      "totalReceived": "Gesamterlös / Endwert",
      "requiredCagr": "Erforderliche CAGR für Ziel",
      "requiredEndingValue": "Erforderlicher Endwert",
      "yearsSuffix": "Jahre",
      "monthsSuffix": "Monate",
      "daysSuffix": "Tage",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Anlage A vs B",
      "holding3Vs5": "3 vs 5 Jahre Haltedauer",
      "withVsWithoutFees": "Mit vs ohne Gebühren",
      "lumpVsMonthly": "Einmalanlage vs Sparraten",
      "nominalVsReal": "Nominal vs Inflationsbereinigt"
    },
    "charts": {
      "trajectoryTitle": "Vermögensverlauf bei CAGR",
      "comparisonBarTitle": "Rendite-Kennzahlen im Vergleich",
      "capitalDonutTitle": "Zusammensetzung des Kapitals",
      "cagrPathSeries": "Nominaler Pfad bei CAGR",
      "realPathSeries": "Reale Kaufkraft",
      "targetLine": "Zielvorgabe",
      "metricRoi": "Gesamtrendite",
      "metricCagr": "CAGR",
      "metricXirr": "XIRR",
      "metricTwr": "Annualisierte TWR",
      "initialCapitalSlice": "Anfangskapital",
      "contributionsSlice": "Weitere Einzahlungen",
      "growthSlice": "Erwirtschaftete Gewinne",
      "xYears": "Jahre",
      "yAmount": "Portfoliowert",
      "colYear": "Jahr",
      "colImpliedValue": "Berechneter Wert",
      "colRealValue": "Realer Wert"
    },
    "compare": {
      "title": "Vergleich von Anlagen",
      "deltaTitle": "Differenz Szenario B vs A",
      "metricCol": "Kennzahl",
      "deltaCol": "Differenz",
      "pctCol": "% Änderung",
      "statusCol": "Ergebnis",
      "better": "Höherer Ertrag",
      "worse": "Geringerer Ertrag",
      "same": "Gleich"
    },
    "csv": {
      "exportLabel": "Renditeanalyse als CSV exportieren",
      "sectionSummary": "RENDITE-ÜBERSICHT",
      "sectionCashFlows": "CASHFLOW-VERLAUF",
      "sectionTrajectory": "JÄHRLICHER VERLAUF"
    },
    "errors": {
      "invalidInitial": "Das Anfangskapital muss größer als null sein.",
      "invalidFinal": "Der Endwert muss null oder positiv sein.",
      "invalidPeriod": "Die Haltedauer muss größer als null sein.",
      "insufficientFlows": "Mindestens zwei datierte Cashflows für XIRR erforderlich.",
      "noSignChange": "Cashflows müssen mindestens eine Einzahlung (−) und einen Ertrag (+) enthalten.",
      "noSolution": "Keine mathematische Lösung innerhalb realistischer Grenzen gefunden.",
      "convergenceFailed": "XIRR-Berechnung konvergierte nicht."
    }
  },
  "currencyConverter": {
    "navName": "Währungsrechner",
    "shortDesc": "Rechnen Sie über 45 Währungen mit offiziellen Referenzkursen der Europäischen Zentralbank um und decken Sie Bankaufschläge auf.",
    "seoTitle": "Währungsrechner — Offizielle EZB-Kurse & Bankgebühren",
    "seoDescription": "Währungen umrechnen mit offiziellen EZB-Referenzkursen, historischen Charts, Multi-Währungstabelle, Bankaufschlag-Check und CSV-Export.",
    "badge": "Wechselkurse • Zentralbankkurse",
    "heading": "Währungsrechner & Bankaufschlag-Analyse",
    "subtitle": "Rechnen Sie mit offiziellen EZB-Tageskursen um, berechnen Sie versteckte Bankaufschläge und analysieren Sie historische Trends.",
    "longSeoDesc": "Transparente Währungsumrechnung basierend auf offiziellen Referenzkursen europäischer Zentralbanken und Ermittlung realer Gebühren.",
    "howToTitle": "Währungen umrechnen und Bankgebühren prüfen",
    "howToSteps": [
      "Geben Sie den Umrechnungsbetrag ein und wählen Sie Ausgangs- und Zielwährung.",
      "Prüfen Sie den offiziellen Mittelkurs und den Nettobetrag oder berechnen Sie den benötigten Absendebetrag.",
      "Geben Sie den Kurs Ihrer Hausbank ein, um versteckte Wechselkursaufschläge sichtbar zu machen.",
      "Nutzen Sie die Multi-Währungstabelle für bis zu 10 Zielwährungen gleichzeitig samt Verlaufschart."
    ],
    "faqTitle": "Häufig gestellte Fragen zu Wechselkursen",
    "faqs": [
      {
        "q": "Was ist der Devisenmittelkurs (Interbanken-Kurs)?",
        "a": "Es ist der Mittelwert zwischen An- und Verkaufskursen am Großhandelsmarkt vor Hinzurechnung von Gewinnspannen der Geschäftsbanken."
      },
      {
        "q": "Sind die Wechselkurse in Echtzeit oder Tageskurse?",
        "a": "Es handelt sich um offizielle tägliche Referenzkurse europäischer Zentralbanken an Bankarbeitstagen, frei von spekulativer Hektik."
      },
      {
        "q": "Wie wird der versteckte Bankaufschlag berechnet?",
        "a": "Der Aufschlag errechnet sich aus (Offizieller Kurs − Bankkurs) ÷ Offizieller Kurs × 100 und zeigt die im Wechselkurs versteckten Kosten."
      },
      {
        "q": "Warum haben manche Währungen keine oder drei Nachkommastellen?",
        "a": "Nach ISO 4217 haben Währungen wie Japanischer Yen keine Untereinheiten, während Währungen wie Kuwait-Dinar drei Nachkommastellen führen."
      },
      {
        "q": "Funktioniert der Rechner auch ohne Internetverbindung?",
        "a": "Ja, bei Verbindungsunterbrechung greift der Rechner nahtlos auf zwischengespeicherte Kurse oder den Offline-Referenzstand zurück."
      }
    ],
    "tabs": {
      "convert": "Umrechner",
      "multiTarget": "Multi-Währungstabelle",
      "history": "Kursverlauf",
      "markupCheck": "Bankaufschlag",
      "compare": "A/B-Vergleich"
    },
    "sections": {
      "calculator": "Umrechnungsdaten",
      "multiResults": "Mehrwährungs-Übersicht",
      "historyStats": "Statistik & Volatilität",
      "bankMarkup": "Echte Kosten & Aufschläge",
      "charts": "Historischer Kursverlauf",
      "presets": "Beliebte Paare"
    },
    "labels": {
      "amount": "Betrag",
      "fromCurrency": "Von Währung",
      "toCurrency": "In Währung",
      "swap": "Währungen tauschen",
      "modeDirection": "Berechnungsmodus",
      "sourceToTarget": "Ausgangsbetrag vorgegeben",
      "targetToSource": "Exakter Zielbetrag benötigt",
      "targetNeeded": "Benötigter Empfangsbetrag",
      "providerSpreadPct": "Geschätzte Bankmarge (%)",
      "fixedFee": "Feste Überweisungsgebühr",
      "offeredRate": "Angebotener Bankkurs",
      "ratesDateLabel": "Referenzkurse Stand",
      "statusFresh": "Aktuelle Referenzkurse",
      "statusCached": "Zwischengespeicherte Kurse",
      "statusOffline": "Offline-Referenzkurse",
      "statusManual": "Manueller Kurs",
      "manualRate": "Eigener Wechselkurs",
      "useManualRate": "Eigenen Kurs verwenden",
      "searchCurrency": "Nach Code oder Name suchen...",
      "popularCurrencies": "Häufige Währungen",
      "allCurrencies": "Alle verfügbaren Währungen",
      "sameCurrencyNotice": "Ausgangs- und Zielwährung sind identisch (1:1).",
      "midMarketDisclaimer": "Offizielle Zentralbank-Referenzkurse; Geschäftsbanken verlangen regulär zusätzliche Aufschläge.",
      "financialDisclaimer": "Reine Orientierungshilfe, keine Anlageberatung. Prüfen Sie Ausführungskurse vor Abschluss.",
      "copyResult": "Ergebnis kopieren",
      "copied": "Kopiert",
      "clearSaved": "Daten löschen",
      "scenarioA": "Szenario A",
      "scenarioB": "Szenario B",
      "copyAToB": "A nach B kopieren",
      "reset": "Zurücksetzen",
      "manageMultiCurrencies": "Währungen anpassen",
      "range7D": "7 Tage",
      "range1M": "1 Monat",
      "range3M": "3 Monate",
      "range1Y": "1 Jahr",
      "range5Y": "5 Jahre"
    },
    "outputs": {
      "netReceived": "Nettobetrag erhalten",
      "sourceRequired": "Erforderlicher Absendebetrag",
      "midMarketRate": "Offizieller Mittelkurs",
      "inverseRate": "Inverser Wechselkurs",
      "grossValue": "Bruttowert ohne Aufschlag",
      "spreadFeeCost": "Kosten für Aufschlag und Gebühren",
      "effectiveRate": "Tatsächlicher Effektivkurs",
      "markupPct": "Versteckter Bankaufschlag",
      "extraCostTarget": "Zusatzkosten in Zielwährung",
      "extraCostSource": "Zusatzkosten in Ausgangswährung",
      "totalCostWithFee": "Gesamtkosten (Aufschlag + Gebühr)",
      "historyMin": "Periodentief",
      "historyMax": "Periodenhoch",
      "historyAvg": "Periodenmittelwert",
      "historyChange": "Veränderung im Zeitraum",
      "historyVolatility": "Tägliche Volatilität (StdAbw)",
      "noHistoryData": "Keine Verlaufsdaten für dieses Paar verfügbar."
    },
    "presets": {
      "eurVsGbp": "EUR in GBP vs USD",
      "usdVsJpySpread": "USD in JPY mit 1,5% Marge",
      "sendVsReceive": "1.000 senden vs 1.000 empfangen",
      "bankVsMidMarket": "Bankangebot vs Mittelkurs",
      "travelVsRemittance": "Reisegeld vs Auslandsüberweisung"
    },
    "charts": {
      "historyTitle": "Historischer Wechselkursverlauf",
      "scenarioALine": "Szenario A Kurs",
      "scenarioBLine": "Szenario B Kurs",
      "xDate": "Datum",
      "yRate": "Wechselkurs",
      "colCurrency": "Währung",
      "colRate": "Mittelkurs",
      "colConverted": "Umgerechneter Betrag"
    },
    "compare": {
      "title": "Währungsvergleich",
      "deltaTitle": "Differenz Szenario B vs A",
      "metricCol": "Kennzahl",
      "deltaCol": "Differenz",
      "pctCol": "% Änderung",
      "statusCol": "Ergebnis",
      "better": "Günstiger",
      "worse": "Ungünstiger",
      "same": "Gleich"
    },
    "csv": {
      "exportLabel": "Währungsanalyse als CSV exportieren",
      "sectionSummary": "UMRECHNUNGS- UND GEBÜHREN-ÜBERSICHT",
      "sectionRates": "VERWENDETE WECHSELKURSE",
      "sectionMulti": "MULTI-WÄHRUNGSTABELLE",
      "sectionHistory": "HISTORISCHE KURSREIHE"
    },
    "errors": {
      "invalidAmount": "Der Betrag muss null oder positiv sein.",
      "unsupportedPair": "Für dieses Währungspaar ist kein Kurs verfügbar.",
      "networkError": "Kurse konnten nicht geladen werden; Offline-Stand genutzt."
    }
  }
};
