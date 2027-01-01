import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_FR: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "Calculateur de ROI et TCAC",
    "shortDesc": "Calculez le ROI, le TCAC (CAGR), le TRI (XIRR) pour flux irréguliers et le rendement pondéré par le temps (TWR) avec frais et inflation.",
    "seoTitle": "Calculateur ROI & TCAC — Rendement Annualisé et XIRR",
    "seoDescription": "Calculez le ROI, le TCAC annuel, le XIRR pour flux financiers et le rendement pondéré TWR avec inflation, comparaison A/B et export CSV.",
    "badge": "Investissement & Rendements • Croissance Annuelle",
    "heading": "Calculateur de ROI, TCAC et Rendement Annualisé",
    "subtitle": "Mesurez le ROI simple, le TCAC composé, le XIRR pour flux de trésorerie et la performance TWR ajustée de l'inflation.",
    "longSeoDesc": "Évaluez la rentabilité de vos investissements grâce aux formules de ROI simple, TCAC composé et flux de trésorerie actualisés.",
    "howToTitle": "Comment calculer le ROI, le TCAC et le XIRR",
    "howToSteps": [
      "Saisissez le capital initial, la valeur finale, les frais et la durée en années, mois ou jours.",
      "Consultez le taux de croissance annuel composé (TCAC), le multiple de capital (MOIC) et le rendement réel après inflation.",
      "Utilisez l'onglet XIRR pour enregistrer vos dépôts et retraits datés ou les coller depuis un tableur.",
      "Consultez l'onglet TWR pour mesurer la performance du gestionnaire indépendamment du calendrier de vos versements."
    ],
    "faqTitle": "Foire aux questions sur le ROI et le TCAC",
    "faqs": [
      {
        "q": "Quelle est la différence entre le ROI simple et le TCAC ?",
        "a": "Le ROI mesure le gain total cumulé sur toute la période, tandis que le TCAC annualise ce rendement sous forme de taux composé équivalent."
      },
      {
        "q": "Quand utiliser le XIRR plutôt que le TCAC ?",
        "a": "Utilisez le TCAC pour un investissement unique sans mouvement intermédiaire. Utilisez le XIRR pour des flux d'argent échelonnés à des dates variables."
      },
      {
        "q": "Qu'est-ce que le rendement pondéré par le temps (TWR) ?",
        "a": "Le TWR neutralise l'impact des dépôts et retraits de l'investisseur afin d'isoler la performance intrinsèque de l'actif."
      },
      {
        "q": "Comment l'inflation impacte-t-elle le rendement TCAC ?",
        "a": "Le TCAC nominal mesure l'augmentation en devises, tandis que le TCAC réel utilise la formule de Fisher pour mesurer le pouvoir d'achat acquis."
      },
      {
        "q": "Peut-on calculer un TCAC en cas de perte financière ?",
        "a": "Oui, si la valeur finale est inférieure au capital initial, le TCAC est négatif. Si la valeur tombe à zéro, le TCAC est de −100%."
      }
    ],
    "tabs": {
      "roiCagr": "ROI & TCAC",
      "xirr": "Flux de trésorerie (XIRR)",
      "twr": "Pondéré dans le temps (TWR)",
      "compare": "Comparaison A/B"
    },
    "sections": {
      "singleInvestment": "Investissement unique",
      "cashFlows": "Flux de trésorerie datés (XIRR)",
      "subPeriods": "Rendements par sous-période (TWR)",
      "compare": "Comparaison de scénarios",
      "results": "Indicateurs clés",
      "charts": "Trajectoire de croissance",
      "presets": "Scénarios types",
      "targetTools": "Objectifs financiers"
    },
    "labels": {
      "currency": "Devise",
      "initialInvestment": "Capital initial",
      "endingValue": "Valeur finale",
      "additionalCosts": "Frais et commissions",
      "dividendsIncome": "Dividendes / Revenus reçus",
      "periodMode": "Unité de durée",
      "years": "Années de détention",
      "months": "Mois de détention",
      "days": "Jours de détention",
      "startDate": "Date de début",
      "endDate": "Date de fin",
      "dayCount": "Convention de calcul",
      "inflationRate": "Inflation annuelle (%)",
      "targetValue": "Valeur cible visée",
      "targetYears": "Années pour l'objectif",
      "targetCagr": "TCAC souhaité (%)",
      "cashFlowDate": "Date de l'opération",
      "cashFlowAmount": "Montant (+ encaissement / − versement)",
      "cashFlowNote": "Description",
      "addRow": "+ Ajouter un flux",
      "removeRow": "Supprimer",
      "pasteSpreadsheet": "Coller depuis un tableur",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "Importer les lignes",
      "subPeriodName": "Nom de la période",
      "subPeriodReturn": "Rendement (%)",
      "subPeriodMonths": "Durée (mois)",
      "addSubPeriod": "+ Ajouter une sous-période",
      "copySummary": "Copier le résumé",
      "copied": "Copié",
      "clearSaved": "Effacer les données",
      "scenarioA": "Scénario A",
      "scenarioB": "Scénario B",
      "copyAToB": "Copier A → B",
      "reset": "Réinitialiser",
      "smoothCagrWarning": "Le TCAC suppose un versement unique; pour des flux intermédiaires, utilisez l'onglet XIRR.",
      "extrapolatedWarning": "La détention est inférieure à 1 an; annualiser des gains à court terme comporte une forte volatilité.",
      "multipleIrrsWarning": "Plusieurs changements de signe détectés; plusieurs taux de rendement internes peuvent exister.",
      "twrExplainer": "Le TWR multiplie les facteurs de sous-périodes Π(1 + r_i) pour éliminer les biais d'apport de capitaux.",
      "showDataTable": "Afficher le tableau de données",
      "hideDataTable": "Masquer le tableau de données",
      "planningDisclaimer": "Estimations fournies à titre indicatif, non constitutives d'un conseil financier. Les performances passées ne préjugent pas des performances futures.",
      "privacyNote": "Calculs réalisés localement dans votre navigateur; aucune donnée n'est transmise.",
      "formulaNote": "TCAC = (Valeur finale / Initiale)^(1 / Années) − 1 | ROI = Gain net / Investissement total"
    },
    "options": {
      "yearsMode": "Années",
      "monthsMode": "Mois",
      "daysMode": "Jours",
      "datesMode": "Dates précises",
      "actual365": "Exact / 365",
      "months12": "Mois / 12"
    },
    "outputs": {
      "roi": "ROI total",
      "annualizedRoi": "ROI annualisé",
      "cagr": "Taux annuel composé (TCAC)",
      "realCagr": "TCAC réel (après inflation)",
      "moic": "Multiple du capital (MOIC)",
      "netGain": "Gain / Perte net",
      "doublingTime": "Temps de doublement",
      "ruleOf72": "Règle de 72",
      "xirr": "Rendement pondéré en devises (XIRR)",
      "twrCumulative": "TWR cumulé",
      "twrAnnualized": "TWR annualisé",
      "totalInvested": "Total investi",
      "totalReceived": "Total perçu / Valeur",
      "requiredCagr": "TCAC requis pour l'objectif",
      "requiredEndingValue": "Valeur finale requise",
      "yearsSuffix": "ans",
      "monthsSuffix": "mois",
      "daysSuffix": "jours",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Investissement A vs B",
      "holding3Vs5": "Détention 3 vs 5 ans",
      "withVsWithoutFees": "Avec et sans frais",
      "lumpVsMonthly": "Versement unique vs régulier",
      "nominalVsReal": "Nominal vs Réel après inflation"
    },
    "charts": {
      "trajectoryTitle": "Trajectoire du portefeuille au TCAC",
      "comparisonBarTitle": "Comparatif des rendements",
      "capitalDonutTitle": "Composition du capital final",
      "cagrPathSeries": "Trajectoire nominale au TCAC",
      "realPathSeries": "Pouvoir d'achat réel",
      "targetLine": "Objectif cible",
      "metricRoi": "ROI total",
      "metricCagr": "TCAC",
      "metricXirr": "XIRR",
      "metricTwr": "TWR annualisé",
      "initialCapitalSlice": "Capital initial",
      "contributionsSlice": "Apports complémentaires",
      "growthSlice": "Plus-values générées",
      "xYears": "Années",
      "yAmount": "Valeur du portefeuille",
      "colYear": "Année",
      "colImpliedValue": "Valeur estimée",
      "colRealValue": "Valeur réelle"
    },
    "compare": {
      "title": "Comparaison d'investissements",
      "deltaTitle": "Différence Scénario B vs A",
      "metricCol": "Indicateur",
      "deltaCol": "Différence",
      "pctCol": "% Évolution",
      "statusCol": "Résultat",
      "better": "Plus performant",
      "worse": "Moins performant",
      "same": "Identique"
    },
    "csv": {
      "exportLabel": "Exporter l'analyse CSV",
      "sectionSummary": "SYNTHÈSE DES RENDEMENTS",
      "sectionCashFlows": "CHRONOLOGIE DES FLUX",
      "sectionTrajectory": "TRAJECTOIRE ANNUELLE"
    },
    "errors": {
      "invalidInitial": "L'investissement initial doit être supérieur à zéro.",
      "invalidFinal": "La valeur finale doit être positive ou nulle.",
      "invalidPeriod": "La durée de détention doit être supérieure à zéro.",
      "insufficientFlows": "Au moins deux flux datés sont nécessaires pour le XIRR.",
      "noSignChange": "Les flux doivent inclure au moins un versement (négatif) et un retrait (positif).",
      "noSolution": "Aucune solution mathématique trouvée dans les limites réalistes.",
      "convergenceFailed": "Le calcul du XIRR n'a pas convergé."
    }
  },
  "currencyConverter": {
    "navName": "Convertisseur de Devises",
    "shortDesc": "Convertissez plus de 45 devises avec les taux officiels de la Banque centrale européenne et analysez les commissions bancaires.",
    "seoTitle": "Convertisseur de Devises — Taux BCE et Frais Bancaires",
    "seoDescription": "Convertissez les devises avec les taux de référence officiels de la BCE, graphiques historiques, tableau multi-devises, marges bancaires et export CSV.",
    "badge": "Taux de Change • Banques Centrales",
    "heading": "Convertisseur de Devises & Analyse de Frais Bancaires",
    "subtitle": "Convertissez aux cours officiels quotidiens, révélez les marges cachées des cartes et banques et analysez l'historique.",
    "longSeoDesc": "Convertissez les devises internationales aux taux interbancaires officiels publiés par les banques centrales et calculez les frais réels.",
    "howToTitle": "Comment convertir des devises et vérifier les frais",
    "howToSteps": [
      "Saisissez le montant à convertir et sélectionnez les devises source et cible.",
      "Consultez le taux moyen interbancaire et le montant net ou calculez le montant à envoyer.",
      "Renseignez le taux et les frais proposés par votre banque pour dévoiler sa marge cachée.",
      "Consultez le tableau multi-devises pour comparer jusqu'à 10 devises simultanément et visualisez les graphiques."
    ],
    "faqTitle": "Foire aux questions sur le change de devises",
    "faqs": [
      {
        "q": "Qu'est-ce que le taux moyen du marché (interbancaire) ?",
        "a": "C'est le point médian entre les cours d'achat et de vente sur les marchés de gros officiels avant l'application des marges des banques commerciales."
      },
      {
        "q": "Les taux affichés sont-ils en direct ou de référence quotidienne ?",
        "a": "Il s'agit des taux officiels quotidiens de référence publiés par les banques centrales telles que la BCE les jours ouvrés, libres de spéculation intrajournalière."
      },
      {
        "q": "Comment est calculée la marge bancaire cachée ?",
        "a": "La marge correspond à (Taux officiel − Taux proposé) ÷ Taux officiel × 100, mettant en évidence le surcoût intégré au taux de change."
      },
      {
        "q": "Pourquoi certaines devises n'ont-elles pas de décimales et d'autres en ont trois ?",
        "a": "Selon la norme ISO 4217, des monnaies comme le yen japonais n'ont pas de centimes, tandis que le dinar koweïtien compte trois décimales."
      },
      {
        "q": "Cet outil fonctionne-t-il hors ligne ?",
        "a": "Oui, en l'absence de connexion Internet, le convertisseur bascule automatiquement sur les taux en mémoire cache ou l'instantané de secours sans bloquer l'usage."
      }
    ],
    "tabs": {
      "convert": "Convertisseur",
      "multiTarget": "Tableau multi-devises",
      "history": "Historique",
      "markupCheck": "Frais bancaires",
      "compare": "Comparaison A/B"
    },
    "sections": {
      "calculator": "Paramètres de conversion",
      "multiResults": "Comparatif multi-devises",
      "historyStats": "Statistiques et volatilité",
      "bankMarkup": "Analyse des frais et marges",
      "charts": "Graphique d'évolution des cours",
      "presets": "Paires fréquentes"
    },
    "labels": {
      "amount": "Montant à convertir",
      "fromCurrency": "De la devise",
      "toCurrency": "Vers la devise",
      "swap": "Inverser les devises",
      "modeDirection": "Mode de calcul",
      "sourceToTarget": "Je connais le montant envoyé",
      "targetToSource": "Je veux un montant net exact à l'arrivée",
      "targetNeeded": "Montant net souhaité",
      "providerSpreadPct": "Marge estimée de la banque (%)",
      "fixedFee": "Frais fixes par virement",
      "offeredRate": "Taux proposé par la banque/carte",
      "ratesDateLabel": "Taux de référence au",
      "statusFresh": "Taux de référence du jour",
      "statusCached": "Taux enregistrés en cache",
      "statusOffline": "Instantané de référence hors ligne",
      "statusManual": "Taux manuel",
      "manualRate": "Taux de change personnalisé",
      "useManualRate": "Utiliser un taux manuel",
      "searchCurrency": "Rechercher par code ou nom...",
      "popularCurrencies": "Devises principales",
      "allCurrencies": "Toutes les devises disponibles",
      "sameCurrencyNotice": "Les devises sélectionnées sont identiques (conversion 1:1).",
      "midMarketDisclaimer": "Taux informatifs des banques centrales; les banques commerciales appliquent des marges de détail.",
      "financialDisclaimer": "Informations indicatives, ne constituant pas un conseil financier. Vérifiez les conditions avant toute transaction.",
      "copyResult": "Copier le résultat",
      "copied": "Copié",
      "clearSaved": "Effacer les données",
      "scenarioA": "Scénario A",
      "scenarioB": "Scénario B",
      "copyAToB": "Copier A → B",
      "reset": "Réinitialiser",
      "manageMultiCurrencies": "Gérer les devises comparées",
      "range7D": "7 jours",
      "range1M": "1 mois",
      "range3M": "3 mois",
      "range1Y": "1 an",
      "range5Y": "5 ans"
    },
    "outputs": {
      "netReceived": "Montant net reçu",
      "sourceRequired": "Montant à envoyer requis",
      "midMarketRate": "Taux moyen officiel",
      "inverseRate": "Taux de change inverse",
      "grossValue": "Valeur brute au cours officiel",
      "spreadFeeCost": "Coût de la marge et des frais",
      "effectiveRate": "Taux de change effectif réel",
      "markupPct": "Marge bancaire cachée",
      "extraCostTarget": "Surcoût en devise de réception",
      "extraCostSource": "Surcoût en devise d'envoi",
      "totalCostWithFee": "Coût total (marge + frais)",
      "historyMin": "Plus bas de la période",
      "historyMax": "Plus haut de la période",
      "historyAvg": "Moyenne de la période",
      "historyChange": "Variation sur la période",
      "historyVolatility": "Volatilité journalière (écart-type)",
      "noHistoryData": "Données historiques indisponibles pour cette paire."
    },
    "presets": {
      "eurVsGbp": "EUR vers GBP vs USD",
      "usdVsJpySpread": "USD vers JPY avec 1,5% de frais",
      "sendVsReceive": "Envoyer 1 000 vs Recevoir 1 000",
      "bankVsMidMarket": "Offre bancaire vs Cours officiel",
      "travelVsRemittance": "Devises voyage vs Transfert"
    },
    "charts": {
      "historyTitle": "Évolution historique du taux de change",
      "scenarioALine": "Taux Scénario A",
      "scenarioBLine": "Taux Scénario B",
      "xDate": "Date",
      "yRate": "Taux de change",
      "colCurrency": "Devise",
      "colRate": "Taux officiel",
      "colConverted": "Montant converti"
    },
    "compare": {
      "title": "Comparaison de devises",
      "deltaTitle": "Différence Scénario B vs A",
      "metricCol": "Indicateur",
      "deltaCol": "Différence",
      "pctCol": "% Évolution",
      "statusCol": "Résultat",
      "better": "Avantageux",
      "worse": "Désavantageux",
      "same": "Équivalent"
    },
    "csv": {
      "exportLabel": "Exporter l'analyse de devises CSV",
      "sectionSummary": "RÉSUMÉ DU CHANGE ET MARGES",
      "sectionRates": "TAUX DE CHANGE RETENUS",
      "sectionMulti": "TABLEAU MULTI-DEVISES",
      "sectionHistory": "HISTORIQUE DES COURS"
    },
    "errors": {
      "invalidAmount": "Le montant doit être supérieur ou égal à zéro.",
      "unsupportedPair": "Taux indisponible pour cette paire de devises.",
      "networkError": "Impossible de récupérer les cours; utilisation des données locales."
    }
  }
};
